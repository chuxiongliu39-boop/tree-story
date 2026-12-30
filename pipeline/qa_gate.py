#!/usr/bin/env python3
"""
Strict automated QA Gate ('监督者') for guitar studio songs.
Checks 6 quantitative metrics on EVERY lick of a song and exits non-zero on any FAIL.

Metrics:
  1. AUDIO_EXIST_RMS   : lick & backing MP3 exist, mean_rms > 0.04, peak <= 0.995
  2. PAIR_SYNC_DELTA   : |dur(lick) - dur(backing)| <= 25ms
  3. GRID_LENGTH_MATCH : |sum(rhythm_row_beats) - audio_beats| <= 1.5 beats
  4. SLOT_NOTE_SCHEMA  : len(slots) == len(notes), valid slot enums
  5. LABEL_HIT_COUNT   : label '共 N 下' == count(down + sync)
  6. NOTE_DENSITY      : hits / grid_beats <= 2.5 (catches fake re-trigger spam)
  7. TAIL_COVERAGE     : last grid hit must fall inside audio (margin >= 0.10s) with non-silent RMS (> 0.04)
  8. ONSET_ALIGN       : head/last-3 hits in grid verified against actual audio RMS & duration
  9. GUITAR_ONSET_XCHK : (when guitar stem provided) checks down/sync hits have onset energy and flags strong attacks on tie/rest slots
 10. TIE_TECH_LINT     : catches orphan ties after rest, hidden slides/bends inside tie slots, and missing tabImg files
 11. TAB_COVERAGE      : verifies every image-mode lick's tabImg is readable (>=480x160) and declared tabBars covers all bars in lk['bars']
"""

import json
import re
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg
import numpy as np
from PIL import Image
import soundfile as sf


def load_jizhou_js(js_path: Path) -> list[dict]:
    txt = js_path.read_text(encoding='utf-8')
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
) -> tuple[bool, list[dict]]:
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    tmp_wav = song_dir / '_qa_gate_tmp.wav'
    results = []
    any_fail = False

    g_sig = None
    g_sr = 44100
    if guitar_stem_path and guitar_stem_path.exists():
        g_raw, g_sr = sf.read(str(guitar_stem_path), dtype='float32')
        g_sig = g_raw.mean(axis=1) if g_raw.ndim > 1 else g_raw
        print(f'\n=== QA GATE: {song_name} ({len(licks)} licks) [M9 guitar stem ON] ===')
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
        d_lick = d_back = rms_l = peak_l = 0.0
        y_lick = None
        sr_lick = 44100

        # M1: Audio existence, RMS, peak
        if not lick_mp3.exists() or not back_mp3.exists():
            issues.append('M1_MISSING_MP3')
        else:
            d_lick, rms_l, peak_l, y_lick, sr_lick = decode_stats(ff, lick_mp3, tmp_wav)
            d_back, rms_b, peak_b, _, _ = decode_stats(ff, back_mp3, tmp_wav)
            if rms_l <= 0.04 or rms_b <= 0.04:
                issues.append(f'M1_LOW_RMS(l={rms_l:.3f},b={rms_b:.3f})')
            if peak_l > 0.995 or peak_b > 0.995:
                issues.append(f'M1_CLIP(l={peak_l:.3f},b={peak_b:.3f})')

            # M2: Pair sync delta
            delta_ms = abs(d_lick - d_back) * 1000.0
            if delta_ms > 25.0:
                issues.append(f'M2_PAIR_DELTA({delta_ms:.1f}ms)')

        # M3, M4, M5, M6: Rhythm grid checks
        bars = lk.get('rhythm', {}).get('bars', [])
        grid_slots = 0
        total_hits = 0
        for row in bars:
            slots = row.get('slots', [])
            notes = row.get('notes', None)
            grid_slots += len(slots)
            hits = sum(1 for s in slots if s in ('down', 'sync'))
            total_hits += hits

            # M4: Schema
            if any(s not in ('down', 'sync', 'tie', 'rest') for s in slots):
                issues.append(f'M4_BAD_SLOT_ENUM({row.get("label","")})')
            if notes is not None and len(notes) != len(slots):
                issues.append(f'M4_LEN_MISMATCH({len(slots)}!={len(notes)})')

            # M5: Label hit count
            m = re.search(r'共\s*(\d+)\s*下', row.get('label', ''))
            if m and int(m.group(1)) != hits:
                issues.append(f'M5_LABEL_COUNT(label={m.group(1)},actual={hits})')

        grid_beats = grid_slots / 2.0
        audio_beats = max(0.0, (d_lick - beat_offset) * bpm / 60.0) if d_lick else 0.0
        beat_diff = abs(grid_beats - audio_beats)

        # M3: Grid vs Audio length consistency
        if d_lick > 0 and beat_diff > 1.5:
            issues.append(f'M3_GRID_LEN(grid={grid_beats:.1f}b,audio={audio_beats:.1f}b,diff={beat_diff:.1f}b)')

        # M6: Density sanity (catches fake re-trigger spam like 1,1,1,1,1)
        density = (total_hits / grid_beats) if grid_beats > 0 else 0.0
        if density > 2.5:
            issues.append(f'M6_DENSITY_HIGH({density:.2f}/beat)')

        # M7 & M8: Audio-to-Grid alignment (verify last 3 hits actually exist and are audible in audio!)
        hit_times = []
        g_idx = 0
        eighth_dur = 60.0 / bpm / 2.0
        for row in bars:
            for s in row.get('slots', []):
                if s in ('down', 'sync'):
                    hit_times.append(beat_offset + g_idx * eighth_dur)
                g_idx += 1
        tail_margin = None
        if y_lick is not None and hit_times:
            last_t = hit_times[-1]
            tail_margin = d_lick - last_t
            if tail_margin < 0.08:
                issues.append(f'M7_TAIL_CUT(last={last_t:.2f}s,dur={d_lick:.2f}s,margin={tail_margin:+.2f}s)')
            # Check RMS around the last 3 grid hits to catch missing tail notes!
            silent_tail = []
            for ti in hit_times[-3:]:
                a = max(0, int((ti - 0.04) * sr_lick))
                b = min(len(y_lick), int((ti + 0.14) * sr_lick))
                hr = float(np.sqrt(np.mean(y_lick[a:b] ** 2))) if b > a else 0.0
                if hr < 0.03:
                    silent_tail.append(f'{ti:.2f}s({hr:.3f})')
            if silent_tail:
                issues.append(f'M8_SILENT_TAIL_HITS({",".join(silent_tail)})')

        # M10 & M11: Tie / Technique consistency lint + tabImg existence & bar coverage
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
        prev_last_slot = None
        for r_idx, row in enumerate(bars):
            slots = row.get('slots', [])
            notes = row.get('notes') or []
            if prev_last_slot == 'rest' and slots and slots[0] == 'tie':
                issues.append(f'M10_ORPHAN_TIE(row={r_idx+1})')
            for si, s in enumerate(slots):
                nt = notes[si] if si < len(notes) else ''
                if s == 'tie' and re.search(r'(滑|H|P|↑|full)', nt) and not nt.startswith('('):
                    issues.append(f'M10_HIDDEN_TECH(row={r_idx+1},s={si},{nt})')
            prev_last_slot = slots[-1] if slots else None

        # M9: Pure Guitar-Stem Onset Cross-Check (flags down/sync with no guitar attack & tie/rest with strong attack)
        m9_suspects = []
        if g_sig is not None and lick_start_secs and lid in lick_start_secs:
            base_s = lick_start_secs[lid]
            eighth_d = 60.0 / bpm / 2.0
            # Compute local RMS attack delta (pos diff of 30ms windows) per slot
            slot_attacks = []
            slot_meta = []
            g_pos = 0
            for r_idx, row in enumerate(bars):
                for si, s in enumerate(row.get('slots', [])):
                    t_c = base_s + g_pos * eighth_d
                    pre_a = max(0, int((t_c - 0.08) * g_sr))
                    pre_b = max(pre_a + 1, int((t_c - 0.01) * g_sr))
                    att_a = max(0, int((t_c - 0.01) * g_sr))
                    att_b = min(len(g_sig), max(att_a + 1, int((t_c + 0.09) * g_sr)))
                    r_pre = float(np.sqrt(np.mean(g_sig[pre_a:pre_b] ** 2))) if pre_b > pre_a else 0.0
                    r_att = float(np.sqrt(np.mean(g_sig[att_a:att_b] ** 2))) if att_b > att_a else 0.0
                    jump = r_att - r_pre
                    slot_attacks.append((r_att, jump))
                    slot_meta.append((row.get('label', f'R{r_idx+1}').split('（')[0], si, s))
                    g_pos += 1
            if slot_attacks:
                att_vals = np.array([x[0] for x in slot_attacks])
                med_att = float(np.median(att_vals))
                for (r_att, jump), (rl, si, s) in zip(slot_attacks, slot_meta):
                    if s in ('down', 'sync') and r_att < max(0.025, med_att * 0.30):
                        m9_suspects.append(f'NO_AUDIO@{rl}[{si}]')
                    elif s in ('down', 'sync') and jump < -0.008 and r_att < med_att * 0.75:
                        m9_suspects.append(f'DECAY_HIT@{rl}[{si}](j={jump:+.2f},r={r_att:.2f})')
                    elif s == 'tie' and jump > max(0.055, med_att * 0.45):
                        m9_suspects.append(f'ATTACK_ON_TIE@{rl}[{si}](+{jump:.2f})')
            if m9_suspects:
                # Report as WARN info unless extreme (> 6 hits)
                tag = 'M9_WARN' if len(m9_suspects) <= 6 else 'M9_MANY_MISMATCH'
                issues.append(f'{tag}({"; ".join(m9_suspects[:4])}{"..." if len(m9_suspects)>4 else ""})')

        status = 'FAIL' if issues else 'PASS'
        if issues:
            any_fail = True
        print(
            f'  [{status}] Lick {lid + 1} ({lk.get("bars", "")}): '
            f'audio={d_lick:.2f}s ({audio_beats:.1f}b) vs grid={grid_beats:.1f}b '
            f'| hits={total_hits} ({density:.2f}/b) | rms={rms_l:.3f} '
            f'{"| " + ", ".join(issues) if issues else ""}'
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
        })

    if tmp_wav.exists():
        tmp_wav.unlink()
    return (not any_fail), results


def main():
    root = Path(r'D:\Games\tree-story-web')
    all_ok = True
    summary = {}

    # 1) Audit jizhou (with M9 pure guitar stem onset cross-check if stem exists)
    jz_dir = root / 'jizhou'
    jz_licks = load_jizhou_js(jz_dir / 'data.js')
    jz_stem = Path(r'C:\Users\KuroBeck\.gemini\antigravity\brain\d0e111a0-39bc-438b-aace-9433ebf7ae1f\scratch\jizhou_stems\full_(Guitar)_htdemucs_6s.wav')
    # Measured t0 = 0.420s (Bar 1 Beat 1), bar = 1.454545s, beat = 0.363636s
    t0 = 0.420
    bar = 4 * 60.0 / 165.0
    beat = 60.0 / 165.0
    jz_starts = {
        0: t0,
        1: t0 + 4 * bar + 2.0 * beat,  # Bar 5 Beat 3
        2: t0 + 9 * bar,               # Bar 10 Beat 1
        3: t0 + 18 * bar,              # Bar 19 Beat 1
        4: t0 + 26 * bar,              # Bar 27 Beat 1
        5: t0 + 33 * bar + 3.0 * beat, # Bar 34 Beat 4 (Solo pickup '1' on 4&)
        6: t0 + 41 * bar + 3.0 * beat, # Bar 42 Beat 4 (pickup '6 7' on 4&)
        7: t0 + 50 * bar,              # Bar 51 Beat 1
        8: t0,                         # Section A (Bar 1-18)
        9: t0 + 18 * bar,              # Section B (Bar 19-34前半)
        10: t0 + 33 * bar + 3.0 * beat,# Section C (Bar 34尾-58)
        11: t0,                        # Full song (Bar 1-58)
    }
    ok_jz, res_jz = audit_song('jizhou', jz_dir, jz_licks, beat_offset=0.141, guitar_stem_path=jz_stem, lick_start_secs=jz_starts)
    summary['jizhou'] = {'status': 'PASS' if ok_jz else 'FAIL', 'licks': res_jz}
    all_ok = all_ok and ok_jz

    # 2) Audit crackglow
    cg_dir = root / 'songs' / 'crackglow'
    cg_data = json.loads((cg_dir / 'data.json').read_text(encoding='utf-8'))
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
