#!/usr/bin/env python3
"""
Automated English Audio-vs-Transcript QA Supervisor ('监督者') for tree-story.
Transcribes every audio/beat-N.mp3 via faster-whisper (base.en) and compares
word-by-word against window.SENTENCE_DATA[N].sentence in data.js.

Metrics per clip:
  - HEAD_MATCH       : first 1-2 words match expected start (catches head cut / prev-sentence spill)
  - TAIL_MATCH       : last 1-2 words match expected end   (catches tail cut / next-sentence spill)
  - SIMILARITY       : SequenceMatcher ratio >= 0.85
  - RMS              : mean_rms > 0.03
"""

import difflib
import json
import re
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg
import numpy as np
import soundfile as sf


def norm_words(text: str) -> list[str]:
    text = text.lower().replace("’", "'").replace("—", " ").replace("-", " ")
    text = re.sub(r"[^a-z0-9'\s]", " ", text)
    return [w for w in text.split() if w]


def load_sentences(data_js: Path) -> list[dict]:
    out = subprocess.check_output(
        [
            'node', '-e',
            f'const w={{}}; new Function("window", require("fs").readFileSync({json.dumps(str(data_js))},"utf8"))(w); console.log(JSON.stringify(w.SENTENCE_DATA));',
        ],
        text=True,
        encoding='utf-8',
    )
    return json.loads(out)


def main():
    from faster_whisper import WhisperModel

    root = Path(r'D:\Games\tree-story-web')
    audio_dir = root / 'audio'
    sentences = [s for s in load_sentences(root / 'data.js') if not s.get('isSection')]
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    tmp_wav = root / 'pipeline' / '_en_qa_tmp.wav'

    print(f'Loading faster-whisper base.en to audit {len(sentences)} clips...')
    model = WhisperModel('base.en', device='cpu', compute_type='int8')

    results = []
    fails = 0
    for item in sentences:
        idx = item['id']
        expected = item['sentence']
        mp3 = audio_dir / f'beat-{idx}.mp3'
        subprocess.run(
            [ff, '-y', '-i', str(mp3), '-ar', '16000', '-ac', '1', str(tmp_wav)],
            capture_output=True, check=True,
        )
        y, sr = sf.read(str(tmp_wav), dtype='float32')
        dur = len(y) / sr
        rms = float(np.sqrt(np.mean(y ** 2)))

        segs, _ = model.transcribe(y, language='en', beam_size=1, vad_filter=False, word_timestamps=True, compression_ratio_threshold=3.5)
        seg_list = list(segs)
        heard = ' '.join(s.text.strip() for s in seg_list).strip()
        w_list = [w for s in seg_list for w in (s.words or [])]

        exp_w = norm_words(expected)
        hrd_w = norm_words(heard)
        sim = difflib.SequenceMatcher(None, exp_w, hrd_w).ratio()
        head_ok = bool(exp_w and hrd_w and (hrd_w[0] == exp_w[0] or (exp_w[0].startswith(hrd_w[0] + "'"))))
        tail_ok = bool(exp_w and hrd_w and (hrd_w[-1] == exp_w[-1] or difflib.SequenceMatcher(None, hrd_w[-1], exp_w[-1]).ratio() >= 0.8))

        issues = []
        if rms <= 0.03:
            issues.append(f'LOW_RMS({rms:.3f})')
        # Active speech loudness consistency check (target ~0.125, allow +/-2.5 dB: 0.095..0.165)
        win = int(0.05 * sr)
        f_rms = np.array([float(np.sqrt(np.mean(y[k:k+win] ** 2))) for k in range(0, max(1, len(y) - win), win)])
        act_t = max(0.015, float(np.percentile(f_rms, 40))) if len(f_rms) else 0.015
        act_rms = float(np.mean(f_rms[f_rms >= act_t])) if np.any(f_rms >= act_t) else rms
        if act_rms < 0.095 or act_rms > 0.165:
            issues.append(f'LOUDNESS_DRIFT(act={act_rms:.3f})')
        if not head_ok:
            issues.append(f'HEAD(exp={exp_w[0] if exp_w else ""},got={hrd_w[0] if hrd_w else ""})')
        if not tail_ok:
            issues.append(f'TAIL(exp={exp_w[-1] if exp_w else ""},got={hrd_w[-1] if hrd_w else ""})')
        if sim < 0.85:
            issues.append(f'SIM({sim:.2f})')
        # Physical HEAD_CUT check: catches clipped first syllable / abrupt cut-in
        f80 = float(np.sqrt(np.mean(y[:int(0.08 * sr)] ** 2)))
        head_ratio = f80 / max(rms, 1e-6)
        if f80 > 0.030 or head_ratio > 0.25:
            issues.append(f'HEAD_CUT(f80={f80:.3f},ratio={head_ratio:.2f})')
        # Physical TAIL_CUT check: catches clipped final syllables that Whisper LM autocompletes
        l80 = float(np.sqrt(np.mean(y[-int(0.08 * sr):] ** 2)))
        l100 = float(np.sqrt(np.mean(y[-int(0.10 * sr):] ** 2)))
        tail_ratio = l80 / max(rms, 1e-6)
        if l80 > 0.030 or l100 > 0.045 or tail_ratio > 0.25:
            issues.append(f'TAIL_CUT(l80={l80:.3f},ratio={tail_ratio:.2f})')

        # Recall integrity check: before + answer + after MUST match a verbatim substring of sentence
        rec = item.get('recall') or {}
        rec_joined = re.sub(r'\s+', ' ', (rec.get('before', '') + rec.get('answer', '') + rec.get('after', '')).lower().replace('’', "'")).strip()
        sent_norm = re.sub(r'\s+', ' ', expected.lower().replace('’', "'")).strip()
        if not rec.get('answer') or rec_joined not in sent_norm:
            issues.append('RECALL_MISMATCH_SENTENCE')

        # Paraphrase prompt/starter/sample quality check (collocations, completeness, hygiene)
        para = item.get('paraphrase') or {}
        starters = para.get('starters') or []
        sample = (para.get('sample') or '').strip()
        banned_phrases = [
            'deep time',
            'real time outdoors',
            'supports and forms them',
            'audience hits',
            'in a real tree',
        ]
        para_blob = ' || '.join(starters + [sample]).lower()
        if len(starters) < 2 or len(sample.split()) < 6:
            issues.append('PARA_INCOMPLETE')
        for bp in banned_phrases:
            if bp in para_blob:
                issues.append(f'PARA_AWKWARD("{bp}")')
        if '  ' in para_blob:
            issues.append('PARA_DOUBLE_SPACE')
        if re.search(r'\b([a-z]+)\s+\1\b', para_blob):
            issues.append('PARA_DUP_WORD')

        status = 'FAIL' if issues else 'PASS'
        if issues:
            fails += 1
        print(f'[{status}] beat-{idx:02d} ({dur:4.2f}s, sim={sim:.2f}) ' + (', '.join(issues) if issues else 'OK'))
        if issues:
            print(f'   EXP: {expected}')
            print(f'   GOT: {heard}')

        results.append({
            'id': idx,
            'status': status,
            'dur': round(dur, 2),
            'rms': round(rms, 4),
            'sim': round(sim, 3),
            'headOk': head_ok,
            'tailOk': tail_ok,
            'expected': expected,
            'heard': heard,
            'issues': issues,
        })

    if tmp_wav.exists():
        tmp_wav.unlink()

    report = {'total': len(results), 'passed': len(results) - fails, 'failed': fails, 'clips': results}
    out_path = root / 'pipeline' / 'english_qa_report.json'
    out_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f'\nENGLISH QA: {len(results) - fails}/{len(results)} PASS, {fails} FAIL -> {out_path}')
    if fails:
        sys.exit(1)


if __name__ == '__main__':
    main()
