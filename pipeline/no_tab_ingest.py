#!/usr/bin/env python3
"""
Reusable NO-TAB audio/video -> interactive guitar studio ingestion pipeline.

Stages:
  1. 6-stem separation (htdemucs_6s via audio_separator) or reuse --stems-dir
  2. Tempo / BPM & beat-phase grid detection (drums stem via librosa)
  3. Phrase slicing at real guitar energy valleys (Python PCM fades, zero afade bugs)
  4. Guitar pitch/onset transcription (librosa pyin + onset_detect)
     -> Viterbi playable fretboard TAB solver -> quantized 8th-note rhythm grid
  5. Automated QA ("监工"): decodes every MP3, checks RMS/peak/duration/schema/counts

Usage:
  # Full run on a new video or audio file with NO TAB:
  python pipeline/no_tab_ingest.py --input "path/to/song.mp4" --out-dir "songs/my-song" --title "My Song"

  # Fast run reusing already separated stems:
  python pipeline/no_tab_ingest.py --stems-dir "path/to/stems" --orig-wav "path/to/full.wav" --out-dir "path/to/out" --title "Demo"
"""

import argparse
import json
import math
import os
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg
import librosa
import numpy as np
import soundfile as sf

# Standard tuning MIDI notes for strings 1..6 (high e -> low E)
STRING_OPEN_MIDI = {
    1: 64,  # E4
    2: 59,  # B3
    3: 55,  # G3
    4: 50,  # D3
    5: 45,  # A2
    6: 40,  # E2
}
NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
MAJOR_PROFILE = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
LEAD_IN_SEC = 0.141  # Matches studio LICK_BEAT_OFFSET


def to_mono(y: np.ndarray) -> np.ndarray:
    return y.mean(axis=1) if y.ndim > 1 else y


def apply_fade(seg: np.ndarray, sr: int, fi: float = 0.012, fo: float = 0.025) -> np.ndarray:
    seg = seg.copy()
    ni = min(int(fi * sr), len(seg) // 4)
    no = min(int(fo * sr), len(seg) // 4)
    if ni > 0:
        w = np.linspace(0.0, 1.0, ni, dtype='float32')
        seg[:ni] *= w[:, None] if seg.ndim == 2 else w
    if no > 0:
        w = np.linspace(1.0, 0.0, no, dtype='float32')
        seg[-no:] *= w[:, None] if seg.ndim == 2 else w
    return seg


def encode_mp3(ff: str, seg: np.ndarray, sr: int, out_mp3: Path, tmp_wav: Path):
    sf.write(str(tmp_wav), seg, sr, subtype='PCM_16')
    subprocess.run(
        [ff, '-y', '-i', str(tmp_wav), '-b:a', '128k', str(out_mp3)],
        capture_output=True,
        check=True,
    )


def estimate_key(y_mono: np.ndarray, sr: int) -> tuple[str, int]:
    """Return (e.g. '1=C', root_pitch_class 0..11) using Krumhansl-Schmuckler chroma correlation."""
    chroma = librosa.feature.chroma_cqt(y=y_mono, sr=sr)
    chroma_mean = chroma.mean(axis=1)
    best_pc, best_corr = 0, -1.0
    for pc in range(12):
        corr = float(np.corrcoef(np.roll(MAJOR_PROFILE, pc), chroma_mean)[0, 1])
        if corr > best_corr:
            best_corr = corr
            best_pc = pc
    return f"1={NOTE_NAMES[best_pc]}", best_pc


def midi_to_degree(midi: int, root_pc: int) -> str:
    semis = (midi - root_pc) % 12
    table = {
        0: '1', 1: '#1', 2: '2', 3: '#2', 4: '3', 5: '4',
        6: '#4', 7: '5', 8: '#5', 9: '6', 10: '#6', 11: '7',
    }
    return table[semis]


def solve_fretboard_viterbi(midis: list[int], max_fret: int = 22) -> list[tuple[int, int]]:
    """Map MIDI pitches to playable (string 1..6, fret 0..22) minimizing hand movement & stretch."""
    if not midis:
        return []
    candidates_per_note = []
    for m in midis:
        cands = []
        for s, open_m in STRING_OPEN_MIDI.items():
            f = m - open_m
            if 0 <= f <= max_fret:
                cands.append((s, f))
        if not cands:
            # Clamp into playable range by octave folding
            mm = m
            while mm < 40:
                mm += 12
            while mm > 86:
                mm -= 12
            for s, open_m in STRING_OPEN_MIDI.items():
                f = mm - open_m
                if 0 <= f <= max_fret:
                    cands.append((s, f))
        candidates_per_note.append(cands)

    def unary_cost(s: int, f: int) -> float:
        # Slight preference for middle frets (5-15) and higher melody strings for lead guitar
        return 0.12 * abs(f - 10) + 0.08 * (s - 1)

    def trans_cost(prev: tuple[int, int], cur: tuple[int, int]) -> float:
        ps, pf = prev
        cs, cf = cur
        df = abs(cf - pf)
        ds = abs(cs - ps)
        # Open string transitions are cheap
        if pf == 0 or cf == 0:
            return 0.6 * ds
        stretch_pen = 0.0 if df <= 4 else (df - 4) * 2.5
        return 0.7 * df + 1.1 * ds + stretch_pen

    n = len(candidates_per_note)
    dp = [{c: unary_cost(*c) for c in candidates_per_note[0]}]
    back = [{}]
    for i in range(1, n):
        cur_dp = {}
        cur_back = {}
        for c in candidates_per_note[i]:
            best_p, best_v = None, 1e18
            for p, pv in dp[i - 1].items():
                v = pv + trans_cost(p, c) + unary_cost(*c)
                if v < best_v:
                    best_v = v
                    best_p = p
            cur_dp[c] = best_v
            cur_back[c] = best_p
        dp.append(cur_dp)
        back.append(cur_back)

    last = min(dp[-1], key=dp[-1].get)
    path = [last]
    for i in range(n - 1, 0, -1):
        path.append(back[i][path[-1]])
    path.reverse()
    return path


def detect_tempo_and_grid(drums_mono: np.ndarray, sr: int, bpm_override: float | None = None):
    """Estimate BPM and beat-phase t0 using librosa beat tracking."""
    tempo, beat_frames = librosa.beat.beat_track(y=drums_mono, sr=sr, units='frames')
    bpm_est = float(np.atleast_1d(tempo)[0])
    bpm = float(bpm_override) if bpm_override else round(bpm_est, 1)
    beat_times = librosa.frames_to_time(beat_frames, sr=sr)
    if len(beat_times) >= 4:
        beat_dur = 60.0 / bpm
        # Robust phase fit: median residual modulo beat_dur
        phases = beat_times % beat_dur
        ang = 2 * np.pi * phases / beat_dur
        mean_ang = math.atan2(float(np.mean(np.sin(ang))), float(np.mean(np.cos(ang))))
        if mean_ang < 0:
            mean_ang += 2 * np.pi
        t0 = mean_ang * beat_dur / (2 * np.pi)
        # Jitter in ms
        residuals = np.abs(((beat_times - t0 + beat_dur / 2) % beat_dur) - beat_dur / 2) * 1000.0
        jitter_p95 = float(np.percentile(residuals, 95))
    else:
        t0 = 0.0
        jitter_p95 = 999.0
    return bpm, t0, jitter_p95


def find_valley_boundaries(guitar_mono: np.ndarray, sr: int, bpm: float, t0: float, bars_per_lick: int = 8) -> list[tuple[float, float]]:
    """Snap lick boundaries to the lowest guitar RMS valley within +/- 0.25s of target bar boundaries."""
    dur = len(guitar_mono) / sr
    bar_dur = 4 * 60.0 / bpm
    target_step = bars_per_lick * bar_dur
    hop = int(sr * 0.01)
    n_win = len(guitar_mono) // hop
    env = np.sqrt(np.mean(guitar_mono[:n_win * hop].reshape(n_win, hop) ** 2, axis=1))

    cuts = [max(0.0, t0 - LEAD_IN_SEC)]
    k = 1
    while True:
        target = t0 + k * target_step
        if target >= dur - 2.0:
            break
        # Search +/- 0.35s around target for lowest RMS valley (avoid cutting sustained notes)
        a = max(0, int((target - 0.35) / 0.01))
        b = min(len(env) - 1, int((target + 0.35) / 0.01))
        best_i = a + int(np.argmin(env[a:b + 1]))
        # Snap gently to nearest beat boundary within +/-0.2s if valley is broad
        cut_t = best_i * 0.01
        cuts.append(cut_t)
        k += 1
    cuts.append(dur)

    windows = []
    for i in range(len(cuts) - 1):
        s, e = cuts[i], cuts[i + 1]
        if e - s >= 2.0:
            windows.append((round(s, 4), round(e, 4)))
    return windows


def get_basic_pitch_session():
    """Load Spotify Basic Pitch ONNX model directly via onnxruntime (no TF/old numpy needed)."""
    import basic_pitch
    import onnxruntime as ort

    model_path = os.path.join(os.path.dirname(basic_pitch.__file__), 'saved_models', 'icassp_2022', 'nmp.onnx')
    return ort.InferenceSession(model_path, providers=['CPUExecutionProvider'])


def run_basic_pitch_onnx(
    y_mono: np.ndarray,
    sr: int,
    onset_thresh: float = 0.65,
    frame_thresh: float = 0.40,
    min_note_sec: float = 0.08,
    same_pitch_refract_sec: float = 0.22,
    silence_db: float = -32.0,
) -> list[dict]:
    """Polyphonic note transcription using Basic Pitch nmp.onnx with anti-retrigger and energy gating."""
    bp_sr = 22050
    win_len = 43844
    n_frames_win = 172
    hop_samples = 256  # 22050 / 256 = 86.133 fps (~11.61ms/frame)
    n_overlap_frames = 30
    overlap_samples = n_overlap_frames * hop_samples
    step_samples = win_len - overlap_samples
    pad_half = n_overlap_frames // 2

    if sr != bp_sr:
        y = librosa.resample(y_mono.astype('float32'), orig_sr=sr, target_sr=bp_sr)
    else:
        y = y_mono.astype('float32')

    # Pad start with half overlap and tail to fit full window
    orig_len = len(y)
    pad_left = overlap_samples // 2
    y_pad = np.pad(y, (pad_left, win_len), mode='constant')

    sess = get_basic_pitch_session()
    in_name = sess.get_inputs()[0].name
    o_onset = next(o.name for o in sess.get_outputs() if o.name.endswith(':2'))
    o_frame = next(o.name for o in sess.get_outputs() if o.name.endswith(':1'))

    windows = []
    pos = 0
    while pos + win_len <= len(y_pad):
        windows.append(y_pad[pos:pos + win_len])
        pos += step_samples
        if pos >= orig_len + pad_left + step_samples:
            break

    batch = np.stack(windows, axis=0)[:, :, None].astype('float32')
    onsets_all, frames_all = sess.run([o_onset, o_frame], {in_name: batch})

    on_chunks = []
    fr_chunks = []
    for i in range(len(windows)):
        on_chunks.append(onsets_all[i, pad_half:n_frames_win - pad_half, :])
        fr_chunks.append(frames_all[i, pad_half:n_frames_win - pad_half, :])
    onset_mat = np.concatenate(on_chunks, axis=0)
    frame_mat = np.concatenate(fr_chunks, axis=0)

    fps = bp_sr / hop_samples
    max_frames = int(math.ceil((orig_len / bp_sr) * fps))
    onset_mat = onset_mat[:max_frames]
    frame_mat = frame_mat[:max_frames]

    # Precompute short-time energy gate to kill hallucinated notes in rest bars
    silence_rms = 10.0 ** (silence_db / 20.0)
    min_frames = max(2, int(round(min_note_sec * fps)))
    refract_frames = max(min_frames, int(round(same_pitch_refract_sec * fps)))

    notes = []
    for midi in range(40, 89):
        p = midi - 21
        on_col = onset_mat[:, p]
        fr_col = frame_mat[:, p]
        peaks = []
        for t in range(1, len(on_col) - 1):
            if on_col[t] >= onset_thresh and on_col[t] >= on_col[t - 1] and on_col[t] >= on_col[t + 1]:
                # Refractory period stops sustained distorted notes from re-triggering as fake 1,1,1,1 spam
                if not peaks or t - peaks[-1] >= refract_frames:
                    peaks.append(t)
        for idx_p, st in enumerate(peaks):
            next_st = peaks[idx_p + 1] if idx_p + 1 < len(peaks) else len(fr_col)
            en = st + 1
            while en < next_st and fr_col[en] >= frame_thresh:
                en += 1
            dur_f = en - st
            if dur_f < min_frames:
                continue
            sa = int((st / fps) * bp_sr)
            sb = min(len(y), max(sa + 1, int((en / fps) * bp_sr)))
            seg_rms = float(np.sqrt(np.mean(y[sa:sb] ** 2)))
            if seg_rms < silence_rms:
                continue
            conf = float(np.clip(0.55 * on_col[st] + 0.45 * np.mean(fr_col[st:en]), 0.1, 0.99))
            notes.append({
                'onsetSec': float(st / fps),
                'durSec': float(dur_f / fps),
                'midi': int(midi),
                'hz': round(float(librosa.midi_to_hz(midi)), 2),
                'confidence': round(conf, 3),
            })

    # Suppress obvious octave/harmonic ghosts within 45ms when a stronger fundamental or higher lead exists
    notes.sort(key=lambda n: (n['onsetSec'], -n['confidence']))
    cleaned = []
    for n in notes:
        is_ghost = False
        for prev in cleaned[-6:]:
            if abs(n['onsetSec'] - prev['onsetSec']) <= 0.045:
                if abs(n['midi'] - prev['midi']) in (12, 19, 24) and n['confidence'] < prev['confidence'] * 0.95:
                    is_ghost = True
                    break
        if not is_ghost:
            cleaned.append(n)
    cleaned.sort(key=lambda n: (n['onsetSec'], -n['midi']))
    return cleaned


def transcribe_lick(guitar_seg: np.ndarray, sr: int, bpm: float, root_pc: int, lick_idx: int, engine: str = 'basic-pitch') -> dict:
    """Transcribe isolated guitar lick (polyphonic via basic-pitch ONNX, or mono via pyin) into TAB + rhythm grid."""
    y = to_mono(guitar_seg).astype('float32')
    beat_dur = 60.0 / bpm
    dur_total = len(y) / sr

    raw_notes = []
    if engine == 'basic-pitch':
        try:
            raw_notes = run_basic_pitch_onnx(y, sr)
        except Exception as exc:
            print(f'  [WARN] basic-pitch failed ({exc}), falling back to pyin')
            engine = 'pyin'

    if engine == 'pyin':
        # Fallback: monophonic onset + pYIN
        onset_frames = librosa.onset.onset_detect(y=y, sr=sr, backtrack=True, units='frames')
        onset_times = librosa.frames_to_time(onset_frames, sr=sr)
        f0, voiced_flag, voiced_prob = librosa.pyin(
            y, fmin=librosa.note_to_hz('E2'), fmax=librosa.note_to_hz('E6'),
            sr=sr, frame_length=2048, hop_length=512,
        )
        f0_times = librosa.times_like(f0, sr=sr, hop_length=512)
        for i, ot in enumerate(onset_times):
            end_t = float(onset_times[i + 1]) if i + 1 < len(onset_times) else dur_total
            if end_t - ot < 0.06:
                continue
            mask = (f0_times >= ot) & (f0_times < min(end_t, ot + 0.35)) & voiced_flag & np.isfinite(f0)
            if not np.any(mask):
                continue
            med_hz = float(np.median(f0[mask]))
            conf = float(np.clip(np.median(voiced_prob[mask]), 0.15, 0.99))
            midi = int(round(librosa.hz_to_midi(med_hz)))
            if 40 <= midi <= 88:
                raw_notes.append({
                    'onsetSec': float(ot), 'durSec': float(end_t - ot),
                    'midi': midi, 'hz': round(med_hz, 2), 'confidence': round(conf, 3),
                })

    # Solve playable string/fret assignment
    sf_path = solve_fretboard_viterbi([n['midi'] for n in raw_notes])
    columns = []
    for i, (n, (s, f)) in enumerate(zip(raw_notes, sf_path)):
        beat = max(0.0, (n['onsetSec'] - LEAD_IN_SEC) / beat_dur)
        dur_b = max(0.5, round((n['durSec'] / beat_dur) * 2) / 2)
        q_beat = round(beat * 2) / 2  # Quantize to 8th note
        columns.append({
            'id': f'l{lick_idx}_n{i}',
            'beat': round(q_beat, 2),
            'duration': round(dur_b, 2),
            'string': int(s),
            'fret': int(f),
            'midi': n['midi'],
            'deg': midi_to_degree(n['midi'], root_pc),
            'confidence': n['confidence'],
            'verified': False,
        })

    # Build quantized 8th-note rhythm rows (16 slots = 2 bars per row, up to 2 rows shown)
    total_beats = max(8.0, (dur_total - LEAD_IN_SEC) / beat_dur)
    total_bars = max(2, int(math.ceil(total_beats / 4.0)))
    # Map slot -> best note (highest confidence if collision)
    slot_map = {}
    for c in columns:
        sl = int(round(c['beat'] * 2))
        if sl not in slot_map or c['confidence'] > slot_map[sl]['confidence']:
            slot_map[sl] = c

    rows = []
    for row_start_bar in range(0, min(total_bars, 4), 2):
        slots = []
        notes_lbl = []
        for si in range(16):
            g_slot = row_start_bar * 8 + si
            if g_slot in slot_map:
                c = slot_map[g_slot]
                slots.append('down' if si % 2 == 0 else 'sync')
                notes_lbl.append(c['deg'])
            else:
                slots.append('rest')
                notes_lbl.append('')
        hits = sum(1 for x in slots if x in ('down', 'sync'))
        rows.append({
            'label': f'Bar {row_start_bar + 1}-{row_start_bar + 2} 自动扒谱（共 {hits} 下）',
            'slots': slots,
            'notes': notes_lbl,
        })

    avg_conf = round(float(np.mean([c['confidence'] for c in columns])), 3) if columns else 0.0

    # Unique fretboard positions for Step 2 SVG map
    fb_notes_map = {}
    for c in columns:
        key = (c['string'], c['fret'])
        if key not in fb_notes_map:
            fb_notes_map[key] = {
                's': c['string'],
                'f': c['fret'],
                'deg': c['deg'],
                'root': c['deg'] == '1',
                'lowConf': c['confidence'] < 0.55,
            }
    frets = [c['fret'] for c in columns] or [5, 10]
    fb_start = max(0, min(frets) - 1)
    fb_end = min(22, max(frets) + 1)

    return {
        'tabData': {
            'confidence': avg_conf,
            'columns': columns,
        },
        'rhythm': {
            'summary': f'AI 自动扒谱生成（平均置信度 {round(avg_conf * 100)}%）：仅标注检测到的实音起音，带问号或浅色格请以耳朵核对为准。',
            'bars': rows,
        },
        'fretboard': {
            'startFret': fb_start,
            'endFret': fb_end,
            'notes': list(fb_notes_map.values()),
        },
    }


def run_qa(out_dir: Path, lick_count: int, expected_durs: list[float], licks: list[dict], ff: str) -> dict:
    """Automated QA gate ('监工') verifying every MP3 and data invariant."""
    tmp_chk = out_dir / '_qa_tmp.wav'
    checks = []
    failed = False
    for i in range(lick_count):
        pair_durs = {}
        for prefix in ('lick', 'backing'):
            mp3 = out_dir / 'audio' / f'{prefix}-{i}.mp3'
            if not mp3.exists():
                checks.append({'file': mp3.name, 'status': 'FAIL', 'reason': 'missing'})
                failed = True
                continue
            subprocess.run([ff, '-y', '-i', str(mp3), str(tmp_chk)], capture_output=True, check=True)
            y, sr = sf.read(str(tmp_chk), dtype='float32')
            dur = len(y) / sr
            rms = float(np.sqrt(np.mean(y ** 2)))
            peak = float(np.max(np.abs(y)))
            pair_durs[prefix] = dur
            dur_err_ms = abs(dur - expected_durs[i]) * 1000.0
            ok = (rms > 0.04) and (peak <= 0.995) and (dur_err_ms <= 80.0)
            if not ok:
                failed = True
            checks.append({
                'file': mp3.name,
                'status': 'PASS' if ok else 'FAIL',
                'dur': round(dur, 3),
                'durErrMs': round(dur_err_ms, 1),
                'rms': round(rms, 4),
                'peak': round(peak, 4),
            })
        if 'lick' in pair_durs and 'backing' in pair_durs:
            delta_ms = abs(pair_durs['lick'] - pair_durs['backing']) * 1000.0
            if delta_ms > 25.0:
                failed = True
                checks.append({'pair': i, 'status': 'FAIL', 'reason': f'pair dur delta {delta_ms:.1f}ms'})

    # Validate schema & rhythm counts
    for lk in licks:
        for row in lk['rhythm']['bars']:
            if len(row['slots']) != len(row['notes']):
                failed = True
                checks.append({'lick': lk['id'], 'status': 'FAIL', 'reason': 'slots/notes length mismatch'})
        for col in lk['tabData']['columns']:
            if not (1 <= col['string'] <= 6 and 0 <= col['fret'] <= 24):
                failed = True
                checks.append({'lick': lk['id'], 'status': 'FAIL', 'reason': f"bad tab col {col}"})

    if tmp_chk.exists():
        tmp_chk.unlink()
    report = {'status': 'FAIL' if failed else 'PASS', 'checks': checks}
    (out_dir / 'qa_report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    return report


def separate_stems(input_path: Path, stems_dir: Path, ff: str) -> tuple[Path, Path]:
    from audio_separator.separator import Separator

    stems_dir.mkdir(parents=True, exist_ok=True)
    full_wav = stems_dir / 'full.wav'
    subprocess.run([ff, '-y', '-i', str(input_path), '-vn', '-ar', '44100', '-ac', '2', str(full_wav)], capture_output=True, check=True)

    sep = Separator(output_dir=str(stems_dir), output_format='WAV')
    sep.load_model('htdemucs_6s.yaml')
    sep.separate(str(full_wav))

    # Build backing from all non-guitar stems
    stem_files = [p for p in stems_dir.glob('full_*htdemucs_6s.wav') if 'Guitar' not in p.name]
    guitar_files = list(stems_dir.glob('full_*Guitar*htdemucs_6s.wav'))
    if not guitar_files or not stem_files:
        raise RuntimeError('Expected Demucs 6-stem output files were not found.')
    mix = None
    sr = 44100
    for sf_path in stem_files:
        y, sr = sf.read(str(sf_path), dtype='float32')
        mix = y if mix is None else mix[:len(y)] + y[:len(mix)]
    peak = float(np.max(np.abs(mix)))
    if peak > 0.98:
        mix *= 0.95 / peak
    backing_wav = stems_dir / 'backing_full.wav'
    sf.write(str(backing_wav), mix, sr, subtype='PCM_16')
    return full_wav, backing_wav


def main():
    ap = argparse.ArgumentParser(description='No-TAB audio/video -> guitar studio pipeline')
    ap.add_argument('--input', help='Input MP4/MP3/WAV file (runs Demucs 6-stem separation)')
    ap.add_argument('--stems-dir', help='Reuse already separated htdemucs_6s stems directory')
    ap.add_argument('--orig-wav', help='Original full mix WAV when using --stems-dir')
    ap.add_argument('--out-dir', required=True, help='Output song directory (writes data.json, audio/, qa_report.json)')
    ap.add_argument('--title', default='Auto-Transcribed Song')
    ap.add_argument('--slug', default='auto-song')
    ap.add_argument('--bpm', type=float, default=None, help='Optional BPM override')
    ap.add_argument('--engine', choices=['basic-pitch', 'pyin'], default='basic-pitch', help='Transcription engine')
    ap.add_argument('--bars-per-lick', type=int, default=8)
    ap.add_argument('--max-licks', type=int, default=0, help='Optional cap for fast testing (0 = all)')
    args = ap.parse_args()

    ff = imageio_ffmpeg.get_ffmpeg_exe()
    out_dir = Path(args.out_dir)
    audio_dir = out_dir / 'audio'
    audio_dir.mkdir(parents=True, exist_ok=True)

    if args.stems_dir:
        stems_dir = Path(args.stems_dir)
        orig_wav = Path(args.orig_wav)
        backing_wav = stems_dir / 'backing_full.wav'
    elif args.input:
        stems_dir = out_dir / '_stems'
        orig_wav, backing_wav = separate_stems(Path(args.input), stems_dir, ff)
    else:
        ap.error('Provide either --input or (--stems-dir and --orig-wav).')

    guitar_wav = next(stems_dir.glob('*Guitar*htdemucs_6s.wav'))
    drums_wav = next(stems_dir.glob('*Drums*htdemucs_6s.wav'))

    orig_y, sr = sf.read(str(orig_wav), dtype='float32')
    back_y, _ = sf.read(str(backing_wav), dtype='float32')
    guit_y, _ = sf.read(str(guitar_wav), dtype='float32')
    drum_y, _ = sf.read(str(drums_wav), dtype='float32')

    guit_mono = to_mono(guit_y)
    drum_mono = to_mono(drum_y)

    # Stage 2: Tempo & Key
    bpm, t0, jitter_p95 = detect_tempo_and_grid(drum_mono, sr, args.bpm)
    key_str, root_pc = estimate_key(guit_mono, sr)
    print(f'[Stage 2] BPM={bpm:.1f}, t0={t0:.3f}s, drum_jitter_p95={jitter_p95:.1f}ms, key={key_str}')

    # Stage 3: Valley-snapped phrase boundaries
    windows = find_valley_boundaries(guit_mono, sr, bpm, t0, args.bars_per_lick)
    if args.max_licks > 0:
        windows = windows[:args.max_licks]
    print(f'[Stage 3] Found {len(windows)} lick windows')

    tmp_wav = out_dir / '_slice_tmp.wav'
    licks = []
    expected_durs = []
    for i, (s, e) in enumerate(windows):
        a, b = int(round(s * sr)), int(round(e * sr))
        encode_mp3(ff, apply_fade(orig_y[a:b], sr), sr, audio_dir / f'lick-{i}.mp3', tmp_wav)
        encode_mp3(ff, apply_fade(back_y[a:b], sr), sr, audio_dir / f'backing-{i}.mp3', tmp_wav)
        expected_durs.append((b - a) / sr)

        # Stage 4: Transcribe isolated guitar stem -> MIDI -> TAB
        t_data = transcribe_lick(guit_y[a:b], sr, bpm, root_pc, i, engine=args.engine)
        licks.append({
            'id': i,
            'title': f'Lick {i + 1} · 自动切句',
            'bars': f'{s:.1f}s–{e:.1f}s',
            'bpm': round(bpm, 1),
            'position': f"{t_data['fretboard']['startFret']}–{t_data['fretboard']['endFret']} 品（自动推断）",
            'audio': f'audio/lick-{i}.mp3',
            'backingAudio': f'audio/backing-{i}.mp3',
            'sourceType': 'audio-only',
            'tabMode': 'auto-svg',
            'tabData': t_data['tabData'],
            'rhythm': t_data['rhythm'],
            'theory': f'自动检测调性 {key_str}（基于吉他分轨色度特征）。',
            'fretboard': t_data['fretboard'],
            'techniques': ['无原谱自动扒谱：建议先 0.75x 盲听确认推弦/滑音/揉弦细节。'],
            'bendTarget': None,
            'variation': '对比原曲听感，核对黄色/红色低置信度音位是否与你的耳扒一致。',
        })
        print(f"  [Stage 4] Lick {i + 1}: {len(t_data['tabData']['columns'])} notes, conf={t_data['tabData']['confidence']:.2f}")

    if tmp_wav.exists():
        tmp_wav.unlink()

    song = {
        'slug': args.slug,
        'title': args.title,
        'key': key_str,
        'bpm': round(bpm, 1),
        'beatOffsetSec': LEAD_IN_SEC,
        'sourceType': 'audio-only',
        'licks': licks,
    }
    (out_dir / 'data.json').write_text(json.dumps(song, ensure_ascii=False, indent=2), encoding='utf-8')

    # Stage 5: Automated QA gate ("监工")
    qa = run_qa(out_dir, len(licks), expected_durs, licks, ff)
    print(f"[Stage 5 QA] {qa['status']} ({len(qa['checks'])} checks) -> {out_dir / 'qa_report.json'}")
    if qa['status'] != 'PASS':
        for c in qa['checks']:
            if c.get('status') == 'FAIL':
                print('  FAIL:', c)
        sys.exit(1)


if __name__ == '__main__':
    main()
