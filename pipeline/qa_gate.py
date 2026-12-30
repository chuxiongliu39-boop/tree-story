#!/usr/bin/env python3
"""
Strict 12-metric automated QA Gate ('监督者') for guitar studio songs.
Checks 12 quantitative metrics on EVERY lick of a song and exits non-zero on any FAIL.

Metrics:
  M1  AUDIO_EXIST_RMS       : lick & backing MP3 exist, mean_rms > 0.04, peak <= 0.995
  M2  PAIR_SYNC_DELTA       : |dur(lick) - dur(backing)| <= 25ms
  M3  GRID_LENGTH_MATCH     : |sum(rhythm_row_beats) - audio_beats| <= 1.5 beats
  M4  SLOT_NOTE_SCHEMA      : len(slots) == len(notes), valid slot enums
  M5  LABEL_HIT_COUNT       : label '共 N 下' == count(down + sync)
  M6  NOTE_DENSITY          : hits / grid_beats <= 1.85 (catches fake re-trigger spam)
  M7  TAIL_COVERAGE         : last grid hit falls inside audio (margin >= 0.08s)
  M8  SILENT_TAIL_HITS      : last 3 hits local RMS >= 0.03
  M9  GUITAR_ONSET_XCHK     : (with guitar stem) per-row RMS onset check gated by HF/chroma flux
  M10 TIE_TECH_LINT         : catches intra/inter-row orphan ties after rest, hidden slides/bends, missing tabImg/tabImgs
  M11 TAB_COVERAGE          : verifies tabImg is readable (>=480x160) and declared tabBars covers lk['bars']
  M12 DISTORTION_PITCH_XCHK : (with guitar stem) STFT HF-flux + chroma pitch-class agreement for high-gain solos
  M13 PHRASE_BOUNDARY_LINT  : catches stolen pickups at lick tail ([rest, sync...]) and cross-lick tie splits (starts on tie)
"""

import json
import re
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg
import librosa
import numpy as np
from PIL import Image
from scipy.ndimage import uniform_filter1d
from scipy.signal import stft as sp_stft
import soundfile as sf

_DEG_TO_PC = {
    '1': 0, '#1': 1, 'b2': 1, '2': 2, '#2': 3, 'b3': 3, '3': 4,
    '4': 5, '#4': 6, 'b5': 6, '5': 7, '#5': 8, 'b6': 8, '6': 9,
    '#6': 10, 'b7': 10, '7': 11,
}
_PC_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']


def extract_stem_features(g_sig: np.ndarray, g_sr: int, n_fft: int = 4096, hop: int = 512) -> dict:
    """Single-pass STFT (~1.7s for 90s @ 44.1kHz) yielding band-limited chroma, chroma flux, and HF flux."""
    freqs, _, Z = sp_stft(g_sig, fs=g_sr, nperseg=n_fft, noverlap=n_fft - hop, boundary='zeros', padded=True)
    S = np.abs(Z).astype(np.float32)

    S_lead = (S ** 2).copy()
    S_lead[(freqs < 400.0) | (freqs > 3200.0), :] = 0.0
    chroma = librosa.feature.chroma_stft(S=S_lead, sr=g_sr, n_fft=n_fft, hop_length=hop, tuning=0.0)

    ch_l1 = chroma / (chroma.sum(axis=0, keepdims=True) + 1e-8)
    ch_flux = np.pad(np.sum(np.abs(ch_l1[:, 3:] - ch_l1[:, :-3]), axis=0), (3, 0))

    hf_mask = (freqs >= 1500.0) & (freqs <= 8000.0)
    S_hf = S[hf_mask, :]
    s_ref = float(np.percentile(S_hf, 75)) + 1e-6
    S_hf_log = np.log1p(10.0 * S_hf / s_ref)
    hf_flux = np.maximum(0.0, np.diff(S_hf_log, axis=1, prepend=S_hf_log[:, :1])).mean(axis=0)
    hf_z = (hf_flux - uniform_filter1d(hf_flux, size=25)) / (float(np.std(hf_flux)) + 1e-8)

    return {'sr': g_sr, 'hop': hop, 'chroma': chroma, 'ch_flux': ch_flux, 'hf_z': hf_z}


def _parse_single_degree(note_str: str) -> tuple[int, bool] | None:
    if not note_str:
        return None
    s = note_str.strip()
    if re.search(r'[A-G]', s) or '·' in s or s in ('休', '延', '尾音', '↑full'):
        return None
    m = re.search(r'([#b]?[1-7])', s)
    if not m:
        return None
    is_bend = ('↑' in s) or ('full' in s)
    return _DEG_TO_PC[m.group(1)], is_bend


def load_jizhou_js(js_path: Path) -> list[dict]:
    out = subprocess.check_output(
        ['node', '-e', f'const w={{}}; new Function("window", require("fs").readFileSync({json.dumps(str(js_path))},"utf8"))(w); console.log(JSON.stringify(w.GUITAR_LICKS));'],
        text=True,
        encoding='utf-8',
    )
    return json.loads(out)


def decode_stats(ff: str, mp3: Path, tmp_wav: Path) -> tuple[float, float, float, np.ndarray, int]:
    subprocess.run([ff, '-y', '-i', str(mp3), str(tmp_wav)], capture_output=True, check=True)
    y, sr = sf.read(str(tmp_wav), dtype='float32')
    if y.ndim > 1:
        y = y.mean(axis=1)
    dur = len(y) / sr
    rms = float(np.sqrt(np.mean(y ** 2)))
    peak = float(np.max(np.abs(y)))
    return dur, rms, peak, y, sr


def audit_song(
    song_name: str,
    song_dir: Path,
    licks: list[dict],
    beat_offset: float = 0.141,
    guitar_stem_path: Path | None = None,
    lick_start_secs: dict[int, float] | None = None,
    key_pc: int = 0,
) -> tuple[bool, list[dict]]:
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    tmp_wav = song_dir / '_qa_gate_tmp.wav'
    results = []
    any_fail = False

    g_sig = None
    g_sr = 44100
    stem_feat = None
    if guitar_stem_path and guitar_stem_path.exists():
        g_raw, g_sr = sf.read(str(guitar_stem_path), dtype='float32')
        g_sig = g_raw.mean(axis=1) if g_raw.ndim > 1 else g_raw
        stem_feat = extract_stem_features(g_sig, g_sr)
        print(f'\n=== QA GATE: {song_name} ({len(licks)} licks) [M9+M12 guitar stem ON] ===')
    else:
        print(f'\n=== QA GATE: {song_name} ({len(licks)} licks) ===')

    for lk in licks:
        lid = lk['id']
        bpm = float(lk.get('bpm', 120))
        audio_rel = lk.get('audio', f'audio/lick-{lid}.mp3')
        back_rel = lk.get('backingAudio', f'audio/backing-{lid}.mp3')
        lick_mp3 = song_dir / audio_rel
        back_mp3 = song_dir / back_rel

        issues = []
        warnings = []
        d_lick = rms_l = 0.0
        y_lick = None
        sr_lick = 44100

        # M1 & M2
        if not lick_mp3.exists() or not back_mp3.exists():
            issues.append('M1_MISSING_MP3')
        else:
            d_lick, rms_l, peak_l, y_lick, sr_lick = decode_stats(ff, lick_mp3, tmp_wav)
            d_back, rms_b, peak_b, _, _ = decode_stats(ff, back_mp3, tmp_wav)
            if rms_l <= 0.04 or rms_b <= 0.04:
                issues.append(f'M1_LOW_RMS(l={rms_l:.3f},b={rms_b:.3f})')
            if peak_l > 0.995 or peak_b > 0.995:
                issues.append(f'M1_CLIP(l={peak_l:.3f},b={peak_b:.3f})')
            delta_ms = abs(d_lick - d_back) * 1000.0
            if delta_ms > 25.0:
                issues.append(f'M2_PAIR_DELTA({delta_ms:.1f}ms)')

        # M3, M4, M5, M6
        bars = lk.get('rhythm', {}).get('bars', [])
        grid_slots = 0
        total_hits = 0
        for row in bars:
            slots = row.get('slots', [])
            notes = row.get('notes', None)
            grid_slots += len(slots)
            hits = sum(1 for s in slots if s in ('down', 'sync'))
            total_hits += hits
            if any(s not in ('down', 'sync', 'tie', 'rest') for s in slots):
                issues.append(f'M4_BAD_SLOT_ENUM({row.get("label","")})')
            if notes is not None and len(notes) != len(slots):
                issues.append(f'M4_LEN_MISMATCH({len(slots)}!={len(notes)})')
            m = re.search(r'共\s*(\d+)\s*下', row.get('label', ''))
            if m and int(m.group(1)) != hits:
                issues.append(f'M5_LABEL_COUNT(label={m.group(1)},actual={hits})')

        grid_beats = grid_slots / 2.0
        audio_beats = max(0.0, (d_lick - beat_offset) * bpm / 60.0) if d_lick else 0.0
        beat_diff = abs(grid_beats - audio_beats)
        if d_lick > 0 and beat_diff > 1.5:
            issues.append(f'M3_GRID_LEN(grid={grid_beats:.1f}b,audio={audio_beats:.1f}b,diff={beat_diff:.1f}b)')

        density = (total_hits / grid_beats) if grid_beats > 0 else 0.0
        if density > 1.85:
            issues.append(f'M6_DENSITY_HIGH({density:.2f}/beat)')

        # M7 & M8
        hit_times = []
        g_idx = 0
        eighth_dur = 60.0 / bpm / 2.0
        for row in bars:
            for s in row.get('slots', []):
                if s in ('down', 'sync'):
                    hit_times.append(beat_offset + g_idx * eighth_dur)
                g_idx += 1
        if y_lick is not None and hit_times:
            last_t = hit_times[-1]
            tail_margin = d_lick - last_t
            if tail_margin < 0.08:
                issues.append(f'M7_TAIL_CUT(last={last_t:.2f}s,dur={d_lick:.2f}s,margin={tail_margin:+.2f}s)')
            silent_tail = []
            for ti in hit_times[-3:]:
                a = max(0, int((ti - 0.04) * sr_lick))
                b = min(len(y_lick), int((ti + 0.14) * sr_lick))
                hr = float(np.sqrt(np.mean(y_lick[a:b] ** 2))) if b > a else 0.0
                if hr < 0.03:
                    silent_tail.append(f'{ti:.2f}s({hr:.3f})')
            if silent_tail:
                issues.append(f'M8_SILENT_TAIL_HITS({",".join(silent_tail)})')

        # M10 & M11: Tie / Technique consistency lint + tabImg/tabImgs existence & bar coverage
        if lk.get('tabMode', 'image' if lk.get('tabImg') else 'auto-svg') == 'image' and lk.get('tabImg'):
            tab_p = song_dir / lk['tabImg']
            if not tab_p.exists():
                issues.append(f'M10_MISSING_TAB_IMG({lk["tabImg"]})')
            else:
                try:
                    with Image.open(tab_p) as im:
                        tw, th = im.size
                    if tw < 480 or th < 160:
                        issues.append(f'M11_TAB_TOO_SMALL({tw}x{th})')
                except Exception:
                    issues.append(f'M11_TAB_UNREADABLE({lk["tabImg"]})')
                bm = re.search(r'Bar\s*(\d+)[^0-9]*[–\-]\s*(\d+)', lk.get('bars', ''))
                if bm:
                    req_a, req_b = int(bm.group(1)), int(bm.group(2))
                    tb = lk.get('tabBars')
                    if not (isinstance(tb, list) and len(tb) == 2):
                        issues.append(f'M11_TAB_BARS_UNVERIFIED(need={req_a}-{req_b})')
                    elif int(tb[0]) > req_a or int(tb[1]) < req_b:
                        issues.append(f'M11_TAB_INCOMPLETE(img={tb[0]}-{tb[1]},need={req_a}-{req_b})')
            for item in (lk.get('tabImgs') or []):
                sp = item.get('src') if isinstance(item, dict) else item
                if sp and not (song_dir / sp).exists():
                    issues.append(f'M10_MISSING_TAB_IMG({sp})')

        prev_slot = None
        for r_idx, row in enumerate(bars):
            slots = row.get('slots', [])
            notes = row.get('notes') or []
            for si, s in enumerate(slots):
                if prev_slot == 'rest' and s == 'tie':
                    issues.append(f'M10_ORPHAN_TIE(row={r_idx+1},s={si})')
                nt = notes[si] if si < len(notes) else ''
                if s == 'tie' and re.search(r'(滑|H|P|↑|full)', nt) and not nt.startswith('('):
                    issues.append(f'M10_HIDDEN_TECH(row={r_idx+1},s={si},{nt})')
                prev_slot = s

        # M9 (tuned) & M12: Guitar-Stem Onset + Distortion Spectral-Flux & Pitch-Class Cross-Check
        pitch_str = ''
        if g_sig is not None and stem_feat is not None and lick_start_secs and lid in lick_start_secs:
            base_s = lick_start_secs[lid]
            hop = stem_feat['hop']
            chroma = stem_feat['chroma']
            ch_flux = stem_feat['ch_flux']
            hf_z = stem_feat['hf_z']

            m9_suspects = []
            m12_pitch_bad = []
            m12_flat_hits = []
            m12_ghost_ties = []
            m12_checked = 0
            m12_matched = 0
            m12_loud_hits = 0

            g_pos = 0
            for r_idx, row in enumerate(bars):
                slots = row.get('slots', [])
                notes = row.get('notes') or []
                rl = row.get('label', f'R{r_idx+1}').split('（')[0]

                row_stats = []
                for si, s in enumerate(slots):
                    tc = base_s + (g_pos + si) * eighth_dur
                    pre_a = max(0, int((tc - 0.08) * g_sr))
                    pre_b = max(pre_a + 1, int((tc - 0.01) * g_sr))
                    att_a = max(0, int((tc - 0.01) * g_sr))
                    att_b = min(len(g_sig), max(att_a + 1, int((tc + 0.11) * g_sr)))
                    r_pre = float(np.sqrt(np.mean(g_sig[pre_a:pre_b] ** 2))) if pre_b > pre_a else 0.0
                    r_att = float(np.sqrt(np.mean(g_sig[att_a:att_b] ** 2))) if att_b > att_a else 0.0
                    fa = max(0, int((tc - 0.035) * g_sr / hop))
                    fb = min(len(hf_z), max(fa + 1, int((tc + 0.055) * g_sr / hop)))
                    fx = float(np.max(hf_z[fa:fb]))
                    cf = float(np.max(ch_flux[fa:fb]))
                    row_stats.append((tc, r_pre, r_att, r_att - r_pre, fx, cf))

                row_med = float(np.median([x[2] for x in row_stats])) if row_stats else 0.0

                for si, s in enumerate(slots):
                    tc, r_pre, r_att, jump, fx, cf = row_stats[si]
                    nt = notes[si] if si < len(notes) else ''
                    prev_s = slots[si - 1] if si > 0 else None

                    # Tuned M9
                    if s in ('down', 'sync'):
                        if r_att < max(0.015, row_med * 0.22) and fx < 0.80:
                            m9_suspects.append(f'NO_AUDIO@{rl}[{si}]')
                        elif jump < -max(0.025, row_med * 0.28) and r_att < row_med * 0.45 and fx < 0.50 and cf < 0.40:
                            m9_suspects.append(f'DECAY_HIT@{rl}[{si}](j={jump:+.2f},r={r_att:.2f})')
                    elif s == 'tie' and prev_s == 'tie' and jump > max(0.060, row_med * 0.50):
                        m9_suspects.append(f'ATTACK_ON_TIE@{rl}[{si}](+{jump:.2f})')

                    # M12a: Spectral-flux + chroma-flux onset check for distorted sections
                    if s in ('down', 'sync') and r_att >= 0.06:
                        m12_loud_hits += 1
                        if fx < 0.35 and cf < 0.45:
                            m12_flat_hits.append(f'{rl}[{si}]({nt})')
                    elif s == 'tie' and prev_s == 'tie' and r_att >= 0.06:
                        if fx > 2.0 and cf > 0.65:
                            m12_ghost_ties.append(f'{rl}[{si}]')

                    # M12b: Pitch-class agreement for single-degree notes
                    if s in ('down', 'sync') and r_att >= 0.04:
                        parsed = _parse_single_degree(nt)
                        if parsed is not None:
                            deg_pc, is_bend = parsed
                            exp_pc = (deg_pc + key_pc) % 12
                            pa = max(0, int((tc + 0.025) * g_sr / hop))
                            pb = min(chroma.shape[1], max(pa + 1, int((tc + 0.155) * g_sr / hop)))
                            cv = chroma[:, pa:pb].mean(axis=1)
                            top1 = int(np.argmax(cv))
                            tol = 2 if is_bend else 1
                            best_exp = max(cv[(exp_pc + dt) % 12] for dt in range(-tol, tol + 1))
                            rel_e = best_exp / (cv[top1] + 1e-9)
                            dist = min(abs(top1 - exp_pc) % 12, 12 - (abs(top1 - exp_pc) % 12))
                            m12_checked += 1
                            if dist <= tol or rel_e >= 0.60:
                                m12_matched += 1
                            else:
                                m12_pitch_bad.append(f'{rl}[{si}]:{nt}({_PC_NAMES[exp_pc]})!={_PC_NAMES[top1]}')
                g_pos += len(slots)

            if m9_suspects:
                if len(m9_suspects) > max(4, int(total_hits * 0.15)):
                    issues.append(f'M9_MANY_MISMATCH({"; ".join(m9_suspects[:4])}{"..." if len(m9_suspects) > 4 else ""})')
                else:
                    warnings.append(f'M9_WARN({"; ".join(m9_suspects[:4])})')

            if m12_checked >= 6 and m12_checked >= total_hits * 0.50:
                agree = m12_matched / m12_checked
                pitch_str = f' | pitch={m12_matched}/{m12_checked}({agree:.0%})'
                if agree < 0.72:
                    issues.append(
                        f'M12_PITCH_MISMATCH({m12_matched}/{m12_checked}={agree:.0%}; '
                        f'{", ".join(m12_pitch_bad[:4])}{"..." if len(m12_pitch_bad) > 4 else ""})'
                    )
            if m12_loud_hits >= 8 and (len(m12_flat_hits) / m12_loud_hits > 0.10 or len(m12_ghost_ties) >= 2):
                issues.append(
                    f'M12_DIST_ONSET(flat={len(m12_flat_hits)}/{m12_loud_hits},ghost_tie={len(m12_ghost_ties)}; '
                    f'{", ".join((m12_flat_hits + m12_ghost_ties)[:4])})'
                )

        # M13: Phrase boundary / pickup & cross-lick tie lint (for non-section base licks)
        if not lk.get('isSection'):
            flat_slots = [s for row in bars if not row.get('restOnly') for s in row.get('slots', [])]
            if flat_slots:
                if flat_slots[0] == 'tie':
                    issues.append('M13_STARTS_MID_TIE(move pickup from previous lick)')
                # Stolen pickup: ends with rest followed by 1..3 hits right at the very tail
                for tail_k in (1, 2, 3):
                    if len(flat_slots) > tail_k + 1 and flat_slots[-(tail_k + 1)] == 'rest' and all(
                        x in ('down', 'sync') for x in flat_slots[-tail_k:]
                    ):
                        issues.append(f'M13_STOLEN_PICKUP_AT_TAIL(last {tail_k} hit(s) after rest belong to next lick)')
                        break

        status = 'FAIL' if issues else 'PASS'
        if issues:
            any_fail = True
        msg_tail = ''
        if issues:
            msg_tail += ' | ' + ', '.join(issues)
        if warnings:
            msg_tail += ' | [WARN] ' + ', '.join(warnings)
        print(
            f'  [{status}] Lick {lid + 1} ({lk.get("bars", "")}): '
            f'audio={d_lick:.2f}s ({audio_beats:.1f}b) vs grid={grid_beats:.1f}b '
            f'| hits={total_hits} ({density:.2f}/b) | rms={rms_l:.3f}{pitch_str}{msg_tail}'
        )
        results.append({
            'lick': lid + 1,
            'status': status,
            'audioSec': round(d_lick, 3),
            'audioBeats': round(audio_beats, 2),
            'gridBeats': round(grid_beats, 2),
            'hits': total_hits,
            'density': round(density, 2),
            'rms': round(rms_l, 4),
            'issues': issues,
            'warnings': warnings,
        })

    if tmp_wav.exists():
        tmp_wav.unlink()
    return (not any_fail), results


def main():
    root = Path(r'D:\Games\tree-story-web')
    all_ok = True
    summary = {}

    # 1) Audit jizhou (with M9+M12 pure guitar stem cross-check)
    jz_dir = root / 'jizhou'
    jz_licks = load_jizhou_js(jz_dir / 'data.js')
    jz_stem = Path(r'C:\Users\KuroBeck\.gemini\antigravity\brain\d0e111a0-39bc-438b-aace-9433ebf7ae1f\scratch\jizhou_stems\full_(Guitar)_htdemucs_6s.wav')
    t0 = 0.420
    bar = 4 * 60.0 / 165.0
    beat = 60.0 / 165.0
    jz_starts = {
        0: t0,
        1: t0 + 4 * bar + 2.0 * beat,  # Bar 5 Beat 3
        2: t0 + 9 * bar,               # Bar 10 Beat 1
        3: t0 + 18 * bar,              # Bar 19 Beat 1
        4: t0 + 25 * bar + 3.0 * beat, # Bar 26 Beat 4 (Am7 pickup on 4&)
        5: t0 + 33 * bar + 3.0 * beat, # Bar 34 Beat 4 (Solo pickup '1' on 4&)
        6: t0 + 41 * bar + 3.0 * beat, # Bar 42 Beat 4 (pickup '6 7' on 4&)
        7: t0 + 49 * bar + 3.0 * beat, # Bar 50 Beat 4 (pickup '1' on 4&)
        8: t0,                         # Section A (Bar 1-18)
        9: t0 + 18 * bar,              # Section B (Bar 19-34前半)
        10: t0 + 33 * bar + 3.0 * beat,# Section C (Bar 34尾-58)
        11: t0,                        # Full song (Bar 1-58)
    }
    ok_jz, res_jz = audit_song('jizhou', jz_dir, jz_licks, beat_offset=0.141, guitar_stem_path=jz_stem, lick_start_secs=jz_starts, key_pc=0)
    summary['jizhou'] = {'status': 'PASS' if ok_jz else 'FAIL', 'licks': res_jz}
    all_ok = all_ok and ok_jz

    # 2) Audit crackglow
    cg_dir = root / 'songs' / 'crackglow'
    cg_data = json.loads((cg_dir / 'data.json').read_text(encoding='utf-8-sig'))
    ok_cg, res_cg = audit_song('crackglow', cg_dir, cg_data['licks'], beat_offset=float(cg_data.get('beatOffsetSec', 0.141)))
    summary['crackglow'] = {'status': 'PASS' if ok_cg else 'FAIL', 'licks': res_cg}
    all_ok = all_ok and ok_cg

    report_path = root / 'pipeline' / 'qa_gate_report.json'
    report_path.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f'\nOVERALL: {"PASS" if all_ok else "FAIL"} -> {report_path}')
    if not all_ok:
        sys.exit(1)


if __name__ == '__main__':
    main()
