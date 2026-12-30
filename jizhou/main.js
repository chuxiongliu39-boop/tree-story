(() => {
  const params = new URLSearchParams(location.search);
  const SONG_SLUG = params.get('song') || '';
  const ASSET_BASE = SONG_SLUG ? `../songs/${SONG_SLUG}/` : '';
  let LICKS = window.GUITAR_LICKS || [];
  const IDX_KEY = `jizhou_idx_${SONG_SLUG || 'jizhou'}`;
  let idx = Number(localStorage.getItem(IDX_KEY) || '0') || 0;
  let rate = Number(localStorage.getItem('jizhou_rate') || '0.9');
  let looping = false;
  let origAudio = null;
  let myAudioUrl = null;
  let myAudioBlob = null;
  let myAudioBuffer = null;
  let myBufSrc = null;
  let myAudioPlaying = false;
  let myAudio = null;
  let mediaRecorder = null;
  let recChunks = [];
  let isRecording = false;
  let recCountTimer = null;
  let recBackingSrc = null;
  let recBackingGainNode = null;
  let recSessionId = 0;
  let isMixing = false;
  const backingBufferCache = new Map();
  let isComparing = false;

  // Metronome & Rhythm synth
  let audioCtx = null;
  let metroTimer = null;
  let metroBeat = 0;
  let syncMetroRaf = 0;
  let lastSyncBeat = -1;
  let origCountTimers = [];
  let origCountSession = 0;
  let isOrigCounting = false;
  let rhythmTimer = null;
  let lastRhythmRows = null;
  let selectedRhythmRows = new Set();
  const LICK_BEAT_OFFSET = 0.141; // Measured directly on sliced lick-0/1/2.mp3 (0.139s/0.141s/0.143s) at 165.0 BPM
  let syncOffsetMs = Number(localStorage.getItem('jizhou_sync_off_ms') || '0');

  // Tap test state (lick-specific hit trainer)
  let tapRunning = false;
  let tapRowIdx = 0;
  let tapTimer = null;
  let tapEndTimer = null;
  let tapStartMs = 0;
  let tapTargets = [];
  let tapResults = [];
  let tapExtras = 0;

  // Pitch detector state
  let tunerRunning = false;
  let tunerStream = null;
  let tunerAnalyser = null;
  let tunerRaf = 0;

  const doneSet = new Set(JSON.parse(localStorage.getItem('jizhou_done') || '[]'));
  const notesMap = JSON.parse(localStorage.getItem('jizhou_notes') || '{}');

  const el = (id) => document.getElementById(id);
  const lickSelect = el('lick-select');
  const prevBtn = el('prev-btn');
  const nextBtn = el('next-btn');
  const lickTitle = el('lick-title');
  const playOrigBtn = el('play-orig-btn');
  const restartOrigBtn = el('restart-orig-btn');
  const loopBtn = el('loop-btn');
  const metroBtn = el('metro-btn');
  const syncMetroChk = el('sync-metro-chk');
  const offMinusBtn = el('off-minus');
  const offPlusBtn = el('off-plus');
  const offVal = el('off-val');
  const origSeek = el('orig-seek');
  const origTime = el('orig-time');
  const progressTag = el('progress-tag');
  const speedDock = el('speed-dock');
  const speedDockToggle = el('speed-dock-toggle');
  const speedDockBpm = el('speed-dock-bpm');
  const metroLights = [...el('metro-lights').querySelectorAll('i')];
  const tabImg = el('tab-img');
  const tabHeading = el('tab-heading');
  const tabSvgWrap = el('tab-svg-wrap');
  const rhythmSummary = el('rhythm-summary');
  const rhythmGrids = el('rhythm-grids');
  const playRhythmBtn = el('play-rhythm-btn');
  const rhythmPulseChk = el('rhythm-pulse-chk');
  const theoryPos = el('theory-pos');
  const theoryText = el('theory-text');
  const fretboardWrap = el('fretboard-wrap');
  const techList = el('tech-list');
  const tapRowTabs = el('tap-row-tabs');
  const tapTrack = el('tap-track');
  const tapStartBtn = el('tap-start-btn');
  const tapHitBtn = el('tap-hit-btn');
  const tapFeedback = el('tap-feedback');
  const inputSelect = el('input-select');
  const refreshDevBtn = el('refresh-dev-btn');
  const recBackingSelect = el('rec-backing-select');
  const recBtn = el('rec-btn');
  const playMineBtn = el('play-mine-btn');
  const playMixBtn = el('play-mix-btn');
  const playLrBtn = el('play-lr-btn');
  const playCompareBtn = el('play-compare-btn');
  const waveWrap = el('wave-wrap');
  const waveCanvas = el('wave-canvas');
  const origBufferCache = new Map();
  let isLrPlaying = false;
  let waveRaf = 0;
  let waveTotalDur = 0;
  let cachedOrigBufForWave = null;
  let origVol = Number(localStorage.getItem('jizhou_orig_vol') || '50') / 100;
  let mineGain = Number(localStorage.getItem('jizhou_mine_gain') || '200') / 100;
  let mixOffsetMs = Number(localStorage.getItem('jizhou_mix_off_ms') || '0');
  let myGainNode = null;
  let myAudioSrc = null;

  const stopAllBtn = el('stop-all-btn');
  const origVolSlider = el('orig-vol-slider');
  const origVolVal = el('orig-vol-val');
  const mineGainSlider = el('mine-gain-slider');
  const mineGainVal = el('mine-gain-val');
  const mixOffSlider = el('mix-off-slider');
  const mixOffVal = el('mix-off-val');
  const mixOffMinus = el('mix-off-minus');
  const mixOffReset = el('mix-off-reset');
  const mixOffPlus = el('mix-off-plus');
  const recStatus = el('rec-status');
  const bendTargetText = el('bend-target-text');
  const tunerBtn = el('tuner-btn');
  const tunerBox = el('tuner-box');
  const tunerNote = el('tuner-note');
  const tunerHz = el('tuner-hz');
  const tunerCents = el('tuner-cents');
  const tunerNeedle = el('tuner-needle');
  const varPrompt = el('var-prompt');
  const noteInput = el('note-input');
  const saveNoteBtn = el('save-note-btn');
  const markDoneBtn = el('mark-done-btn');
  const noteSavedMsg = el('note-saved-msg');
  const notesBtn = el('notes-btn');
  const notesModal = el('notes-modal');
  const notesList = el('notes-list');
  const copyNotesBtn = el('copy-notes-btn');
  const closeNotesBtn = el('close-notes-btn');
  const zoomModal = el('zoom-modal');
  const zoomImg = el('zoom-img');

  function getCtx() {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function woodblock(freq = 900, vol = 0.65, dur = 0.06, when = null) {
    const ctx = getCtx();
    const t0 = when !== null ? when : ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g = ctx.createGain();
    const boosted = Math.min(0.95, vol);
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(freq * 1.0, t0);
    const g2 = ctx.createGain();
    g2.gain.value = 0.35;
    g.gain.setValueAtTime(boosted, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g);
    osc2.connect(g2);
    g2.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc2.start(t0);
    osc.stop(t0 + dur + 0.01);
    osc2.stop(t0 + dur + 0.01);
  }

  function effectiveBpm() {
    return Math.round((LICKS[idx]?.bpm || 165) * rate);
  }

  function updateMetroLabel() {
    const bpm = effectiveBpm();
    metroBtn.textContent = metroTimer ? `⏹ 停止独立节拍器 (${bpm} BPM)` : `⏱ 独立节拍器 (${bpm} BPM)`;
    if (speedDockBpm) speedDockBpm.textContent = `${bpm} BPM`;
  }

  function flashBeat(b) {
    metroLights.forEach((d, i) => {
      d.classList.toggle('on', i === b);
      d.classList.toggle('beat1', i === 0);
    });
    woodblock(b === 0 ? 1250 : 850, b === 0 ? 0.92 : 0.68, 0.065);
  }

  function stopSyncMetro() {
    if (syncMetroRaf) { clearInterval(syncMetroRaf); syncMetroRaf = 0; }
    lastSyncBeat = -1;
    if (!metroTimer) metroLights.forEach((d) => d.classList.remove('on', 'beat1'));
  }

  function startSyncMetro() {
    stopSyncMetro();
    if (!syncMetroChk.checked || !origAudio) return;
    const beatDur = 60 / (LICKS[idx]?.bpm || 165);
    const baseOffset = LICK_BEAT_OFFSET + (syncOffsetMs / 1000);
    const tick = () => {
      if (!origAudio || origAudio.paused || !syncMetroChk.checked) {
        stopSyncMetro();
        return;
      }
      const t = origAudio.currentTime;
      if (t >= baseOffset) {
        const beatIdx = Math.floor((t - baseOffset) / beatDur);
        if (beatIdx !== lastSyncBeat) {
          lastSyncBeat = beatIdx;
          flashBeat(beatIdx % 4);
        }
      } else if (lastSyncBeat !== -1) {
        lastSyncBeat = -1;
      }
    };
    tick();
    syncMetroRaf = setInterval(tick, 10);
  }

  function stopMetronome() {
    if (metroTimer) { clearInterval(metroTimer); metroTimer = null; }
    metroLights.forEach((d) => d.classList.remove('on', 'beat1'));
    updateMetroLabel();
  }

  function startMetronome() {
    stopSyncMetro();
    stopMetronome();
    const ms = 60000 / effectiveBpm();
    metroBeat = 0;
    const tick = () => {
      flashBeat(metroBeat % 4);
      metroBeat++;
    };
    tick();
    metroTimer = setInterval(tick, ms);
    updateMetroLabel();
  }

  function updateAudioButtons() {
    const origPlaying = Boolean(origAudio && !origAudio.paused);
    const minePlaying = Boolean(myAudioPlaying || (myAudio && !myAudio.paused));
    if (!isOrigCounting) {
      playOrigBtn.textContent = origPlaying ? '⏸ 暂停原曲' : '▶ 播放原曲乐句';
    }
    playMineBtn.textContent = (minePlaying && !isMixing && !isComparing && !isLrPlaying) ? '⏸ 暂停我的录音' : '▶ 听我的录音';
    playMixBtn.textContent = isMixing ? '⏹ 停止合奏' : '🎧 伴奏 + 我的';
    if (playLrBtn) playLrBtn.textContent = isLrPlaying ? '⏹ 停止双耳对比' : '👂 左原曲 / 右我的';
    playCompareBtn.textContent = isComparing ? '⏹ 停止对比' : '⇄ 原曲 → 我的';
    stopAllBtn.disabled = !(origPlaying || minePlaying || isMixing || isComparing || isLrPlaying || isOrigCounting);
  }

  function stopMyAudio() {
    myAudioPlaying = false;
    if (myBufSrc) {
      try { myBufSrc.onended = null; myBufSrc.stop(); } catch {}
      try { myBufSrc.disconnect(); } catch {}
      myBufSrc = null;
    }
    if (myGainNode) {
      try { myGainNode.disconnect(); } catch {}
      myGainNode = null;
    }
    if (myAudio) { myAudio.pause(); myAudio.currentTime = 0; }
  }

  let pitchSafeEl = null;
  let pitchSafeGain = null;
  let pitchSafePan = null;
  let pitchSafeUrl = '';

  function ensurePitchSafePlayer() {
    const ctx = getCtx();
    if (!pitchSafeEl) {
      pitchSafeEl = new Audio();
      pitchSafeEl.crossOrigin = 'anonymous';
      pitchSafeEl.preload = 'auto';
      pitchSafeEl.preservesPitch = true;
      pitchSafeEl.mozPreservesPitch = true;
      pitchSafeEl.webkitPreservesPitch = true;
      const srcNode = ctx.createMediaElementSource(pitchSafeEl);
      pitchSafeGain = ctx.createGain();
      pitchSafePan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      srcNode.connect(pitchSafeGain);
      if (pitchSafePan) {
        pitchSafeGain.connect(pitchSafePan);
        pitchSafePan.connect(ctx.destination);
      } else {
        pitchSafeGain.connect(ctx.destination);
      }
    }
    return { ctx, el: pitchSafeEl, gain: pitchSafeGain, pan: pitchSafePan };
  }

  function primePitchSafeTrack(url) {
    const { el, gain } = ensurePitchSafePlayer();
    if (pitchSafeUrl !== url) {
      pitchSafeUrl = url;
      el.src = url;
      el.load();
    }
    gain.gain.value = 0;
    const p = el.play();
    if (p && p.then) {
      p.then(() => { el.pause(); el.currentTime = 0; }).catch(() => {});
    }
  }

  async function startPitchSafeTrack({ url, playbackRate, gainVal, panVal = 0, loop = false, startOffsetSec = 0, onEnded = null }) {
    const { ctx, el, gain, pan } = ensurePitchSafePlayer();
    if (ctx.state === 'suspended') await ctx.resume();
    el.onended = null;
    el.pause();
    if (pitchSafeUrl !== url) {
      pitchSafeUrl = url;
      el.src = url;
      await new Promise((resolve) => {
        const done = () => { el.removeEventListener('canplay', done); el.removeEventListener('error', done); resolve(); };
        if (el.readyState >= 2) resolve();
        else { el.addEventListener('canplay', done); el.addEventListener('error', done); el.load(); }
      });
    }
    el.loop = Boolean(loop);
    el.preservesPitch = true;
    el.mozPreservesPitch = true;
    el.webkitPreservesPitch = true;
    el.playbackRate = playbackRate;
    gain.gain.value = gainVal;
    if (pan) pan.pan.value = panVal;
    recBackingGainNode = gain;
    try { el.currentTime = Math.max(0, startOffsetSec || 0); } catch {}
    el.onended = onEnded;
    await el.play();
    return el;
  }

  function stopRecAccomp() {
    recSessionId++;
    if (recCountTimer) { clearInterval(recCountTimer); recCountTimer = null; }
    if (pitchSafeEl) {
      pitchSafeEl.onended = null;
      try { pitchSafeEl.pause(); pitchSafeEl.currentTime = 0; } catch {}
    }
    if (recBackingSrc) {
      try { recBackingSrc.stop(); } catch {}
      try { recBackingSrc.disconnect(); } catch {}
      recBackingSrc = null;
    }
    if (recBackingGainNode && recBackingGainNode !== pitchSafeGain) {
      try { recBackingGainNode.disconnect(); } catch {}
    }
    recBackingGainNode = null;
  }

  function assetUrl(rel) {
    if (!rel) return '';
    if (/^(https?:|\/|\.\.\/)/.test(rel)) return rel;
    return ASSET_BASE + rel;
  }

  async function loadBackingBuffer(lickIdx) {
    if (backingBufferCache.has(lickIdx)) return backingBufferCache.get(lickIdx);
    const ctx = getCtx();
    const rel = LICKS[lickIdx]?.backingAudio || `audio/backing-${lickIdx}.mp3`;
    const res = await fetch(`${assetUrl(rel)}?v=9`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const arr = await res.arrayBuffer();
    const buf = await ctx.decodeAudioData(arr);
    backingBufferCache.set(lickIdx, buf);
    return buf;
  }

  function cancelOrigCountIn() {
    origCountSession++;
    isOrigCounting = false;
    origCountTimers.forEach((id) => clearTimeout(id));
    origCountTimers = [];
    if (!metroTimer) metroLights.forEach((d) => d.classList.remove('on', 'beat1'));
  }

  function stopAllAudio() {
    isComparing = false;
    isMixing = false;
    isLrPlaying = false;
    cancelOrigCountIn();
    if (waveRaf) { cancelAnimationFrame(waveRaf); waveRaf = 0; }
    stopSyncMetro();
    stopRecAccomp();
    if (origAudio) { origAudio.pause(); origAudio.currentTime = 0; }
    stopMyAudio();
    if (rhythmTimer) { clearInterval(rhythmTimer); rhythmTimer = null; playRhythmBtn.textContent = '🥁 连播全部行'; }
    updateAudioButtons();
    if (cachedOrigBufForWave && myAudioBuffer) drawDualWaveform(-1);
  }

  function drawFretboard(fb) {
    const f1 = fb.startFret;
    const f2 = fb.endFret;
    const cols = f2 - f1 + 1;
    const cellW = 54;
    const padL = 36;
    const padT = 26;
    const strGap = 24;
    const W = padL + cols * cellW + 20;
    const H = padT + 5 * strGap + 28;
    const parts = [`<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`];
    // Fret lines & numbers
    for (let c = 0; c <= cols; c++) {
      const x = padL + c * cellW;
      const fretNum = f1 + c;
      const sw = fretNum === 0 ? 4 : 1.5;
      parts.push(`<line x1="${x}" y1="${padT}" x2="${x}" y2="${padT + 5 * strGap}" stroke="#4a4e5a" stroke-width="${sw}"/>`);
      if (c < cols) {
        parts.push(`<text x="${x + cellW / 2}" y="16" text-anchor="middle" font-size="11" fill="#5b576b" font-weight="700">${f1 + c}品</text>`);
      }
    }
    // Strings 1..6
    const names = ['e', 'B', 'G', 'D', 'A', 'E'];
    for (let s = 1; s <= 6; s++) {
      const y = padT + (s - 1) * strGap;
      parts.push(`<text x="14" y="${y + 4}" text-anchor="middle" font-size="11" fill="#2f2a3e" font-weight="700">${names[s - 1]}</text>`);
      parts.push(`<line x1="${padL}" y1="${y}" x2="${padL + cols * cellW}" y2="${y}" stroke="#2f2a3e" stroke-width="${0.9 + s * 0.25}"/>`);
    }
    // Notes
    fb.notes.forEach((n) => {
      const x = padL + (n.f - f1) * cellW + cellW / 2;
      const y = padT + (n.s - 1) * strGap;
      const fill = n.root ? '#fb7185' : '#86efac';
      parts.push(`<circle cx="${x}" cy="${y}" r="10.5" fill="${fill}" stroke="#2f2a3e" stroke-width="1.8"/>`);
      parts.push(`<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="#2f2a3e">${n.deg}</text>`);
    });
    parts.push('</svg>');
    fretboardWrap.innerHTML = parts.join('');
  }

  function populateSelect() {
    lickSelect.innerHTML = '';
    LICKS.forEach((lk, i) => {
      const opt = document.createElement('option');
      opt.value = String(i);
      const mark = doneSet.has(i) ? '✓ ' : (notesMap[i] ? '★ ' : '');
      opt.textContent = `${mark}${i + 1}/${LICKS.length} · ${lk.bars}`;
      lickSelect.appendChild(opt);
    });
    lickSelect.value = String(idx);
    notesBtn.textContent = `📖 练琴笔记 (${Object.keys(notesMap).length})`;
    if (progressTag) progressTag.textContent = `已拿下 ${doneSet.size}/${LICKS.length}`;
  }

  function renderAutoTabSvg(tabData) {
    const cols = tabData?.columns || [];
    const colW = 42;
    const padL = 32;
    const padT = 22;
    const strGap = 20;
    const W = Math.max(560, padL + cols.length * colW + 24);
    const H = padT + 5 * strGap + 24;
    const names = ['e', 'B', 'G', 'D', 'A', 'E'];
    const parts = [`<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`];
    for (let s = 1; s <= 6; s++) {
      const y = padT + (s - 1) * strGap;
      parts.push(`<text x="12" y="${y + 4}" font-size="11" font-weight="700" fill="#2f2a3e">${names[s - 1]}</text>`);
      parts.push(`<line x1="${padL}" y1="${y}" x2="${W - 10}" y2="${y}" stroke="#64748b" stroke-width="${0.9 + s * 0.15}"/>`);
    }
    cols.forEach((c, ci) => {
      const x = padL + ci * colW + colW / 2;
      const y = padT + (c.string - 1) * strGap;
      const conf = Number(c.confidence ?? 0.8);
      const fill = c.verified ? '#86efac' : (conf >= 0.8 ? '#fff' : (conf >= 0.55 ? '#fef08a' : '#fecaca'));
      const dash = (!c.verified && conf < 0.55) ? 'stroke-dasharray="3 2"' : '';
      parts.push(`<rect x="${x - 11}" y="${y - 9}" width="22" height="18" rx="4" fill="${fill}" stroke="#2f2a3e" stroke-width="1.3" ${dash}/>`);
      parts.push(`<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="#181326">${c.fret}</text>`);
      if (ci % 4 === 0) {
        parts.push(`<text x="${x}" y="${H - 6}" text-anchor="middle" font-size="9.5" fill="#64748b">${c.beat.toFixed(1)}</text>`);
      }
    });
    parts.push('</svg>');
    tabSvgWrap.innerHTML = parts.join('');
  }

  function render() {
    if (idx < 0) idx = 0;
    if (LICKS.length && idx >= LICKS.length) idx = LICKS.length - 1;
    const lk = LICKS[idx];
    if (!lk) return;
    localStorage.setItem(IDX_KEY, String(idx));
    stopAllAudio();
    stopMetronome();
    populateSelect();

    lickTitle.textContent = `1. ${lk.title}（${lk.bars}）`;
    prevBtn.disabled = idx === 0;
    nextBtn.disabled = idx === LICKS.length - 1;
    updateMetroLabel();

    // Collapse steps 2-4 by default
    document.querySelectorAll('.panel.collapsible').forEach((p) => {
      p.classList.add('collapsed');
      const b = p.querySelector('.toggle-btn');
      if (b) b.textContent = '展开';
    });

    // Step 2 (supports both video TAB image and AI-transcribed auto-svg)
    selectedRhythmRows = new Set();
    lk.rhythm.bars.forEach((b, bi) => { if (!b.restOnly) selectedRhythmRows.add(bi); });
    const mode = lk.tabMode || (lk.tabImg ? 'image' : 'auto-svg');
    const tabImgStack = el('tab-img-stack');
    const theoryBlock = el('theory-block');
    if (mode === 'auto-svg' && lk.tabData) {
      const pct = Math.round((lk.tabData.confidence || 0) * 100);
      if (tabHeading) tabHeading.innerHTML = `① AI 自动扒谱 TAB（无原谱模式）<span class="tab-source-badge">置信度 ${pct}% · 绿=已核对 / 黄=待确认 / 红虚线=低置信</span>`;
      tabImg.hidden = true;
      if (tabImgStack) tabImgStack.hidden = true;
      tabSvgWrap.hidden = false;
      renderAutoTabSvg(lk.tabData);
    } else if (Array.isArray(lk.tabImgs) && lk.tabImgs.length > 0 && tabImgStack) {
      if (tabHeading) tabHeading.innerHTML = '① 高清原视频谱面（整段多页 · 点击任意一张放大）<span class="tab-source-badge verified">原视频谱面</span>';
      tabImg.hidden = true;
      tabSvgWrap.hidden = true;
      tabImgStack.hidden = false;
      tabImgStack.innerHTML = '';
      lk.tabImgs.forEach((item) => {
        const fig = document.createElement('figure');
        if (item.label) {
          const cap = document.createElement('figcaption');
          cap.textContent = item.label;
          fig.appendChild(cap);
        }
        const im = document.createElement('img');
        im.className = 'tab-img';
        im.alt = item.label || '高清原谱';
        im.src = `${assetUrl(item.src)}?v=4`;
        im.addEventListener('click', () => {
          zoomImg.src = im.src;
          zoomModal.hidden = false;
        });
        fig.appendChild(im);
        tabImgStack.appendChild(fig);
      });
    } else {
      if (tabHeading) tabHeading.innerHTML = '① 高清原视频谱面（点击放大）<span class="tab-source-badge verified">原视频谱面</span>';
      tabImg.hidden = false;
      if (tabImgStack) tabImgStack.hidden = true;
      tabSvgWrap.hidden = true;
      tabImg.src = `${assetUrl(lk.tabImg)}?v=4`;
    }
    rhythmSummary.textContent = lk.rhythm.summary;
    rhythmGrids.innerHTML = '';
    const labels = ['1','&','2','&','3','&','4','&','1','&','2','&','3','&','4','&'];
    const toggleAllRowsBtn = el('toggle-all-rows-btn');
    const updateRhythmBtnLabel = () => {
      const totalPlayable = lk.rhythm.bars.filter((b) => !b.restOnly).length;
      const selCount = selectedRhythmRows.size;
      if (toggleAllRowsBtn) {
        toggleAllRowsBtn.textContent = (selCount === totalPlayable && totalPlayable > 0) ? '☐ 全不选' : '☑ 全选';
      }
      if (rhythmTimer) return;
      playRhythmBtn.textContent = (selCount > 0 && selCount < totalPlayable)
        ? `🥁 连播已选 ${selCount} 行 (C)`
        : '🥁 连播全部行 (C)';
    };
    if (toggleAllRowsBtn) {
      toggleAllRowsBtn.onclick = () => {
        const playable = [];
        lk.rhythm.bars.forEach((b, bi) => { if (!b.restOnly) playable.push(bi); });
        const allSelected = playable.length > 0 && playable.every((bi) => selectedRhythmRows.has(bi));
        selectedRhythmRows = allSelected ? new Set() : new Set(playable);
        rhythmGrids.querySelectorAll('.row-sel-chk').forEach((chk) => {
          chk.checked = selectedRhythmRows.has(Number(chk.dataset.row));
        });
        updateRhythmBtnLabel();
      };
    }
    lk.rhythm.bars.forEach((row, rIdx) => {
      const wrap = document.createElement('div');
      if (row.restOnly) {
        wrap.innerHTML = `<div class="r-rest-note">⏸ ${row.label}（连播与跟敲仍会保留这 ${row.slots.length / 2} 拍留白，方便对拍）</div>`;
        rhythmGrids.appendChild(wrap);
        return;
      }
      const headHtml = `<div class="r-row-label" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
          <input type="checkbox" class="row-sel-chk" data-row="${rIdx}" ${selectedRhythmRows.has(rIdx) ? 'checked' : ''} style="width:14px;height:14px;cursor:pointer;" />
          <span>${row.label}</span>
        </label>
        <button class="btn tiny row-play-btn" data-row="${rIdx}" type="button">▶ 只听这行</button>
      </div>`;
      const cellsHtml = row.slots.map((cls, ci) => {
        const noteText = row.notes && row.notes[ci] ? row.notes[ci] : '';
        const noteHtml = noteText ? `<span class="r-note">${noteText}</span>` : '';
        return `<div class="r-cell ${cls}"><span class="r-beat">${labels[ci]}</span>${noteHtml}</div>`;
      }).join('');
      const colCls = row.slots.length <= 8 ? `r-cells cols-${row.slots.length}` : 'r-cells';
      wrap.innerHTML = `${headHtml}<div class="${colCls}">${cellsHtml}</div>`;
      wrap.querySelector('.row-sel-chk').addEventListener('change', (e) => {
        if (e.target.checked) selectedRhythmRows.add(rIdx);
        else selectedRhythmRows.delete(rIdx);
        updateRhythmBtnLabel();
      });
      wrap.querySelector('.row-play-btn').addEventListener('click', () => playRhythmRows([rIdx]));
      rhythmGrids.appendChild(wrap);
    });
    updateRhythmBtnLabel();

    if (theoryBlock) theoryBlock.hidden = Boolean(lk.hideTheory);
    if (!lk.hideTheory) {
      theoryPos.textContent = `把位：${lk.position}`;
      theoryText.textContent = lk.theory;
      drawFretboard(lk.fretboard);
    }

    techList.innerHTML = lk.techniques.map((t) => `<li>${t}</li>`).join('');

    // Step 3 (lick-specific rhythm hit trainer)
    stopTapTrainer();
    tapRowIdx = 0;
    renderTapRowTabs();
    renderTapTrack();
    tapFeedback.hidden = true;

    // Step 4
    if (myAudioUrl) { URL.revokeObjectURL(myAudioUrl); myAudioUrl = null; }
    myAudioBlob = null;
    myAudioBuffer = null;
    playMineBtn.disabled = true;
    playMixBtn.disabled = true;
    if (playLrBtn) playLrBtn.disabled = true;
    playCompareBtn.disabled = true;
    if (waveWrap) waveWrap.hidden = true;
    cachedOrigBufForWave = null;
    recStatus.textContent = '';
    updateAudioButtons();

    bendTargetText.textContent = lk.bendTarget
      ? `本句推弦校准目标：${lk.bendTarget.label}（标准音高 ${lk.bendTarget.hz} Hz）`
      : '本句以节奏/滑音/揉弦为主，也可开启音准表检查单音音准。';

    varPrompt.textContent = lk.variation;
    noteInput.value = notesMap[idx]?.text || '';
    noteSavedMsg.textContent = notesMap[idx] ? `上次保存：${notesMap[idx].savedAt}` : '';
    markDoneBtn.textContent = doneSet.has(idx) ? '✓ 已拿下（点此取消）' : '✓ 标记本句已拿下';
  }

  function playOriginal(onEnded) {
    stopAllAudio();
    if (onEnded) isComparing = true;
    const mySid = origCountSession;
    const ctx = getCtx();
    // Preload audio element during the 4-beat count-in so it starts cleanly on Beat 1
    origAudio = new Audio(`${assetUrl(LICKS[idx].audio)}?v=8`);
    origAudio.playbackRate = rate;
    origAudio.volume = origVol;
    origAudio.loop = looping && !onEnded;
    origAudio.addEventListener('loadedmetadata', () => {
      if (origSeek && isFinite(origAudio.duration)) {
        origSeek.max = origAudio.duration.toFixed(2);
        origTime.textContent = `${origAudio.currentTime.toFixed(1)}s / ${origAudio.duration.toFixed(1)}s`;
      }
    });
    origAudio.addEventListener('timeupdate', () => {
      if (origSeek && isFinite(origAudio.duration)) {
        origSeek.value = origAudio.currentTime.toFixed(2);
        origTime.textContent = `${origAudio.currentTime.toFixed(1)}s / ${origAudio.duration.toFixed(1)}s`;
      }
    });
    origAudio.addEventListener('ended', () => {
      stopSyncMetro();
      if (onEnded && isComparing) onEnded();
      else { isComparing = false; updateAudioButtons(); }
    });

    const startCount = () => {
      if (mySid !== origCountSession) return;
      isOrigCounting = true;
      stopMetronome();
      const beatSec = 60 / effectiveBpm();
      const baseT = ctx.currentTime + 0.06;
      playOrigBtn.textContent = '⏹ 预备 1/4';
      stopAllBtn.disabled = false;

      for (let b = 0; b < 4; b++) {
        const when = baseT + b * beatSec;
        woodblock(b === 0 ? 1250 : 850, b === 0 ? 0.92 : 0.68, 0.065, when);
        const delayMs = Math.max(0, (when - ctx.currentTime) * 1000);
        const tid = setTimeout(() => {
          if (mySid !== origCountSession) return;
          metroLights.forEach((d, i) => {
            d.classList.toggle('on', i === b);
            d.classList.toggle('beat1', i === 0);
          });
          playOrigBtn.textContent = `⏹ 预备 ${b + 1}/4`;
        }, delayMs);
        origCountTimers.push(tid);
      }

      const startAudioMs = Math.max(0, ((baseT + 4 * beatSec) - ctx.currentTime) * 1000);
      const startTid = setTimeout(() => {
        if (mySid !== origCountSession) return;
        isOrigCounting = false;
        metroLights.forEach((d) => d.classList.remove('on', 'beat1'));
        origAudio.play().then(() => {
          updateAudioButtons();
          if (syncMetroChk.checked) {
            stopMetronome();
            startSyncMetro();
          }
        }).catch(() => {
          isComparing = false; stopSyncMetro(); updateAudioButtons();
        });
      }, startAudioMs);
      origCountTimers.push(startTid);
    };

    if (ctx.state === 'suspended') {
      ctx.resume().then(startCount);
    } else {
      startCount();
    }
  }

  playOrigBtn.addEventListener('click', () => {
    if (isOrigCounting) { cancelOrigCountIn(); isComparing = false; updateAudioButtons(); return; }
    if (origAudio && !origAudio.paused) { origAudio.pause(); stopSyncMetro(); isComparing = false; updateAudioButtons(); }
    else if (origAudio && origAudio.paused && origAudio.currentTime > 0 && !origAudio.ended) {
      origAudio.play().then(() => {
        updateAudioButtons();
        if (syncMetroChk.checked) { stopMetronome(); startSyncMetro(); }
      });
    }
    else playOriginal();
  });

  restartOrigBtn.addEventListener('click', () => {
    playOriginal();
  });

  loopBtn.addEventListener('click', () => {
    looping = !looping;
    loopBtn.textContent = looping ? '🔁 单句循环：开' : '🔁 单句循环：关';
    if (origAudio) origAudio.loop = looping && !isComparing;
  });

  metroBtn.addEventListener('click', () => {
    if (metroTimer) stopMetronome();
    else startMetronome();
  });

  syncMetroChk.addEventListener('change', () => {
    if (syncMetroChk.checked) {
      if (origAudio && !origAudio.paused) { stopMetronome(); startSyncMetro(); }
    } else {
      stopSyncMetro();
    }
  });

  function updateOffsetUi() {
    offVal.textContent = `${syncOffsetMs >= 0 ? '+' : ''}${syncOffsetMs}ms`;
    localStorage.setItem('jizhou_sync_off_ms', String(syncOffsetMs));
    if (syncMetroChk.checked && origAudio && !origAudio.paused) startSyncMetro();
  }
  updateOffsetUi();
  offMinusBtn.addEventListener('click', () => { syncOffsetMs = Math.max(-200, syncOffsetMs - 20); updateOffsetUi(); });
  offPlusBtn.addEventListener('click', () => { syncOffsetMs = Math.min(200, syncOffsetMs + 20); updateOffsetUi(); });

  function syncSpeedButtons() {
    document.querySelectorAll('.speed-btn').forEach((b) => {
      b.classList.toggle('active', Math.abs(Number(b.dataset.rate) - rate) < 0.001);
    });
  }
  syncSpeedButtons();
  document.querySelectorAll('.speed-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const wasOrigPlaying = Boolean(origAudio && !origAudio.paused);
      const wasRhythmPlaying = Boolean(rhythmTimer && lastRhythmRows);
      const wasMetroPlaying = Boolean(metroTimer);
      const wasMixing = isMixing;

      rate = Number(btn.dataset.rate);
      localStorage.setItem('jizhou_rate', String(rate));
      syncSpeedButtons();
      updateMetroLabel();

      if (wasMixing) {
        stopAllAudio();
        playMixBtn.click();
      } else if (wasOrigPlaying) {
        playOriginal();
      } else if (wasRhythmPlaying) {
        playRhythmRows(lastRhythmRows);
      } else if (wasMetroPlaying) {
        startMetronome();
      }
      if (recBackingSrc) recBackingSrc.playbackRate.value = rate;
      if (pitchSafeEl && !pitchSafeEl.paused) pitchSafeEl.playbackRate = rate;
    });
  });

  if (speedDock && speedDockToggle) {
    const applyDockState = (collapsed) => {
      speedDock.classList.toggle('collapsed', collapsed);
      speedDockToggle.textContent = collapsed ? '速度' : '收起';
    };
    applyDockState(localStorage.getItem('jizhou_speed_dock_collapsed') === '1');
    speedDockToggle.addEventListener('click', () => {
      const next = !speedDock.classList.contains('collapsed');
      applyDockState(next);
      localStorage.setItem('jizhou_speed_dock_collapsed', next ? '1' : '0');
    });
  }

  if (origSeek) {
    origSeek.addEventListener('input', () => {
      if (origAudio && isFinite(origAudio.duration)) {
        origAudio.currentTime = Number(origSeek.value);
        origTime.textContent = `${origAudio.currentTime.toFixed(1)}s / ${origAudio.duration.toFixed(1)}s`;
      }
    });
  }

  document.querySelectorAll('.panel.collapsible .toggle-head').forEach((head) => {
    head.addEventListener('click', () => {
      const p = head.closest('.panel.collapsible');
      const c = p.classList.toggle('collapsed');
      const b = p.querySelector('.toggle-btn');
      if (b) b.textContent = c ? '展开' : '收起';
    });
  });

  tabImg.addEventListener('click', () => { zoomImg.src = tabImg.src; zoomModal.hidden = false; });
  zoomModal.addEventListener('click', () => { zoomModal.hidden = true; });

  // Pure rhythm woodblock playback with rock-solid Web Audio lookahead scheduler (zero startup burst/jitter)
  let rhythmUiTimers = [];
  let rhythmSessionId = 0;

  function stopRhythmPlay() {
    rhythmSessionId++;
    if (rhythmTimer) {
      clearInterval(rhythmTimer);
      rhythmTimer = null;
    }
    rhythmUiTimers.forEach((id) => clearTimeout(id));
    rhythmUiTimers = [];
    const bars = LICKS[idx]?.rhythm?.bars || [];
    const totalPlayable = bars.filter((b) => !b.restOnly).length;
    const selCount = selectedRhythmRows.size;
    playRhythmBtn.textContent = (selCount > 0 && selCount < totalPlayable)
      ? `🥁 连播已选 ${selCount} 行 (C)`
      : '🥁 连播全部行 (C)';
    rhythmGrids.querySelectorAll('.r-cell').forEach((c) => c.classList.remove('active'));
  }

  function playRhythmRows(rowIndices) {
    stopRhythmPlay();
    lastRhythmRows = rowIndices;
    const mySid = rhythmSessionId;
    const bars = LICKS[idx].rhythm.bars;
    const allGridEls = [...rhythmGrids.querySelectorAll('.r-cells')];
    const sequence = [];
    rowIndices.forEach((ri) => {
      const rowEl = allGridEls[ri];
      if (!rowEl) return;
      const cells = [...rowEl.querySelectorAll('.r-cell')];
      if (!cells.length) return;
      bars[ri].slots.forEach((kind, ci) => sequence.push({ kind, cell: cells[ci], ci }));
    });
    if (!sequence.length) return;

    const ctx = getCtx();
    const stepSec = (60 / effectiveBpm()) / 2;
    const scheduleAhead = 0.14;
    let nextTime = ctx.currentTime + 0.08;
    let step = 0;
    const countSteps = 8; // 4-beat count-in before EVERY loop pass
    const cycleLen = countSteps + sequence.length;
    playRhythmBtn.textContent = '⏹ 预备 1/4';

    const scheduleStep = (sIdx, when) => {
      const delayMs = Math.max(0, (when - ctx.currentTime) * 1000);
      const pos = sIdx % cycleLen;
      if (pos < countSteps) {
        if (pos % 2 === 0) {
          const countNum = Math.floor(pos / 2) + 1;
          woodblock(countNum === 1 ? 1250 : 850, countNum === 1 ? 0.92 : 0.68, 0.065, when);
          const tid = setTimeout(() => {
            if (mySid !== rhythmSessionId) return;
            rhythmGrids.querySelectorAll('.r-cell').forEach((c) => c.classList.remove('active'));
            playRhythmBtn.textContent = `⏹ 预备 ${countNum}/4`;
          }, delayMs);
          rhythmUiTimers.push(tid);
        }
        return;
      }
      const item = sequence[pos - countSteps];
      if (item.kind === 'down') woodblock(1100, 0.88, 0.065, when);
      else if (item.kind === 'sync') woodblock(1500, 0.92, 0.065, when);
      else if (item.ci % 2 === 0) woodblock(520, 0.48, 0.05, when);

      const tid = setTimeout(() => {
        if (mySid !== rhythmSessionId) return;
        if (pos === countSteps) playRhythmBtn.textContent = '⏹ 停止节奏示范';
        rhythmGrids.querySelectorAll('.r-cell').forEach((c) => c.classList.remove('active'));
        item.cell.classList.add('active');
      }, delayMs);
      rhythmUiTimers.push(tid);
    };

    const tick = () => {
      if (mySid !== rhythmSessionId) return;
      while (nextTime < ctx.currentTime + scheduleAhead) {
        scheduleStep(step, nextTime);
        nextTime += stepSec;
        step++;
      }
      // Keep UI timer list bounded
      if (rhythmUiTimers.length > 64) rhythmUiTimers = rhythmUiTimers.slice(-32);
    };

    const startScheduler = () => {
      if (mySid !== rhythmSessionId) return;
      nextTime = ctx.currentTime + 0.06;
      tick();
      rhythmTimer = setInterval(tick, 25);
    };
    if (ctx.state === 'suspended') {
      ctx.resume().then(startScheduler);
    } else {
      startScheduler();
    }
  }

  playRhythmBtn.addEventListener('click', () => {
    if (rhythmTimer) {
      stopRhythmPlay();
      return;
    }
    const bars = LICKS[idx].rhythm.bars;
    const picked = [...selectedRhythmRows].filter((ri) => bars[ri] && !bars[ri].restOnly).sort((a, b) => a - b);
    const targetRows = picked.length ? picked : bars.map((_, i) => i).filter((i) => !bars[i].restOnly);
    playRhythmRows(targetRows);
  });

  // Step 3: Lick-specific rhythm hit trainer (supports single row or all rows combined: tapRowIdx === -1)
  const SLOT_LABELS = ['1','&','2','&','3','&','4','&','1','&','2','&','3','&','4','&'];

  function getTapRows() {
    const bars = LICKS[idx].rhythm.bars;
    if (tapRowIdx === -1) return bars;
    return [bars[tapRowIdx] || bars[0]];
  }

  function renderTapRowTabs() {
    tapRowTabs.innerHTML = '';
    const bars = LICKS[idx].rhythm.bars;
    bars.forEach((b, ri) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn tiny ${ri === tapRowIdx ? 'primary' : ''}`;
      btn.textContent = b.label.split('（')[0];
      btn.addEventListener('click', () => {
        stopTapTrainer();
        tapRowIdx = ri;
        renderTapRowTabs();
        renderTapTrack();
        tapFeedback.hidden = true;
      });
      tapRowTabs.appendChild(btn);
    });
    if (bars.length > 1) {
      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = `btn tiny ${tapRowIdx === -1 ? 'primary' : ''}`;
      allBtn.textContent = '全部连敲';
      allBtn.addEventListener('click', () => {
        stopTapTrainer();
        tapRowIdx = -1;
        renderTapRowTabs();
        renderTapTrack();
        tapFeedback.hidden = true;
      });
      tapRowTabs.appendChild(allBtn);
    }
  }

  function renderTapTrack() {
    const rows = getTapRows();
    tapTrack.style.display = 'flex';
    tapTrack.style.flexDirection = 'column';
    tapTrack.style.gap = '6px';
    tapTrack.innerHTML = rows.map((row) => {
      const cells = row.slots.map((cls, ci) => {
        const noteText = row.notes && row.notes[ci] ? row.notes[ci] : '';
        const noteHtml = noteText ? `<span class="r-note">${noteText}</span>` : '';
        return `<div class="r-cell ${cls}"><span class="r-beat">${SLOT_LABELS[ci]}</span>${noteHtml}</div>`;
      }).join('');
      const head = rows.length > 1 ? `<div class="r-row-label" style="margin-bottom:2px;">${row.label.split('（')[0]}</div>` : '';
      const colCls = row.slots.length <= 8 ? `r-cells cols-${row.slots.length}` : 'r-cells';
      return `<div>${head}<div class="${colCls}">${cells}</div></div>`;
    }).join('');
  }

  function stopTapTrainer() {
    tapRunning = false;
    if (tapTimer) { clearInterval(tapTimer); tapTimer = null; }
    if (tapEndTimer) { clearTimeout(tapEndTimer); tapEndTimer = null; }
    tapHitBtn.disabled = true;
    tapStartBtn.textContent = '🥁 4拍预备后开始跟敲';
    tapTrack.querySelectorAll('.r-cell').forEach((c) => c.classList.remove('active'));
  }

  function finishTapTrainer() {
    stopTapTrainer();
    const lines = tapTargets.map((t, i) => {
      const prefix = t.rowLabel ? `${t.rowLabel} · ` : '';
      const name = `${prefix}${SLOT_LABELS[t.ci]}${t.note ? `（音 ${t.note}）` : ''}`;
      const diff = tapResults[i];
      if (diff === null) return `<li>${name}：<strong>❌ 漏敲</strong></li>`;
      const tag = Math.abs(diff) <= 45 ? '✅ 很稳' : (diff < 0 ? `⚡ 早了 ${Math.abs(diff)}ms` : `🐢 晚了 +${diff}ms`);
      return `<li>${name}：<strong>${tag}</strong></li>`;
    });
    const extraLine = tapExtras > 0 ? `<p style="margin:6px 0 0;"><strong>提醒：</strong>在空拍/延音上多敲了 ${tapExtras} 下，记得忍住！</p>` : '';
    const hitCount = tapResults.filter((x) => x !== null).length;
    tapFeedback.hidden = false;
    tapFeedback.innerHTML = `<strong>本轮命中 ${hitCount}/${tapTargets.length} 下：</strong><ul style="margin:6px 0 0;padding-left:18px;">${lines.join('')}</ul>${extraLine}`;
  }

  function registerTap() {
    if (!tapRunning) return;
    const now = performance.now() - tapStartMs;
    woodblock(1350, 0.85, 0.05);
    let bestI = -1, bestAbs = 180;
    tapTargets.forEach((t, i) => {
      if (tapResults[i] !== null) return;
      const d = Math.abs(now - t.ms);
      if (d < bestAbs) { bestAbs = d; bestI = i; }
    });
    if (bestI >= 0) {
      const diff = Math.round(now - tapTargets[bestI].ms);
      tapResults[bestI] = diff;
      tapFeedback.hidden = false;
      tapFeedback.textContent = Math.abs(diff) <= 45 ? `✅ 命中！误差 ${diff >= 0 ? '+' : ''}${diff}ms` : `命中（${diff < 0 ? '早了' : '晚了'} ${Math.abs(diff)}ms）`;
    } else {
      tapExtras++;
      tapFeedback.hidden = false;
      tapFeedback.textContent = '⚠ 这里是空拍/延音，不用拨弦！';
    }
  }

  tapStartBtn.addEventListener('click', () => {
    if (tapRunning || tapTimer) { stopTapTrainer(); return; }
    stopAllAudio();
    stopMetronome();
    const rows = getTapRows();
    const beatMs = 60000 / effectiveBpm();
    const stepMs = beatMs / 2;
    const cells = [...tapTrack.querySelectorAll('.r-cell')];

    tapTargets = [];
    let globalStep = 0;
    rows.forEach((row) => {
      const shortLabel = rows.length > 1 ? row.label.split('（')[0].trim() : '';
      row.slots.forEach((kind, ci) => {
        if (kind === 'down' || kind === 'sync') {
          tapTargets.push({ ci, ms: globalStep * stepMs, note: row.notes?.[ci] || '', rowLabel: shortLabel });
        }
        globalStep++;
      });
    });
    const totalSteps = globalStep;
    tapResults = tapTargets.map(() => null);
    tapExtras = 0;

    tapStartBtn.textContent = '⏹ 停止跟敲';
    tapHitBtn.disabled = false;
    tapRunning = false;
    tapFeedback.hidden = false;

    let step = -8; // 4-beat count-in = 8 eighth-note steps
    const run = () => {
      if (step < 0) {
        if (step % 2 === 0) {
          const countNum = Math.floor((step + 8) / 2) + 1;
          woodblock(countNum === 1 ? 1250 : 850, countNum === 1 ? 0.92 : 0.68, 0.065);
          tapFeedback.textContent = `预备拍：${countNum} / 4（准备只在绿/橙格按空格）`;
        }
      } else if (step < totalSteps) {
        if (step === 0) {
          tapStartMs = performance.now();
          tapRunning = true;
          tapFeedback.textContent = rows.length > 1 ? '开始连敲！跨行无缝衔接，只在绿/橙格按空格！' : '开始！只在绿/橙格按空格键！';
        }
        if (step % 2 === 0) woodblock(520, 0.48, 0.05);
        cells.forEach((c, ci) => c.classList.toggle('active', ci === step));
      } else {
        clearInterval(tapTimer);
        tapTimer = null;
        tapEndTimer = setTimeout(finishTapTrainer, 220);
        return;
      }
      step++;
    };
    run();
    tapTimer = setInterval(run, stepMs);
  });

  tapHitBtn.addEventListener('click', registerTap);
  addEventListener('keydown', (e) => {
    if (e.code === 'Space' && tapRunning && document.activeElement.tagName !== 'TEXTAREA') {
      e.preventDefault();
      registerTap();
    }
  });

  // Step 4: Audio device selector (for Quad Cortex USB) with localStorage persistence
  async function refreshDevices(requestPerm = true) {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      if (requestPerm) {
        const s = await navigator.mediaDevices.getUserMedia({ audio: true });
        s.getTracks().forEach((t) => t.stop());
      }
      const devs = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput');
      if (!devs.length) return;
      const savedId = localStorage.getItem('jizhou_input_dev') || '';
      const prev = inputSelect.value || savedId;
      inputSelect.innerHTML = '<option value="">系统默认输入设备</option>';
      devs.forEach((d) => {
        const o = document.createElement('option');
        o.value = d.deviceId;
        o.textContent = d.label || `音频输入 ${d.deviceId.slice(0, 6)}`;
        inputSelect.appendChild(o);
      });
      if (prev && devs.some((d) => d.deviceId === prev)) inputSelect.value = prev;
    } catch {
      if (requestPerm) recStatus.textContent = '请先允许浏览器访问麦克风/声卡权限以列出 Quad Cortex。';
    }
  }
  inputSelect.addEventListener('change', () => {
    localStorage.setItem('jizhou_input_dev', inputSelect.value);
  });
  refreshDevBtn.addEventListener('click', () => refreshDevices(true));
  refreshDevices(false);

  function audioConstraints() {
    const id = inputSelect.value;
    return {
      audio: {
        ...(id ? { deviceId: { exact: id } } : {}),
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false
      }
    };
  }

  recBtn.addEventListener('click', async () => {
    if (recCountTimer) {
      stopRecAccomp();
      recBtn.textContent = '🎙 开始录音';
      recBtn.classList.remove('recording');
      recStatus.textContent = '已取消倒计时。';
      return;
    }
    if (isRecording && mediaRecorder) {
      stopRecAccomp();
      stopMetronome();
      mediaRecorder.stop();
      return;
    }
    stopAllAudio();
    stopMetronome();
    // Unlock AudioContext & pitch-preserving backing element immediately inside user gesture
    const ctx = getCtx();
    const mode = recBackingSelect.value;
    const sessionId = ++recSessionId;
    const lickIdx = idx;
    const backingRel = LICKS[lickIdx]?.backingAudio || `audio/backing-${lickIdx}.mp3`;
    const backingUrl = `${assetUrl(backingRel)}?v=9`;
    if (mode === 'backing') primePitchSafeTrack(backingUrl);

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia(audioConstraints());
    } catch {
      recStatus.textContent = '无法打开选定的音频输入设备，请检查权限或刷新设备列表。';
      return;
    }
    if (sessionId !== recSessionId) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }

    const beatMs = 60000 / effectiveBpm();
    let count = 0;
    recBtn.textContent = '⏹ 取消倒计时';
    recBtn.classList.add('recording');

    const startBackingPlayback = async () => {
      if (mode !== 'backing') return;
      if (sessionId !== recSessionId) return;
      try {
        await startPitchSafeTrack({
          url: backingUrl,
          playbackRate: rate,
          gainVal: origVol,
          panVal: 0,
          loop: looping
        });
      } catch (err) {
        recStatus.textContent = `⚠ 去吉他伴奏播放失败：${err.message || err}`;
      }
    };

    const beginRecording = () => {
      recChunks = [];
      mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) recChunks.push(e.data); };
      mediaRecorder.onstop = () => {
        stopRecAccomp();
        stopMetronome();
        stream.getTracks().forEach((t) => t.stop());
        isRecording = false;
        recBtn.textContent = '🎙 重新录音';
        recBtn.classList.remove('recording');
        if (myAudioUrl) URL.revokeObjectURL(myAudioUrl);
        myAudioBlob = new Blob(recChunks, { type: mediaRecorder.mimeType || 'audio/webm' });
        myAudioBuffer = null;
        myAudioUrl = URL.createObjectURL(myAudioBlob);
        // Pre-decode recorded blob so A/B compare plays cleanly via Web Audio without autoplay block
        myAudioBlob.arrayBuffer().then((arr) => getCtx().decodeAudioData(arr)).then((buf) => {
          myAudioBuffer = buf;
          refreshDualWaveform();
        }).catch(() => {});
        playMineBtn.disabled = false;
        playMixBtn.disabled = false;
        if (playLrBtn) playLrBtn.disabled = false;
        playCompareBtn.disabled = false;
        recStatus.textContent = '吉他录音已保存！推荐点“👂 左原曲 / 右我的”双耳对比，或看下方双轨波形对齐。';
        updateAudioButtons();
      };
      if (mode === 'metro') {
        startMetronome();
      } else if (mode === 'backing') {
        startBackingPlayback();
      }
      mediaRecorder.start();
      isRecording = true;
      recBtn.textContent = '⏹ 停止录音';
      const label = mode === 'backing' ? `原声去吉他伴奏 ${Math.round(origVol * 100)}%` : mode === 'metro' ? `纯节拍器 ${effectiveBpm()} BPM` : '无伴奏';
      recStatus.textContent = `● 正在直录（${label}，已关闭降噪/自动增益）...`;
    };

    const tickCount = () => {
      count++;
      if (count <= 4) {
        flashBeat(count - 1);
        recStatus.textContent = `预备倒计时：${count} / 4（${effectiveBpm()} BPM，准备起弹！）`;
      } else {
        clearInterval(recCountTimer);
        recCountTimer = null;
        beginRecording();
      }
    };
    tickCount();
    recCountTimer = setInterval(tickCount, beatMs);
  });

  async function playMineWithGain(onEnded) {
    if (!myAudioUrl && !myAudioBuffer) return;
    stopMyAudio();
    const ctx = getCtx();
    if (ctx.state === 'suspended') await ctx.resume();
    try {
      let buf = myAudioBuffer;
      if (!buf && myAudioBlob) {
        const arr = await myAudioBlob.arrayBuffer();
        buf = await ctx.decodeAudioData(arr);
        myAudioBuffer = buf;
      }
      if (buf) {
        const src = ctx.createBufferSource();
        const g = ctx.createGain();
        src.buffer = buf;
        g.gain.value = mineGain;
        src.connect(g);
        g.connect(ctx.destination);
        myBufSrc = src;
        myGainNode = g;
        myAudioPlaying = true;
        updateAudioButtons();
        src.onended = () => {
          if (myBufSrc === src) {
            myBufSrc = null;
            myAudioPlaying = false;
            if (onEnded) onEnded();
            updateAudioButtons();
          }
        };
        src.start(0);
        return;
      }
    } catch {}
    // Fallback to HTMLAudioElement
    myAudio = new Audio(myAudioUrl);
    myAudio.volume = Math.min(1, mineGain);
    myAudio.addEventListener('ended', () => {
      myAudioPlaying = false;
      if (onEnded) onEnded();
      updateAudioButtons();
    });
    myAudio.play().then(() => { myAudioPlaying = true; updateAudioButtons(); }).catch((err) => {
      myAudioPlaying = false;
      recStatus.textContent = `⚠ 播放录音失败：${err.message || err}`;
      if (onEnded) onEnded();
      updateAudioButtons();
    });
  }

  origVolSlider.value = String(Math.round(origVol * 100));
  origVolVal.textContent = `${Math.round(origVol * 100)}%`;
  mineGainSlider.value = String(Math.round(mineGain * 100));
  mineGainVal.textContent = `${Math.round(mineGain * 100)}%`;
  mixOffSlider.value = String(mixOffsetMs);
  mixOffVal.textContent = `${mixOffsetMs > 0 ? '+' : ''}${mixOffsetMs}ms`;

  origVolSlider.addEventListener('input', () => {
    origVol = Number(origVolSlider.value) / 100;
    origVolVal.textContent = `${origVolSlider.value}%`;
    localStorage.setItem('jizhou_orig_vol', origVolSlider.value);
    if (origAudio) origAudio.volume = origVol;
    if (recBackingGainNode) recBackingGainNode.gain.value = origVol;
  });

  mineGainSlider.addEventListener('input', () => {
    mineGain = Number(mineGainSlider.value) / 100;
    mineGainVal.textContent = `${mineGainSlider.value}%`;
    localStorage.setItem('jizhou_mine_gain', mineGainSlider.value);
    if (myGainNode) myGainNode.gain.value = mineGain;
  });

  function setMixOffset(val) {
    mixOffsetMs = Math.max(-300, Math.min(300, val));
    mixOffSlider.value = String(mixOffsetMs);
    mixOffVal.textContent = `${mixOffsetMs > 0 ? '+' : ''}${mixOffsetMs}ms`;
    localStorage.setItem('jizhou_mix_off_ms', String(mixOffsetMs));
    if (cachedOrigBufForWave && myAudioBuffer) drawDualWaveform(-1);
  }
  mixOffSlider.addEventListener('input', () => setMixOffset(Number(mixOffSlider.value)));
  if (mixOffMinus) mixOffMinus.addEventListener('click', () => setMixOffset(mixOffsetMs - 10));
  if (mixOffPlus) mixOffPlus.addEventListener('click', () => setMixOffset(mixOffsetMs + 10));
  if (mixOffReset) mixOffReset.addEventListener('click', () => setMixOffset(0));

  playMineBtn.addEventListener('click', () => {
    if (!myAudioUrl) return;
    if (myAudioPlaying) { stopMyAudio(); isComparing = false; updateAudioButtons(); return; }
    stopAllAudio();
    playMineWithGain();
  });

  playMixBtn.addEventListener('click', async () => {
    if (!myAudioUrl && !myAudioBuffer) return;
    if (isMixing) { stopAllAudio(); return; }
    stopAllAudio();
    const ctx = getCtx();
    if (ctx.state === 'suspended') await ctx.resume();
    isMixing = true;
    updateAudioButtons();
    try {
      const mineBuf = myAudioBuffer
        ? myAudioBuffer
        : await myAudioBlob.arrayBuffer().then((arr) => ctx.decodeAudioData(arr)).then((b) => { myAudioBuffer = b; return b; });
      if (!isMixing) return;
      const backingRel = LICKS[idx]?.backingAudio || `audio/backing-${idx}.mp3`;
      const backingUrl = `${assetUrl(backingRel)}?v=9`;

      const mSrc = ctx.createBufferSource();
      const mGain = ctx.createGain();
      mSrc.buffer = mineBuf;
      mGain.gain.value = mineGain;
      mSrc.connect(mGain);
      mGain.connect(ctx.destination);
      myBufSrc = mSrc;
      myGainNode = mGain;
      myAudioPlaying = true;

      let endedCount = 0;
      const checkDone = () => {
        endedCount++;
        if (endedCount >= 2 && isMixing) {
          stopAllAudio();
        }
      };
      mSrc.onended = () => { if (myBufSrc === mSrc) { myBufSrc = null; myAudioPlaying = false; } checkDone(); };

      await startPitchSafeTrack({
        url: backingUrl,
        playbackRate: rate,
        gainVal: origVol,
        panVal: 0,
        loop: false,
        startOffsetSec: 0,
        onEnded: checkDone
      });
      if (!isMixing) { stopAllAudio(); return; }
      const startAt = ctx.currentTime;
      if (mixOffsetMs < 0) {
        const skipSec = Math.min(Math.max(0, mineBuf.duration - 0.05), -mixOffsetMs / 1000);
        mSrc.start(startAt, skipSec);
      } else {
        mSrc.start(startAt + mixOffsetMs / 1000);
      }
      recStatus.textContent = `● 正在合奏回放：去吉他伴奏 ${Math.round(origVol * 100)}% + 我的录音 ${Math.round(mineGain * 100)}% · 对齐 ${mixOffsetMs > 0 ? '+' : ''}${mixOffsetMs}ms`;
      updateAudioButtons();
    } catch (err) {
      isMixing = false;
      recStatus.textContent = `⚠ 合奏回放失败：${err.message || err}`;
      updateAudioButtons();
    }
  });

  playCompareBtn.addEventListener('click', () => {
    if (!myAudioUrl) return;
    if (isComparing) { stopAllAudio(); return; }
    // Unlock AudioContext synchronously inside user gesture
    getCtx();
    playOriginal(() => {
      if (!isComparing) return;
      playMineWithGain(() => { isComparing = false; updateAudioButtons(); });
    });
  });

  stopAllBtn.addEventListener('click', stopAllAudio);

  // Dual-Track Aligned Waveform (Scheme A) & Stereo L/R Split Compare (Scheme B)
  async function loadOrigBuffer(lickIdx) {
    if (origBufferCache.has(lickIdx)) return origBufferCache.get(lickIdx);
    const ctx = getCtx();
    const res = await fetch(`${assetUrl(LICKS[lickIdx].audio)}?v=8`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const arr = await res.arrayBuffer();
    const buf = await ctx.decodeAudioData(arr);
    origBufferCache.set(lickIdx, buf);
    return buf;
  }

  function toMonoArray(audioBuf) {
    const len = audioBuf.length;
    const out = new Float32Array(len);
    const chs = audioBuf.numberOfChannels;
    for (let c = 0; c < chs; c++) {
      const d = audioBuf.getChannelData(c);
      for (let i = 0; i < len; i++) out[i] += d[i];
    }
    if (chs > 1) for (let i = 0; i < len; i++) out[i] /= chs;
    return out;
  }

  function drawLane(ctx2d, sig, sr, timeScale, offsetSec, totalDur, W, yCenter, halfH, color) {
    ctx2d.fillStyle = color;
    for (let x = 0; x < W; x++) {
      const t0 = (x / W) * totalDur;
      const t1 = ((x + 1) / W) * totalDur;
      const s0 = Math.floor(((t0 - offsetSec) * timeScale) * sr);
      const s1 = Math.floor(((t1 - offsetSec) * timeScale) * sr);
      if (s1 <= 0 || s0 >= sig.length) continue;
      const a = Math.max(0, s0);
      const b = Math.min(sig.length, Math.max(a + 1, s1));
      const stride = Math.max(1, Math.floor((b - a) / 60));
      let peak = 0;
      for (let i = a; i < b; i += stride) {
        const av = Math.abs(sig[i]);
        if (av > peak) peak = av;
      }
      const h = Math.max(1, Math.min(halfH, peak * halfH * 1.15));
      ctx2d.fillRect(x, yCenter - h, 1, h * 2);
    }
  }

  function drawDualWaveform(playheadSec = -1) {
    if (!waveCanvas || !cachedOrigBufForWave || !myAudioBuffer) return;
    const W = waveCanvas.width;
    const H = waveCanvas.height;
    const c = waveCanvas.getContext('2d');
    c.clearRect(0, 0, W, H);

    const origDurPlay = cachedOrigBufForWave.duration / rate;
    const mineDurPlay = myAudioBuffer.duration;
    waveTotalDur = Math.max(origDurPlay, mineDurPlay, 1);

    const barDurPlay = (4 * 60) / (LICKS[idx]?.bpm || 165) / rate;
    const leadPlay = LICK_BEAT_OFFSET / rate;
    c.strokeStyle = 'rgba(47, 42, 62, 0.14)';
    c.lineWidth = 1;
    c.fillStyle = 'rgba(47, 42, 62, 0.45)';
    c.font = 'bold 10px sans-serif';
    let barNum = 1;
    for (let t = leadPlay; t < waveTotalDur; t += barDurPlay) {
      const x = Math.round((t / waveTotalDur) * W) + 0.5;
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke();
      c.fillText(`B${barNum++}`, x + 3, 11);
    }

    c.strokeStyle = 'rgba(47, 42, 62, 0.25)';
    c.beginPath(); c.moveTo(0, H / 2); c.lineTo(W, H / 2); c.stroke();

    const oMono = toMonoArray(cachedOrigBufForWave);
    const mMono = toMonoArray(myAudioBuffer);
    let mPeak = 0.01;
    for (let i = 0; i < mMono.length; i += 8) {
      const av = Math.abs(mMono[i]);
      if (av > mPeak) mPeak = av;
    }
    const mNorm = mPeak < 0.5 ? (0.85 / mPeak) : 1;
    const mVis = mNorm === 1 ? mMono : mMono.map((v) => v * mNorm);

    drawLane(c, oMono, cachedOrigBufForWave.sampleRate, rate, 0, waveTotalDur, W, H * 0.27, H * 0.20, 'rgba(99, 102, 241, 0.78)');
    drawLane(c, mVis, myAudioBuffer.sampleRate, 1.0, mixOffsetMs / 1000, waveTotalDur, W, H * 0.75, H * 0.21, 'rgba(16, 185, 129, 0.85)');

    if (playheadSec >= 0 && playheadSec <= waveTotalDur) {
      const px = (playheadSec / waveTotalDur) * W;
      c.strokeStyle = '#e11d48';
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(px, 0); c.lineTo(px, H); c.stroke();
    }
  }

  async function refreshDualWaveform() {
    if (!waveWrap || !myAudioBuffer) return;
    try {
      cachedOrigBufForWave = await loadOrigBuffer(idx);
      waveWrap.hidden = false;
      drawDualWaveform(-1);
    } catch {}
  }

  function startWavePlayheadLoop(ctx, startCtxTime, offsetSec) {
    if (waveRaf) cancelAnimationFrame(waveRaf);
    const tick = () => {
      if (!isLrPlaying && !isMixing) { waveRaf = 0; return; }
      const t = offsetSec + Math.max(0, ctx.currentTime - startCtxTime);
      drawDualWaveform(t);
      if (t <= waveTotalDur) waveRaf = requestAnimationFrame(tick);
    };
    waveRaf = requestAnimationFrame(tick);
  }

  async function startLrCompare(offsetSec = 0) {
    if (!myAudioUrl && !myAudioBuffer) return;
    stopAllAudio();
    const ctx = getCtx();
    if (ctx.state === 'suspended') await ctx.resume();
    isLrPlaying = true;
    updateAudioButtons();
    try {
      const [origBuf, mineBuf] = await Promise.all([
        loadOrigBuffer(idx),
        myAudioBuffer
          ? Promise.resolve(myAudioBuffer)
          : myAudioBlob.arrayBuffer().then((arr) => ctx.decodeAudioData(arr)).then((b) => { myAudioBuffer = b; return b; })
      ]);
      if (!isLrPlaying) return;
      cachedOrigBufForWave = origBuf;
      if (waveWrap) waveWrap.hidden = false;

      const origUrl = `${assetUrl(LICKS[idx].audio)}?v=8`;
      const oStartInBuf = Math.min(origBuf.duration - 0.02, Math.max(0, offsetSec * rate));

      const mSrc = ctx.createBufferSource();
      const mGain = ctx.createGain();
      const mPan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      mSrc.buffer = mineBuf;
      mGain.gain.value = mineGain;
      mSrc.connect(mGain);
      if (mPan) { mPan.pan.value = 1; mGain.connect(mPan); mPan.connect(ctx.destination); }
      else mGain.connect(ctx.destination);
      myBufSrc = mSrc;
      myGainNode = mGain;
      myAudioPlaying = true;

      let endedCount = 0;
      const checkDone = () => {
        endedCount++;
        if (endedCount >= 2 && isLrPlaying) stopAllAudio();
      };
      mSrc.onended = () => { if (myBufSrc === mSrc) { myBufSrc = null; myAudioPlaying = false; } checkDone(); };

      await startPitchSafeTrack({
        url: origUrl,
        playbackRate: rate,
        gainVal: origVol,
        panVal: -1,
        loop: false,
        startOffsetSec: oStartInBuf,
        onEnded: checkDone
      });
      if (!isLrPlaying) { stopAllAudio(); return; }
      const startAt = ctx.currentTime;
      const desiredMineBufTime = offsetSec - (mixOffsetMs / 1000);
      if (desiredMineBufTime >= 0) {
        if (desiredMineBufTime < mineBuf.duration - 0.02) mSrc.start(startAt, desiredMineBufTime);
        else checkDone();
      } else {
        mSrc.start(startAt + (-desiredMineBufTime));
      }

      startWavePlayheadLoop(ctx, startAt, offsetSec);
      recStatus.textContent = `● 双耳分离对比：左耳原曲 ${Math.round(origVol * 100)}% / 右耳我的 ${Math.round(mineGain * 100)}% · 对齐 ${mixOffsetMs > 0 ? '+' : ''}${mixOffsetMs}ms`;
      updateAudioButtons();
    } catch (err) {
      isLrPlaying = false;
      recStatus.textContent = `⚠ 双耳对比失败：${err.message || err}`;
      updateAudioButtons();
    }
  }

  if (playLrBtn) {
    playLrBtn.addEventListener('click', () => {
      if (isLrPlaying) { stopAllAudio(); return; }
      startLrCompare(0);
    });
  }

  if (waveCanvas) {
    waveCanvas.addEventListener('click', (e) => {
      if (!waveTotalDur || !myAudioBuffer) return;
      const rect = waveCanvas.getBoundingClientRect();
      const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      startLrCompare(frac * waveTotalDur);
    });
  }

  // Real-time Pitch Meter (Autocorrelation)
  const NOTE_NAMES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
  function detectPitch(buf, sr) {
    let rms = 0;
    for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
    if (Math.sqrt(rms / buf.length) < 0.012) return -1;
    let bestOffset = -1, bestCorr = 0;
    const minOff = Math.floor(sr / 1600);
    const maxOff = Math.floor(sr / 75);
    for (let off = minOff; off <= maxOff; off++) {
      let corr = 0;
      for (let i = 0; i < buf.length - off; i++) corr += buf[i] * buf[i + off];
      if (corr > bestCorr) { bestCorr = corr; bestOffset = off; }
    }
    return bestOffset > 0 ? sr / bestOffset : -1;
  }

  function stopTuner() {
    tunerRunning = false;
    cancelAnimationFrame(tunerRaf);
    if (tunerStream) { tunerStream.getTracks().forEach((t) => t.stop()); tunerStream = null; }
    tunerBtn.textContent = '🎸 开启实时音准表';
    tunerBox.hidden = true;
  }

  tunerBtn.addEventListener('click', async () => {
    if (tunerRunning) { stopTuner(); return; }
    try {
      tunerStream = await navigator.mediaDevices.getUserMedia(audioConstraints());
      const ctx = getCtx();
      const srcNode = ctx.createMediaStreamSource(tunerStream);
      tunerAnalyser = ctx.createAnalyser();
      tunerAnalyser.fftSize = 2048;
      srcNode.connect(tunerAnalyser);
      const buf = new Float32Array(tunerAnalyser.fftSize);
      tunerRunning = true;
      tunerBtn.textContent = '⏹ 关闭音准表';
      tunerBox.hidden = false;
      const loop = () => {
        if (!tunerRunning) return;
        tunerAnalyser.getFloatTimeDomainData(buf);
        const hz = detectPitch(buf, ctx.sampleRate);
        if (hz > 75 && hz < 1600) {
          const midi = 69 + 12 * Math.log2(hz / 440);
          const nearest = Math.round(midi);
          const cents = Math.round((midi - nearest) * 100);
          const name = NOTE_NAMES[((nearest % 12) + 12) % 12] + (Math.floor(nearest / 12) - 1);
          tunerNote.textContent = name;
          tunerHz.textContent = `${hz.toFixed(1)} Hz`;
          tunerCents.textContent = `${cents >= 0 ? '+' : ''}${cents} cents`;
          const pct = Math.max(4, Math.min(96, 50 + cents));
          tunerNeedle.style.left = `${pct}%`;
        }
        tunerRaf = requestAnimationFrame(loop);
      };
      loop();
    } catch {
      recStatus.textContent = '无法启动音准表，请检查 Quad Cortex / 麦克风权限。';
    }
  });

  // Notes & mastery
  saveNoteBtn.addEventListener('click', () => {
    const text = noteInput.value.trim();
    if (!text) return;
    const lk = LICKS[idx];
    notesMap[idx] = { id: idx, title: lk.title, bars: lk.bars, text, savedAt: new Date().toLocaleString() };
    localStorage.setItem('jizhou_notes', JSON.stringify(notesMap));
    populateSelect();
    noteSavedMsg.textContent = `✓ 已保存！（共 ${Object.keys(notesMap).length} 条练琴笔记）`;
  });

  markDoneBtn.addEventListener('click', () => {
    if (doneSet.has(idx)) doneSet.delete(idx);
    else doneSet.add(idx);
    localStorage.setItem('jizhou_done', JSON.stringify([...doneSet]));
    populateSelect();
    markDoneBtn.textContent = doneSet.has(idx) ? '✓ 已拿下（点此取消）' : '✓ 标记本句已拿下';
  });

  notesBtn.addEventListener('click', () => {
    const list = Object.values(notesMap).sort((a, b) => a.id - b.id);
    notesList.innerHTML = list.length ? '' : '<p class="sub-desc">还没有保存练琴笔记。</p>';
    list.forEach((n) => {
      const d = document.createElement('div');
      d.className = 'nb-item';
      d.innerHTML = `<div class="nb-meta"><span>${n.title} (${n.bars})</span><span>${n.savedAt}</span></div><div>${n.text}</div>`;
      notesList.appendChild(d);
    });
    notesModal.hidden = false;
  });

  closeNotesBtn.addEventListener('click', () => { notesModal.hidden = true; });
  notesModal.addEventListener('click', (e) => { if (e.target === notesModal) notesModal.hidden = true; });

  copyNotesBtn.addEventListener('click', async () => {
    const list = Object.values(notesMap).sort((a, b) => a.id - b.id);
    if (!list.length) return;
    const md = list.map((n) => `### ${n.title} (${n.bars})\n${n.text}`).join('\n\n');
    try { await navigator.clipboard.writeText(md); copyNotesBtn.textContent = '✓ 已复制'; setTimeout(() => { copyNotesBtn.textContent = '📋 复制全部笔记'; }, 2000); } catch {}
  });

  prevBtn.addEventListener('click', () => { if (idx > 0) { idx -= 1; render(); } });
  nextBtn.addEventListener('click', () => { if (idx < LICKS.length - 1) { idx += 1; render(); } });
  lickSelect.addEventListener('change', () => { idx = Number(lickSelect.value); render(); });

  // Keyboard shortcuts for hands-on-guitar practice
  addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') return;
    if (tapRunning && e.code === 'Space') return;
    const k = e.key.toLowerCase();
    if (k === 'p') { e.preventDefault(); playOrigBtn.click(); }
    else if (k === 'r') { e.preventDefault(); restartOrigBtn.click(); }
    else if (k === 'c') { e.preventDefault(); playRhythmBtn.click(); }
    else if (e.key === 'ArrowLeft' && idx > 0) { idx -= 1; render(); }
    else if (e.key === 'ArrowRight' && idx < LICKS.length - 1) { idx += 1; render(); }
  });

  async function boot() {
    if (SONG_SLUG) {
      try {
        const res = await fetch(`../songs/${SONG_SLUG}/data.json?v=5`);
        if (res.ok) {
          const song = await res.json();
          LICKS = song.licks || [];
          const h1 = document.querySelector('.brand h1');
          const metaTag = el('meta-tag');
          if (h1 && song.title) h1.textContent = song.title;
          if (metaTag) metaTag.textContent = `${song.key || ''} · ${song.bpm || ''} BPM · 无谱盲扒`;
          if (song.title) document.title = `${song.title} · 电吉他精练本`;
        }
      } catch (err) {
        recStatus.textContent = `⚠ 加载曲目 ${SONG_SLUG} 失败：${err.message || err}`;
      }
    }
    render();
  }

  boot();
})();
