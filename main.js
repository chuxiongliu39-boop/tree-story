(() => {
  const DATA = window.SENTENCE_DATA || [];
  const savedMode = localStorage.getItem('tree_story_mode');
  let studyMode = savedMode === 'macro' ? 'macro' : 'micro';
  let macroTask = 'retell'; // 'retell' | 'transfer'
  let anchorHideZh = localStorage.getItem('tree_anchor_hide_zh') === '1';
  let hideChunkEn = localStorage.getItem('tree_hide_chunk_en') === '1';
  let compRoundIdx = 0;
  let compTimerId = 0;
  let compStartedAtMs = 0;
  let compLimitSec = 0;
  let compTakeUrls = new Map(); // roundIdx -> { url, durSec, label }
  let compTakeAudio = null;
  let sttRec = null;
  let sttBaseText = '';
  let sttFinalText = '';
  const savedIdx = Number(localStorage.getItem('tree_story_idx') || '0');
  let idx = Number.isFinite(savedIdx) ? Math.max(0, Math.min(DATA.length - 1, savedIdx)) : 0;
  const savedRate = Number(localStorage.getItem('tree_story_rate') || '0.9');
  let rate = [0.75, 0.8, 0.85, 0.9, 0.95, 1].includes(savedRate) ? savedRate : 0.9;
  let looping = false;
  let revealed = false;
  let origAudio = null;
  let myAudioUrl = null;
  let myAudioBlob = null;
  let myAudioBuffer = null;
  let myAudio = null;
  let mediaRecorder = null;
  let recChunks = [];
  let isRecording = false;
  let isComparing = false;
  let isLrPlaying = false;
  let audioCtx = null;
  let pitchSafeEl = null;
  let pitchSafeGain = null;
  let pitchSafePan = null;
  let pitchSafeUrl = '';
  let myBufSrc = null;
  let myGainNode = null;
  let origVol = Number(localStorage.getItem('tree_orig_vol') || '75') / 100;
  let mineGain = Number(localStorage.getItem('tree_mine_gain') || '150') / 100;
  let mixOffsetMs = Number(localStorage.getItem('tree_mix_off_ms') || '0');
  const origBufCache = new Map();
  let cachedOrigBuf = null;
  let waveRaf = 0;

  // Step 2 per-chunk audio / loop / shadow state
  let chunkAudio = null;
  let chunkCheckTimer = 0;
  let chunkLoopTimer = 0;
  let activeChunkIdx = -1;
  let activeChunkLoop = false;
  let chunkRecorder = null;
  let chunkRecChunks = [];
  let chunkRecIdx = -1;
  let chunkRecAudio = null;
  const chunkRecUrls = new Map(); // cIdx -> objectURL for current sentence

  function getCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    return audioCtx;
  }

  function origAudioUrl(i) {
    const it = DATA[i];
    return it && it.audio ? `${it.audio}?v=5` : `audio/beat-${i}.mp3?v=10`;
  }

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

  async function loadOrigBuffer(i) {
    if (origBufCache.has(i)) return origBufCache.get(i);
    const ctx = getCtx();
    const res = await fetch(origAudioUrl(i));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const arr = await res.arrayBuffer();
    const buf = await ctx.decodeAudioData(arr);
    origBufCache.set(i, buf);
    return buf;
  }

  const doneSet = new Set(JSON.parse(localStorage.getItem('tree_story_done') || '[]'));
  const savedMap = JSON.parse(localStorage.getItem('tree_story_saved') || '{}');

  const el = (id) => document.getElementById(id);
  const notebookBtn = el('notebook-btn');
  const chapterTag = el('chapter-tag');
  const beatSelect = el('beat-select');
  const prevBtn = el('prev-btn');
  const nextBtn = el('next-btn');
  const playOrigBtn = el('play-orig-btn');
  const replayOrigBtn = el('replay-orig-btn');
  const loopBtn = el('loop-btn');
  const revealBtn = el('reveal-btn');
  const origSeek = el('orig-seek');
  const origTime = el('orig-time');
  const origSentence = el('orig-sentence');
  const step1Title = el('step1-title');
  const step3Panel = el('step3-panel');
  const step4Panel = el('step4-panel');
  const step4Title = el('step4-title');
  const step4aTitle = el('step4a-title');
  const step4aDesc = el('step4a-desc');
  const step4bTitle = el('step4b-title');
  const modeMicroBtn = el('mode-micro-btn');
  const modeMacroBtn = el('mode-macro-btn');
  const toggleAnchorZhBtn = el('toggle-anchor-zh-btn');
  const toggleChunkEnBtn = el('toggle-chunk-en-btn');
  const macroAnchorsFlow = el('macro-anchors-flow');
  const macroFramesList = el('macro-frames-list');
  const taskRetellBtn = el('task-retell-btn');
  const taskTransferBtn = el('task-transfer-btn');
  const compRoundsBar = el('comp-rounds-bar');
  const compRoundTip = el('comp-round-tip');
  const compTimerWrap = el('comp-timer-wrap');
  const compTimerVal = el('comp-timer-val');
  const compTimerBar = el('comp-timer-bar');
  const compTakesBar = el('comp-takes-bar');
  const sttChk = el('stt-chk');
  const sttStatus = el('stt-status');
  const transferFrameBadges = el('transfer-frame-badges');
  const showOnelinerBtn = el('show-oneliner-btn');
  const onelinerBox = el('oneliner-box');
  const chunksList = el('chunks-list');
  const recallHintZh = el('recall-hint-zh');
  const recallFrame = el('recall-frame');
  const recallInput = el('recall-input');
  const checkRecallBtn = el('check-recall-btn');
  const hintRecallBtn = el('hint-recall-btn');
  const showRecallBtn = el('show-recall-btn');
  const recallFeedback = el('recall-feedback');
  const recBtn = el('rec-btn');
  const playMineBtn = el('play-mine-btn');
  const playLrBtn = el('play-lr-btn');
  const playCompareBtn = el('play-compare-btn');
  const stopAllBtn = el('stop-all-btn');
  const origVolSlider = el('orig-vol-slider');
  const origVolVal = el('orig-vol-val');
  const mineGainSlider = el('mine-gain-slider');
  const mineGainVal = el('mine-gain-val');
  const mixOffSlider = el('mix-off-slider');
  const mixOffVal = el('mix-off-val');
  const mixOffM100 = el('mix-off-m100');
  const mixOffMinus = el('mix-off-minus');
  const mixOffAuto = el('mix-off-auto');
  const mixOffReset = el('mix-off-reset');
  const mixOffPlus = el('mix-off-plus');
  const mixOffP100 = el('mix-off-p100');
  const waveWrap = el('wave-wrap');
  const waveCanvas = el('wave-canvas');
  const recStatus = el('rec-status');
  const paraPrompt = el('para-prompt');
  const paraStarters = el('para-starters');
  const paraInput = el('para-input');
  const checkParaBtn = el('check-para-btn');
  const aiCheckBtn = el('ai-check-btn');
  const aiConfigBtn = el('ai-config-btn');
  const aiConfigBox = el('ai-config-box');
  const aiProvider = el('ai-provider');
  const aiModel = el('ai-model');
  const aiUrlWrap = el('ai-url-wrap');
  const aiBaseUrl = el('ai-base-url');
  const aiKeyInput = el('ai-key');
  const saveAiCfgBtn = el('save-ai-cfg-btn');
  const fetchModelsBtn = el('fetch-models-btn');
  const aiModelsStatus = el('ai-models-status');
  const aiModelSelect = el('ai-model-select');
  const clearAiCfgBtn = el('clear-ai-cfg-btn');
  const saveParaBtn = el('save-para-btn');
  const showParaBtn = el('show-para-btn');
  const markDoneBtn = el('mark-done-btn');
  const paraFeedback = el('para-feedback');
  const paraSavedMsg = el('para-saved-msg');
  const paraSample = el('para-sample');
  const notebookModal = el('notebook-modal');
  const notebookList = el('notebook-list');
  const copyAllBtn = el('copy-all-btn');
  const closeNbBtn = el('close-nb-btn');

  function updateAudioButtons() {
    const origPlaying = Boolean(origAudio && !origAudio.paused);
    const minePlaying = Boolean(myAudio && !myAudio.paused);
    playOrigBtn.textContent = origPlaying ? '⏸ 暂停原声' : '▶ 播放原声';
    playMineBtn.textContent = minePlaying ? '⏸ 暂停我的录音' : '▶ 听我的录音';
    if (playLrBtn) playLrBtn.textContent = isLrPlaying ? '⏹ 停止双耳对比' : '👂 左原声 / 右我的';
    playCompareBtn.textContent = isComparing ? '⏹ 停止对比' : '⇄ 原声 → 我的';
    stopAllBtn.disabled = !(origPlaying || minePlaying || isComparing || isLrPlaying);
  }

  function stopLrNodes() {
    isLrPlaying = false;
    if (waveRaf) { cancelAnimationFrame(waveRaf); waveRaf = 0; }
    if (pitchSafeEl) {
      pitchSafeEl.onended = null;
      try { pitchSafeEl.pause(); pitchSafeEl.currentTime = 0; } catch {}
    }
    if (myBufSrc) {
      myBufSrc.onended = null;
      try { myBufSrc.stop(); } catch {}
      try { myBufSrc.disconnect(); } catch {}
      myBufSrc = null;
    }
  }

  function stopChunkPlayback() {
    if (chunkCheckTimer) { clearInterval(chunkCheckTimer); chunkCheckTimer = 0; }
    if (chunkLoopTimer) { clearTimeout(chunkLoopTimer); chunkLoopTimer = 0; }
    if (chunkAudio) { try { chunkAudio.pause(); } catch {} chunkAudio = null; }
    if (chunkRecAudio) { try { chunkRecAudio.pause(); } catch {} chunkRecAudio = null; }
    activeChunkIdx = -1;
    activeChunkLoop = false;
    chunksList.querySelectorAll('.chunk-row').forEach((r) => {
      r.classList.remove('playing');
      const pb = r.querySelector('.chunk-play-btn');
      const lb = r.querySelector('.chunk-loop-btn');
      if (pb) pb.textContent = '▶ 听';
      if (lb) { lb.textContent = '🔁 环'; lb.classList.remove('active'); }
    });
  }

  function playChunkSlice(cIdx, loopMode = false, onEnded = null) {
    const item = DATA[idx];
    const c = item && item.chunks[cIdx];
    if (!c || typeof c.start !== 'number' || typeof c.end !== 'number') return;

    const sameStop = (!onEnded && activeChunkIdx === cIdx && activeChunkLoop === loopMode);
    stopAllAudio();
    if (sameStop) return;

    activeChunkIdx = cIdx;
    activeChunkLoop = loopMode;
    const rowEl = chunksList.querySelector(`.chunk-row[data-cidx="${cIdx}"]`);
    if (rowEl) {
      rowEl.classList.add('playing');
      const pb = rowEl.querySelector('.chunk-play-btn');
      const lb = rowEl.querySelector('.chunk-loop-btn');
      if (loopMode && lb) { lb.textContent = '⏹ 停环'; lb.classList.add('active'); }
      else if (pb) pb.textContent = '⏹ 停';
    }

    const startOne = () => {
      if (activeChunkIdx !== cIdx) return;
      const a = new Audio(origAudioUrl(idx));
      a.playbackRate = rate;
      a.preservesPitch = true;
      a.volume = 1.0;
      chunkAudio = a;
      const begin = () => {
        if (chunkAudio !== a) return;
        try { a.currentTime = c.start; } catch {}
        a.play().catch(() => stopChunkPlayback());
        if (chunkCheckTimer) clearInterval(chunkCheckTimer);
        chunkCheckTimer = setInterval(() => {
          if (chunkAudio !== a) { clearInterval(chunkCheckTimer); chunkCheckTimer = 0; return; }
          if (a.ended || a.currentTime >= c.end) {
            clearInterval(chunkCheckTimer);
            chunkCheckTimer = 0;
            try { a.pause(); } catch {}
            if (activeChunkLoop && activeChunkIdx === cIdx) {
              chunkLoopTimer = setTimeout(startOne, 350);
            } else {
              const cb = onEnded;
              stopChunkPlayback();
              if (cb) cb();
            }
          }
        }, 25);
      };
      if (a.readyState >= 1) begin();
      else { a.addEventListener('loadedmetadata', begin, { once: true }); a.load(); }
    };
    startOne();
  }

  async function toggleChunkRecord(cIdx) {
    if (chunkRecIdx === cIdx && chunkRecorder && chunkRecorder.state === 'recording') {
      chunkRecorder.stop();
      return;
    }
    if (chunkRecorder && chunkRecorder.state === 'recording') {
      chunkRecorder.stop();
    }
    stopAllAudio();
    if (!navigator.mediaDevices?.getUserMedia) return;
    const rowEl = chunksList.querySelector(`.chunk-row[data-cidx="${cIdx}"]`);
    const recBtnEl = rowEl && rowEl.querySelector('.chunk-rec-btn');
    const recBar = rowEl && rowEl.querySelector('.chunk-rec-bar');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunkRecChunks = [];
      chunkRecIdx = cIdx;
      chunkRecorder = new MediaRecorder(stream);
      chunkRecorder.ondataavailable = (e) => { if (e.data.size > 0) chunkRecChunks.push(e.data); };
      chunkRecorder.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const finishedIdx = chunkRecIdx;
        chunkRecIdx = -1;
        if (rowEl) rowEl.classList.remove('recording');
        if (recBtnEl) recBtnEl.textContent = '🎙 重录';
        const oldUrl = chunkRecUrls.get(finishedIdx);
        if (oldUrl) URL.revokeObjectURL(oldUrl);
        const blob = new Blob(chunkRecChunks, { type: chunkRecorder.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        chunkRecUrls.set(finishedIdx, url);
        if (recBar) {
          recBar.hidden = false;
          recBar.innerHTML = `
            <span>✓ 本块已录</span>
            <button class="btn tiny chunk-play-mine" type="button">▶ 听我的</button>
            <button class="btn tiny primary chunk-cmp-btn" type="button">⇄ 原块 → 我的</button>
          `;
          recBar.querySelector('.chunk-play-mine').addEventListener('click', () => {
            stopAllAudio();
            chunkRecAudio = new Audio(url);
            chunkRecAudio.play().catch(() => {});
          });
          recBar.querySelector('.chunk-cmp-btn').addEventListener('click', () => {
            playChunkSlice(finishedIdx, false, () => {
              chunkRecAudio = new Audio(url);
              chunkRecAudio.play().catch(() => {});
            });
          });
        }
      };
      chunkRecorder.start();
      if (rowEl) rowEl.classList.add('recording');
      if (recBtnEl) recBtnEl.textContent = '⏹ 停录';
      if (recBar) {
        recBar.hidden = false;
        recBar.innerHTML = '<span>● 正在跟读本意群，说完点「停录」...</span>';
      }
    } catch {
      if (recBar) {
        recBar.hidden = false;
        recBar.innerHTML = '<span>⚠ 无法访问麦克风，请检查权限。</span>';
      }
    }
  }

  function stopAllAudio() {
    isComparing = false;
    stopLrNodes();
    stopChunkPlayback();
    if (compTakeAudio) { try { compTakeAudio.pause(); compTakeAudio.currentTime = 0; } catch {} compTakeAudio = null; }
    if (origAudio) { origAudio.pause(); origAudio.currentTime = 0; }
    if (myAudio) { myAudio.pause(); myAudio.currentTime = 0; }
    if (origSeek) origSeek.value = '0';
    if (origTime && origAudio && Number.isFinite(origAudio.duration)) {
      origTime.textContent = `0.0s / ${origAudio.duration.toFixed(1)}s`;
    }
    updateAudioButtons();
    if (cachedOrigBuf && myAudioBuffer) drawDualWaveform(-1);
  }

  function getActiveMacroItem(i = idx) {
    const cur = DATA[i];
    if (cur && cur.macro) return cur;
    const fallbackIdx = Math.min(DATA.length - 1, 21 + Math.floor(Math.max(0, i) / 3));
    return DATA[fallbackIdx] && DATA[fallbackIdx].macro ? DATA[fallbackIdx] : null;
  }

  function getCompRounds(macroItem) {
    const base = (macroItem && macroItem.macro && macroItem.macro.compressionRounds) || [];
    return [...base, { sec: 0, label: '∞ 自由不限时', tip: '不限时间自由组织语言，适合先理顺思路。' }];
  }

  function fmtTimer(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function clearCompTimer() {
    if (compTimerId) { clearInterval(compTimerId); compTimerId = 0; }
  }

  function resetCompTimerUI() {
    clearCompTimer();
    const mItem = getActiveMacroItem();
    const rounds = getCompRounds(mItem);
    const rObj = rounds[Math.min(compRoundIdx, rounds.length - 1)] || { sec: 0, tip: '' };
    if (compRoundTip) compRoundTip.textContent = rObj.tip || '';
    if (compTimerVal) {
      compTimerVal.textContent = rObj.sec > 0 ? fmtTimer(rObj.sec) : '∞';
      compTimerVal.classList.remove('urgent');
    }
    if (compTimerBar) {
      compTimerBar.style.width = rObj.sec > 0 ? '100%' : '0%';
      compTimerBar.classList.remove('urgent');
    }
  }

  function stopStt() {
    if (sttRec) {
      const r = sttRec;
      sttRec = null;
      try { r.onresult = null; r.onerror = null; r.onend = null; r.stop(); } catch {}
    }
  }

  function stopActiveRecording() {
    clearCompTimer();
    stopStt();
    if (isRecording && mediaRecorder && mediaRecorder.state === 'recording') {
      try { mediaRecorder.stop(); } catch {}
    }
  }

  function draftStorageKey() {
    return (studyMode === 'macro' && macroTask === 'transfer')
      ? `tree_transfer_${idx}`
      : `tree_para_${idx}`;
  }

  function savedKeyForCurrent() {
    return (studyMode === 'macro' && macroTask === 'transfer')
      ? `transfer_${idx}`
      : String(idx);
  }

  function updateTransferFrameBadges() {
    if (!transferFrameBadges) return;
    const isTransfer = studyMode === 'macro' && macroTask === 'transfer';
    const mItem = getActiveMacroItem();
    if (!isTransfer || !mItem) {
      transferFrameBadges.hidden = true;
      return;
    }
    const low = (paraInput.value || '').toLowerCase().replace(/[’']/g, "'");
    const matcher = window.PARAPHRASE_CHECKER?.frameMatched;
    transferFrameBadges.hidden = false;
    transferFrameBadges.innerHTML = '';
    mItem.macro.frames.forEach((f) => {
      const hit = matcher ? matcher(low, f) : f.matchKeys.some((k) => low.includes(k.toLowerCase()));
      const badge = document.createElement('span');
      badge.className = `frame-badge${hit ? ' hit' : ''}`;
      badge.textContent = hit ? `✓ 已嵌入：${f.role}` : `○ 待嵌入：${f.role}`;
      badge.title = f.pattern;
      transferFrameBadges.appendChild(badge);
    });
  }

  function renderCompTakes() {
    if (!compTakesBar) return;
    if (compTakeUrls.size === 0) {
      compTakesBar.hidden = true;
      compTakesBar.innerHTML = '';
      return;
    }
    const mItem = getActiveMacroItem();
    const rounds = getCompRounds(mItem);
    compTakesBar.hidden = false;
    compTakesBar.innerHTML = '';
    [...compTakeUrls.entries()].sort((a, b) => a[0] - b[0]).forEach(([rIdx, info]) => {
      const rName = rounds[rIdx] ? (rounds[rIdx].sec > 0 ? `${rounds[rIdx].sec}s档` : '自由档') : `轮${rIdx + 1}`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn tiny';
      btn.textContent = `▶ 听${rName} (${info.durSec.toFixed(0)}s)`;
      btn.addEventListener('click', () => {
        stopAllAudio();
        compTakeAudio = new Audio(info.url);
        compTakeAudio.play().catch(() => {});
        recStatus.textContent = `正在回放 ${rName} 录音（用时 ${info.durSec.toFixed(1)}s），听听有没有越压越顺！`;
      });
      compTakesBar.appendChild(btn);
    });
  }

  function renderCompRounds() {
    if (!compRoundsBar) return;
    const mItem = getActiveMacroItem();
    const rounds = getCompRounds(mItem);
    if (compRoundIdx >= rounds.length) compRoundIdx = 0;
    compRoundsBar.innerHTML = '';
    rounds.forEach((r, ri) => {
      const b = document.createElement('button');
      b.type = 'button';
      const done = compTakeUrls.has(ri);
      b.className = `btn tiny comp-round-btn${ri === compRoundIdx ? ' active' : ''}${done ? ' done' : ''}`;
      b.textContent = `${done ? '✓ ' : ''}${r.label}`;
      b.addEventListener('click', () => {
        if (isRecording) return;
        compRoundIdx = ri;
        renderCompRounds();
        resetCompTimerUI();
      });
      compRoundsBar.appendChild(b);
    });
    resetCompTimerUI();
    renderCompTakes();
  }

  function renderMacroPanels() {
    const mItem = getActiveMacroItem();
    if (!mItem || !mItem.macro) return;

    // Anchors flow
    if (macroAnchorsFlow) {
      macroAnchorsFlow.classList.toggle('hide-zh', anchorHideZh);
      macroAnchorsFlow.innerHTML = '';
      mItem.macro.anchors.forEach((a, ai) => {
        if (ai > 0) {
          const arrow = document.createElement('span');
          arrow.className = 'anchor-arrow';
          arrow.textContent = '→';
          macroAnchorsFlow.appendChild(arrow);
        }
        const card = document.createElement('div');
        card.className = 'anchor-card';
        card.innerHTML = `<span class="anchor-en">${a.en}</span><span class="anchor-zh">${a.zh}</span>`;
        macroAnchorsFlow.appendChild(card);
      });
    }
    if (toggleAnchorZhBtn) {
      toggleAnchorZhBtn.textContent = anchorHideZh ? '👁 显示中文提示' : '🙈 隐去中文提示（纯英文脱稿）';
    }

    // Narrative frame cards
    if (macroFramesList) {
      macroFramesList.innerHTML = '';
      mItem.macro.frames.forEach((f) => {
        const card = document.createElement('div');
        card.className = 'frame-card';
        card.innerHTML = `
          <div class="frame-card-head">
            <span class="frame-role">${f.role}</span>
          </div>
          <p class="frame-pattern">${f.pattern}</p>
          <p class="frame-zh">${f.zh}</p>
          <p class="frame-example">例：${f.example}</p>
          <button type="button" class="btn tiny primary use-frame-btn">↘ 用这个模具迁移造句</button>
        `;
        card.querySelector('.use-frame-btn').addEventListener('click', () => {
          setMacroTask('transfer', { insertStarter: f.starter || f.pattern });
          if (step4Panel) {
            step4Panel.classList.remove('collapsed');
            const tb = step4Panel.querySelector('.toggle-btn');
            if (tb) tb.textContent = '收起';
            step4Panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          setTimeout(() => paraInput.focus(), 120);
        });
        macroFramesList.appendChild(card);
      });
    }

    renderCompRounds();
    if (sttStatus) {
      const supported = Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
      sttStatus.textContent = supported
        ? '就绪：录音时会自动把你说的英文实时写入右侧输入框（Chrome / Edge 最佳）。'
        : '当前浏览器不支持原生语音转文字，可正常录音并在右侧直接输入草稿。';
    }
  }

  function applyStep4TaskContent() {
    const item = DATA[idx];
    if (!item) return;
    const isMacro = studyMode === 'macro';
    const isTransfer = isMacro && macroTask === 'transfer';
    const mItem = getActiveMacroItem();

    if (taskRetellBtn) taskRetellBtn.classList.toggle('active', macroTask === 'retell');
    if (taskTransferBtn) taskTransferBtn.classList.toggle('active', macroTask === 'transfer');

    if (step4bTitle) {
      if (!isMacro) step4bTitle.textContent = 'B. 脱稿转述（Paraphrase）';
      else if (isTransfer) step4bTitle.textContent = 'B. 跨话题模具迁移（AI 三档升维点评）';
      else step4bTitle.textContent = 'B. 宏观脱稿总结（AI 三档升维点评）';
    }

    if (showOnelinerBtn) showOnelinerBtn.hidden = !isMacro || isTransfer;
    if (onelinerBox) {
      onelinerBox.hidden = true;
      onelinerBox.textContent = mItem && mItem.macro ? `⚡ 一句话抓神金句：${mItem.macro.oneLiner}` : '';
    }

    const promptObj = (isTransfer && mItem && mItem.macro && mItem.macro.transfer)
      ? mItem.macro.transfer
      : item.paraphrase;

    paraPrompt.textContent = promptObj.promptZh;
    paraStarters.innerHTML = '';
    (promptObj.starters || []).forEach((s) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'starter-chip';
      chip.textContent = s;
      chip.addEventListener('click', () => {
        paraInput.value = s + ' ';
        localStorage.setItem(draftStorageKey(), paraInput.value);
        updateTransferFrameBadges();
        paraInput.focus();
      });
      paraStarters.appendChild(chip);
    });

    const sk = savedKeyForCurrent();
    paraInput.value = localStorage.getItem(draftStorageKey()) || savedMap[sk]?.mine || '';
    paraInput.placeholder = isTransfer
      ? '用本章叙事模具聊聊你自己的练琴、学习或生活经历（可边录边自动转字）...'
      : '用你自己的英文写下（或边录音边自动转字）你的核心复述...';
    paraFeedback.hidden = true;
    paraSavedMsg.textContent = savedMap[sk] ? `已保存过${isTransfer ? '这条迁移造句' : '这句造句'}：${savedMap[sk].mine}` : '';
    paraSample.hidden = true;
    paraSample.textContent = `${isTransfer ? '示范迁移：' : '参考转述：'}${promptObj.sample}`;
    updateTransferFrameBadges();
  }

  function setMacroTask(nextTask, { insertStarter = '' } = {}) {
    macroTask = nextTask === 'transfer' ? 'transfer' : 'retell';
    applyStep4TaskContent();
    if (insertStarter) {
      const cur = (paraInput.value || '').trim();
      paraInput.value = cur ? `${cur}\n${insertStarter} ` : `${insertStarter} `;
      localStorage.setItem(draftStorageKey(), paraInput.value);
      updateTransferFrameBadges();
    }
  }

  function updateNotebookCount() {
    const count = Object.keys(savedMap).length;
    notebookBtn.textContent = `📖 我的造句本 (${count})`;
  }

  function populateSelect() {
    beatSelect.innerHTML = '';
    const singleCount = DATA.filter((d) => !d.isSection).length;
    DATA.forEach((item, i) => {
      const opt = document.createElement('option');
      opt.value = String(i);
      const mark = doneSet.has(i) ? '✓ ' : (savedMap[i] ? '★ ' : '');
      opt.textContent = item.isSection
        ? `${mark}📑 ${item.sectionLabel}`
        : `${mark}${i + 1}/${singleCount} · ${item.chapter}`;
      beatSelect.appendChild(opt);
    });
    beatSelect.value = String(idx);
  }

  function applyStudyModeUI() {
    const isMacro = studyMode === 'macro';
    document.body.classList.toggle('macro-mode', isMacro);
    if (modeMicroBtn) modeMicroBtn.classList.toggle('active', !isMacro);
    if (modeMacroBtn) modeMacroBtn.classList.toggle('active', isMacro);
    if (step1Title) {
      step1Title.textContent = isMacro
        ? '1. 宏观盲听（抓大意与逻辑，不要抠单字）'
        : '1. 盲听原声（先用耳朵抓，不看字）';
    }
    if (step4Title) {
      step4Title.textContent = isMacro
        ? '4. 宏观复述 & 观点总结（80% 意思顺就算过）'
        : '4. 开口复述 & 自己转述（说出口才算真正会）';
    }
    if (step4aTitle) step4aTitle.textContent = isMacro ? 'A. 自由口头总结（不抠细节对齐）' : 'A. 录音跟读对比（Shadowing）';
    if (step4aDesc) {
      step4aDesc.textContent = isMacro
        ? '听完整段后，用自己的话把核心意思录下来听一遍，追求连贯自信，不抠单字和毫秒对齐。'
        : '点开始录音，照着原片节奏完整读一遍，录完直接和原声对比。';
    }
    if (step4bTitle) step4bTitle.textContent = isMacro ? 'B. 宏观脱稿总结（AI 三档升维点评）' : 'B. 脱稿转述（Paraphrase）';
    if (step4Panel && isMacro) {
      step4Panel.classList.remove('collapsed');
      const btn = step4Panel.querySelector('.toggle-btn');
      if (btn) btn.textContent = '收起';
    }
    if (isMacro) renderMacroPanels();
  }

  if (toggleAnchorZhBtn) {
    toggleAnchorZhBtn.addEventListener('click', () => {
      anchorHideZh = !anchorHideZh;
      localStorage.setItem('tree_anchor_hide_zh', anchorHideZh ? '1' : '0');
      if (macroAnchorsFlow) macroAnchorsFlow.classList.toggle('hide-zh', anchorHideZh);
      toggleAnchorZhBtn.textContent = anchorHideZh ? '👁 显示中文提示' : '🙈 隐去中文提示（纯英文脱稿）';
    });
  }
  function syncChunkEnUI() {
    if (chunksList) chunksList.classList.toggle('hide-en', hideChunkEn);
    if (toggleChunkEnBtn) {
      toggleChunkEnBtn.textContent = hideChunkEn ? '👁 显示全部英文' : '🙈 遮住英文（看中文口译）';
    }
    if (!hideChunkEn && chunksList) {
      chunksList.querySelectorAll('.chunk-en.peek').forEach((n) => n.classList.remove('peek'));
    }
  }
  if (toggleChunkEnBtn) {
    toggleChunkEnBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      hideChunkEn = !hideChunkEn;
      localStorage.setItem('tree_hide_chunk_en', hideChunkEn ? '1' : '0');
      syncChunkEnUI();
    });
  }
  if (taskRetellBtn) taskRetellBtn.addEventListener('click', () => setMacroTask('retell'));
  if (taskTransferBtn) taskTransferBtn.addEventListener('click', () => setMacroTask('transfer'));
  if (showOnelinerBtn && onelinerBox) {
    showOnelinerBtn.addEventListener('click', () => {
      onelinerBox.hidden = !onelinerBox.hidden;
    });
  }

  function setStudyMode(nextMode) {
    stopActiveRecording();
    studyMode = nextMode === 'macro' ? 'macro' : 'micro';
    localStorage.setItem('tree_story_mode', studyMode);
    if (studyMode === 'macro' && idx < 21) {
      idx = Math.min(DATA.length - 1, 21 + Math.floor(idx / 3));
    } else if (studyMode === 'micro' && idx >= 21 && idx <= 27) {
      idx = (idx - 21) * 3;
      macroTask = 'retell';
    }
    render();
  }
  if (modeMicroBtn) modeMicroBtn.addEventListener('click', () => setStudyMode('micro'));
  if (modeMacroBtn) modeMacroBtn.addEventListener('click', () => setStudyMode('macro'));

  function render() {
    const item = DATA[idx];
    if (!item) return;
    localStorage.setItem('tree_story_idx', String(idx));
    revealed = false;
    stopActiveRecording();
    stopAllAudio();
    compRoundIdx = 0;
    compTakeUrls.forEach((v) => URL.revokeObjectURL(v.url));
    compTakeUrls.clear();
    populateSelect();
    updateNotebookCount();

    const singleCount = DATA.filter((d) => !d.isSection).length;
    chapterTag.textContent = item.isSection
      ? `整段模式 · ${item.chapter}`
      : `${item.chapter} · ${idx + 1}/${singleCount}`;
    prevBtn.disabled = idx === 0;
    nextBtn.disabled = idx === DATA.length - 1;
    if (origSeek) origSeek.value = '0';
    if (origTime) origTime.textContent = '0.0s / 0.0s';

    // Step 1
    origSentence.textContent = item.sentence;
    origSentence.className = revealed ? 'orig-text' : 'orig-text hidden-blur';
    revealBtn.textContent = revealed ? '🙈 隐藏原文' : '👁 显示原文';

    // Step 2 (collapsed by default) + per-chunk play / loop / shadow controls
    chunkRecUrls.forEach((u) => URL.revokeObjectURL(u));
    chunkRecUrls.clear();
    if (chunkRecorder && chunkRecorder.state === 'recording') {
      try { chunkRecorder.stop(); } catch {}
    }
    chunksList.innerHTML = '';
    item.chunks.forEach((c, ci) => {
      const row = document.createElement('div');
      row.className = 'chunk-row';
      row.dataset.cidx = String(ci);
      const hasTiming = typeof c.start === 'number' && typeof c.end === 'number';
      const actionsHtml = hasTiming
        ? `<span class="chunk-actions">
             <button class="btn tiny chunk-play-btn" type="button" title="只听这一块">▶ 听</button>
             <button class="btn tiny chunk-loop-btn" type="button" title="循环磨这一块">🔁 环</button>
             <button class="btn tiny chunk-rec-btn" type="button" title="跟读这一块并对比">🎙 跟读</button>
           </span>`
        : '';
      row.innerHTML = `
        <span class="chunk-role">${c.role}</span>
        <span class="chunk-en">${c.en}</span>
        <span class="chunk-zh">${c.zh}</span>
        ${actionsHtml}
        <div class="chunk-rec-bar" hidden></div>
      `;
      if (hasTiming) {
        row.querySelector('.chunk-play-btn').addEventListener('click', () => playChunkSlice(ci, false));
        row.querySelector('.chunk-loop-btn').addEventListener('click', () => playChunkSlice(ci, true));
        row.querySelector('.chunk-rec-btn').addEventListener('click', () => toggleChunkRecord(ci));
      }
      const enEl = row.querySelector('.chunk-en');
      if (enEl) {
        enEl.title = '遮住英文时点击可偷看这一块';
        enEl.addEventListener('click', function () {
          if (hideChunkEn) this.classList.toggle('peek');
        });
      }
      chunksList.appendChild(row);
    });
    syncChunkEnUI();
    document.querySelectorAll('.panel.collapsible').forEach((panel) => {
      panel.classList.add('collapsed');
      const btn = panel.querySelector('.toggle-btn');
      if (btn) btn.textContent = '展开';
    });

    // Step 3 (hide on multi-sentence chapter/full sections or macro mode)
    if (step3Panel) step3Panel.hidden = Boolean(item.isSection || studyMode === 'macro');
    if (!item.isSection) {
      recallHintZh.textContent = `意思提示：${item.recall.hintZh}`;
      recallFrame.textContent = `${item.recall.before}[ ______ ]${item.recall.after}`;
      recallInput.value = '';
      recallFeedback.hidden = true;
    }
    applyStudyModeUI();

    // Step 4
    if (myAudioUrl) { URL.revokeObjectURL(myAudioUrl); myAudioUrl = null; }
    myAudioBlob = null;
    myAudioBuffer = null;
    cachedOrigBuf = null;
    if (waveWrap) waveWrap.hidden = true;
    playMineBtn.disabled = true;
    if (playLrBtn) playLrBtn.disabled = true;
    playCompareBtn.disabled = true;
    recStatus.textContent = '';
    updateAudioButtons();

    applyStep4TaskContent();
    markDoneBtn.textContent = doneSet.has(idx) ? '✓ 已标记掌握（点此取消）' : '✓ 标记本句已掌握';
  }

  function attachOrigListeners(a) {
    a.addEventListener('loadedmetadata', () => {
      if (origAudio !== a) return;
      if (origTime && Number.isFinite(a.duration)) {
        origTime.textContent = `${a.currentTime.toFixed(1)}s / ${a.duration.toFixed(1)}s`;
      }
    });
    a.addEventListener('timeupdate', () => {
      if (origAudio !== a || !Number.isFinite(a.duration) || a.duration <= 0) return;
      if (origSeek) origSeek.value = String(Math.round((a.currentTime / a.duration) * 1000));
      if (origTime) origTime.textContent = `${a.currentTime.toFixed(1)}s / ${a.duration.toFixed(1)}s`;
    });
  }

  function playOriginal(onEnded, startFrac = 0) {
    stopAllAudio();
    if (onEnded) isComparing = true;
    origAudio = new Audio(origAudioUrl(idx));
    origAudio.playbackRate = rate;
    origAudio.preservesPitch = true;
    origAudio.volume = 1.0;
    origAudio.loop = looping && !onEnded;
    attachOrigListeners(origAudio);
    origAudio.addEventListener('ended', () => {
      if (onEnded && isComparing) {
        onEnded();
      } else {
        isComparing = false;
        updateAudioButtons();
      }
    });
    const doPlay = () => {
      if (startFrac > 0 && Number.isFinite(origAudio.duration)) {
        origAudio.currentTime = startFrac * origAudio.duration;
      }
      origAudio.play().then(() => {
        updateAudioButtons();
      }).catch(() => {
        isComparing = false;
        updateAudioButtons();
        recStatus.textContent = '音频播放被浏览器拦截，请再点一次播放按钮。';
      });
    };
    if (startFrac > 0) {
      origAudio.addEventListener('loadedmetadata', doPlay, { once: true });
      origAudio.load();
    } else {
      doPlay();
    }
  }

  if (origSeek) {
    origSeek.addEventListener('input', () => {
      const frac = Number(origSeek.value) / 1000;
      if (origAudio && Number.isFinite(origAudio.duration) && origAudio.duration > 0) {
        origAudio.currentTime = frac * origAudio.duration;
        if (origTime) origTime.textContent = `${origAudio.currentTime.toFixed(1)}s / ${origAudio.duration.toFixed(1)}s`;
      }
    });
    origSeek.addEventListener('change', () => {
      const frac = Number(origSeek.value) / 1000;
      if (!origAudio) playOriginal(null, frac);
    });
  }

  document.addEventListener('keydown', (e) => {
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !notebookModal.hidden) return;
    if (e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      playOrigBtn.click();
    } else if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      replayOrigBtn.click();
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault();
      idx--;
      render();
    } else if (e.key === 'ArrowRight' && idx < DATA.length - 1) {
      e.preventDefault();
      idx++;
      render();
    }
  });

  playOrigBtn.addEventListener('click', () => {
    if (origAudio && !origAudio.paused) {
      origAudio.pause();
      isComparing = false;
      updateAudioButtons();
    } else if (origAudio && origAudio.paused && origAudio.currentTime > 0 && !origAudio.ended) {
      origAudio.play();
      updateAudioButtons();
    } else {
      playOriginal();
    }
  });

  replayOrigBtn.addEventListener('click', () => {
    playOriginal();
  });

  loopBtn.addEventListener('click', () => {
    looping = !looping;
    loopBtn.textContent = looping ? '🔁 单句循环：开' : '🔁 单句循环：关';
    if (origAudio) origAudio.loop = looping && !isComparing;
  });

  revealBtn.addEventListener('click', () => {
    revealed = !revealed;
    origSentence.className = revealed ? 'orig-text' : 'orig-text hidden-blur';
    revealBtn.textContent = revealed ? '🙈 隐藏原文' : '👁 显示原文';
  });

  const speedDock = el('speed-dock');
  const speedDockToggle = el('speed-dock-toggle');
  const speedDockVal = el('speed-dock-val');

  function syncSpeedButtons() {
    document.querySelectorAll('.speed-btn').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.rate) === rate);
    });
    if (speedDockVal) speedDockVal.textContent = `${rate === 1 ? '1.0' : rate}x`;
  }

  document.querySelectorAll('.speed-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const wasOrigPlaying = Boolean(origAudio && !origAudio.paused && !isComparing);
      rate = Number(btn.dataset.rate);
      localStorage.setItem('tree_story_rate', String(rate));
      syncSpeedButtons();
      if (wasOrigPlaying) {
        playOriginal();
      } else if (origAudio) {
        origAudio.playbackRate = rate;
      }
    });
  });

  if (speedDock && speedDockToggle) {
    const applyDockState = (collapsed) => {
      speedDock.classList.toggle('collapsed', collapsed);
      speedDockToggle.textContent = collapsed ? '语速' : '收起';
    };
    applyDockState(localStorage.getItem('tree_story_speed_dock_collapsed') === '1');
    speedDockToggle.addEventListener('click', () => {
      const next = !speedDock.classList.contains('collapsed');
      applyDockState(next);
      localStorage.setItem('tree_story_speed_dock_collapsed', next ? '1' : '0');
    });
  }
  syncSpeedButtons();

  document.querySelectorAll('.panel.collapsible .toggle-head').forEach((head) => {
    head.addEventListener('click', () => {
      const panel = head.closest('.panel.collapsible');
      const isCollapsed = panel.classList.toggle('collapsed');
      const btn = panel.querySelector('.toggle-btn');
      if (btn) btn.textContent = isCollapsed ? '展开' : '收起';
    });
  });

  function normWords(str) {
    return str.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9'\s]/g, ' ').trim().split(/\s+/).filter(Boolean);
  }

  function checkRecall() {
    const item = DATA[idx];
    const target = normWords(item.recall.answer);
    const typed = normWords(recallInput.value);
    if (!typed.length) return;
    const exact = typed.join(' ') === target.join(' ');
    recallFeedback.hidden = false;
    if (exact) {
      recallFeedback.className = 'feedback-box ok';
      recallFeedback.innerHTML = `完全还原成功！完整句子：<strong>${item.recall.before}${item.recall.answer}${item.recall.after}</strong>`;
      playOriginal();
    } else {
      recallFeedback.className = 'feedback-box warn';
      const diffHtml = target.map((w, i) => typed[i] === w
        ? `<span class="word-ok">${w}</span>`
        : `<span class="word-miss">${typed[i] || '___'}</span>`
      ).join(' ');
      recallFeedback.innerHTML = `还差一点（绿=对，红=漏/错）：${diffHtml}`;
    }
  }

  checkRecallBtn.addEventListener('click', checkRecall);
  recallInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') checkRecall(); });

  hintRecallBtn.addEventListener('click', () => {
    const words = DATA[idx].recall.answer.split(/\s+/);
    const hint = words.map((w) => w[0] + '_'.repeat(Math.max(1, w.length - 1))).join(' ');
    recallFeedback.hidden = false;
    recallFeedback.className = 'feedback-box warn';
    recallFeedback.textContent = `首字母骨架：${hint}`;
  });

  showRecallBtn.addEventListener('click', () => {
    const ans = DATA[idx].recall.answer;
    recallInput.value = ans;
    checkRecall();
  });

  recBtn.addEventListener('click', async () => {
    if (isRecording && mediaRecorder) {
      clearCompTimer();
      stopStt();
      mediaRecorder.stop();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      recStatus.textContent = '当前浏览器不支持麦克风录音。';
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const activeRoundIdx = compRoundIdx;
      const mItem = getActiveMacroItem();
      const rounds = getCompRounds(mItem);
      const rObj = rounds[activeRoundIdx] || { sec: 0, label: '自由不限时' };
      const limitSec = studyMode === 'macro' ? rObj.sec : 0;

      recChunks = [];
      mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) recChunks.push(e.data); };
      mediaRecorder.onstop = () => {
        clearCompTimer();
        stopStt();
        const elapsedSec = compStartedAtMs ? Math.max(0.5, (Date.now() - compStartedAtMs) / 1000) : 0;
        stream.getTracks().forEach((tr) => tr.stop());
        isRecording = false;
        recBtn.textContent = '🎙 重新录音';
        recBtn.classList.remove('recording');
        if (myAudioUrl) URL.revokeObjectURL(myAudioUrl);
        myAudioBlob = new Blob(recChunks, { type: mediaRecorder.mimeType || 'audio/webm' });
        myAudioUrl = URL.createObjectURL(myAudioBlob);
        myAudioBuffer = null;
        playMineBtn.disabled = false;
        if (playLrBtn) playLrBtn.disabled = false;
        playCompareBtn.disabled = false;

        if (studyMode === 'macro') {
          const prev = compTakeUrls.get(activeRoundIdx);
          if (prev) URL.revokeObjectURL(prev.url);
          // Use independent object URL so switching takes preserves playback
          compTakeUrls.set(activeRoundIdx, { url: URL.createObjectURL(myAudioBlob), durSec: elapsedSec, label: rObj.label });
          const nextIdx = activeRoundIdx + 1;
          const hasShorterNext = nextIdx < rounds.length && rounds[nextIdx].sec > 0;
          if (hasShorterNext) {
            recStatus.textContent = `✓ 本轮（${rObj.label}，实际用时 ${elapsedSec.toFixed(1)}s）已完成！已为你切到下一档「${rounds[nextIdx].label}」，再点录音挑战压缩！`;
            compRoundIdx = nextIdx;
          } else {
            recStatus.textContent = `✓ 本轮（${rObj.label}，实际用时 ${elapsedSec.toFixed(1)}s）已完成！点上方按钮对比各轮录音，或在右侧点 AI 精批。`;
          }
          renderCompRounds();
        } else {
          recStatus.textContent = '录音已保存！点「👂 左原声 / 右我的」双耳分离对比，或点「原声 → 我的」。';
        }
        updateAudioButtons();
        // Pre-decode both tracks so dual waveform appears immediately
        Promise.all([
          loadOrigBuffer(idx),
          myAudioBlob.arrayBuffer().then((arr) => getCtx().decodeAudioData(arr))
        ]).then(([oBuf, mBuf]) => {
          cachedOrigBuf = oBuf;
          myAudioBuffer = mBuf;
          if (waveWrap) waveWrap.hidden = false;
          drawDualWaveform(-1);
        }).catch(() => {});
      };
      mediaRecorder.start();
      isRecording = true;
      compStartedAtMs = Date.now();
      compLimitSec = limitSec;
      recBtn.textContent = '⏹ 停止录音';
      recBtn.classList.add('recording');

      if (studyMode === 'macro' && limitSec > 0) {
        recStatus.textContent = `● 正在录制「${rObj.label}」…倒计时结束自动停录`;
        const tick = () => {
          const passed = (Date.now() - compStartedAtMs) / 1000;
          const left = Math.max(0, compLimitSec - passed);
          if (compTimerVal) {
            compTimerVal.textContent = fmtTimer(left);
            compTimerVal.classList.toggle('urgent', left <= 5);
          }
          if (compTimerBar) {
            compTimerBar.style.width = `${Math.max(0, (left / compLimitSec) * 100)}%`;
            compTimerBar.classList.toggle('urgent', left <= 5);
          }
          if (left <= 0 && isRecording && mediaRecorder && mediaRecorder.state === 'recording') {
            clearCompTimer();
            stopStt();
            mediaRecorder.stop();
          }
        };
        tick();
        compTimerId = setInterval(tick, 100);
      } else {
        recStatus.textContent = studyMode === 'macro' ? '● 自由录音中，说完点「停止录音」...' : '正在录音，请开口复述这句话...';
      }

      // Optional native Web Speech API transcription in macro mode
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (studyMode === 'macro' && sttChk && sttChk.checked && SpeechRec) {
        try {
          sttBaseText = (paraInput.value || '').trim();
          sttFinalText = '';
          const rec = new SpeechRec();
          rec.lang = 'en-US';
          rec.continuous = true;
          rec.interimResults = true;
          rec.onresult = (ev) => {
            let interim = '';
            for (let k = ev.resultIndex; k < ev.results.length; k++) {
              const transcript = ev.results[k][0].transcript;
              if (ev.results[k].isFinal) sttFinalText += `${transcript} `;
              else interim += transcript;
            }
            const combined = `${sttFinalText}${interim}`.trim();
            if (combined) {
              paraInput.value = sttBaseText ? `${sttBaseText} ${combined}` : combined;
              localStorage.setItem(draftStorageKey(), paraInput.value);
              updateTransferFrameBadges();
            }
          };
          rec.onerror = (ev) => {
            if (sttStatus) sttStatus.textContent = `语音转字暂停（${ev.error || '环境限制'}），录音不受影响。`;
          };
          rec.onend = () => {
            if (sttStatus && isRecording) sttStatus.textContent = '语音转字已结束，录音继续中。';
          };
          sttRec = rec;
          rec.start();
          if (sttStatus) sttStatus.textContent = '● 正在同步识别英文口述并写入右侧输入框...';
        } catch {
          if (sttStatus) sttStatus.textContent = '语音转字未能启动，录音不受影响。';
        }
      }
    } catch {
      recStatus.textContent = '无法访问麦克风，请检查浏览器麦克风权限。';
    }
  });

  playMineBtn.addEventListener('click', () => {
    if (!myAudioUrl) return;
    if (myAudio && !myAudio.paused) {
      myAudio.pause();
      isComparing = false;
      updateAudioButtons();
      return;
    }
    if (myAudio && myAudio.paused && myAudio.currentTime > 0 && !myAudio.ended) {
      myAudio.play();
      updateAudioButtons();
      return;
    }
    stopAllAudio();
    myAudio = new Audio(myAudioUrl);
    myAudio.addEventListener('ended', () => updateAudioButtons());
    myAudio.play().then(() => updateAudioButtons());
  });

  playCompareBtn.addEventListener('click', () => {
    if (!myAudioUrl) return;
    if (isComparing) {
      stopAllAudio();
      return;
    }
    playOriginal(() => {
      if (!isComparing) return;
      myAudio = new Audio(myAudioUrl);
      myAudio.addEventListener('ended', () => {
        isComparing = false;
        updateAudioButtons();
      });
      myAudio.play().then(() => updateAudioButtons());
    });
  });

  function computeWavePeaks(buf, numBins) {
    const ch = buf.getChannelData(0);
    const step = Math.max(1, Math.floor(ch.length / numBins));
    const peaks = new Float32Array(numBins);
    let maxP = 0.001;
    for (let i = 0; i < numBins; i++) {
      let p = 0;
      const start = i * step;
      const end = Math.min(ch.length, start + step);
      for (let j = start; j < end; j++) {
        const v = Math.abs(ch[j]);
        if (v > p) p = v;
      }
      peaks[i] = p;
      if (p > maxP) maxP = p;
    }
    for (let i = 0; i < numBins; i++) peaks[i] /= maxP;
    return peaks;
  }

  function drawDualWaveform(playheadSec) {
    if (!waveCanvas || !cachedOrigBuf || !myAudioBuffer) return;
    const w = waveCanvas.width;
    const h = waveCanvas.height;
    const ctx2d = waveCanvas.getContext('2d');
    ctx2d.clearRect(0, 0, w, h);

    const origDur = cachedOrigBuf.duration / rate;
    const mineDur = myAudioBuffer.duration;
    const totalDur = Math.max(origDur, mineDur + Math.max(0, mixOffsetMs / 1000), 0.5);

    ctx2d.strokeStyle = 'rgba(47,42,62,0.12)';
    ctx2d.beginPath();
    ctx2d.moveTo(0, h / 2);
    ctx2d.lineTo(w, h / 2);
    ctx2d.stroke();

    const drawTrack = (buf, dur, shiftSec, yCenter, maxAmp, color) => {
      const x0 = Math.round((shiftSec / totalDur) * w);
      const trackW = Math.max(4, Math.round((dur / totalDur) * w));
      const peaks = computeWavePeaks(buf, Math.min(trackW, 300));
      ctx2d.fillStyle = color;
      const barW = trackW / peaks.length;
      for (let i = 0; i < peaks.length; i++) {
        const bh = Math.max(2, peaks[i] * maxAmp * 2);
        const x = x0 + i * barW;
        if (x + barW < 0 || x > w) continue;
        ctx2d.fillRect(x, yCenter - bh / 2, Math.max(1, barW - 0.5), bh);
      }
    };

    drawTrack(cachedOrigBuf, origDur, 0, h * 0.27, h * 0.21, 'rgba(99, 102, 241, 0.78)');
    drawTrack(myAudioBuffer, mineDur, mixOffsetMs / 1000, h * 0.75, h * 0.21, 'rgba(16, 185, 129, 0.80)');

    if (playheadSec >= 0 && playheadSec <= totalDur) {
      const px = (playheadSec / totalDur) * w;
      ctx2d.strokeStyle = '#e11d48';
      ctx2d.lineWidth = 2;
      ctx2d.beginPath();
      ctx2d.moveTo(px, 0);
      ctx2d.lineTo(px, h);
      ctx2d.stroke();
      ctx2d.lineWidth = 1;
    }
  }

  async function startLrSplitAt(offsetSec = 0) {
    if (!myAudioUrl && !myAudioBuffer) return;
    stopAllAudio();
    const ctx = getCtx();
    if (ctx.state === 'suspended') await ctx.resume();
    isLrPlaying = true;
    updateAudioButtons();
    try {
      const [oBuf, mBuf] = await Promise.all([
        loadOrigBuffer(idx),
        myAudioBuffer
          ? Promise.resolve(myAudioBuffer)
          : myAudioBlob.arrayBuffer().then((arr) => ctx.decodeAudioData(arr)).then((b) => { myAudioBuffer = b; return b; })
      ]);
      if (!isLrPlaying) return;
      cachedOrigBuf = oBuf;
      if (waveWrap) waveWrap.hidden = false;

      const { el: pEl, gain: pGain, pan: pPan } = ensurePitchSafePlayer();
      const url = origAudioUrl(idx);
      pEl.onended = null;
      pEl.pause();
      if (pitchSafeUrl !== url) {
        pitchSafeUrl = url;
        pEl.src = url;
        await new Promise((resolve) => {
          const done = () => { pEl.removeEventListener('canplay', done); pEl.removeEventListener('error', done); resolve(); };
          if (pEl.readyState >= 2) resolve();
          else { pEl.addEventListener('canplay', done); pEl.addEventListener('error', done); pEl.load(); }
        });
      }
      if (!isLrPlaying) return;

      const mSrc = ctx.createBufferSource();
      const mGain = ctx.createGain();
      const mPan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      mSrc.buffer = mBuf;
      mGain.gain.value = mineGain;
      mSrc.connect(mGain);
      if (mPan) { mPan.pan.value = 1; mGain.connect(mPan); mPan.connect(ctx.destination); }
      else mGain.connect(ctx.destination);
      myBufSrc = mSrc;
      myGainNode = mGain;

      let endedCount = 0;
      const checkDone = () => {
        endedCount++;
        if (endedCount >= 2 && isLrPlaying) stopAllAudio();
      };
      mSrc.onended = () => { if (myBufSrc === mSrc) myBufSrc = null; checkDone(); };

      const oStartInBuf = Math.min(Math.max(0, oBuf.duration - 0.05), Math.max(0, offsetSec * rate));
      pEl.loop = false;
      pEl.preservesPitch = true;
      pEl.mozPreservesPitch = true;
      pEl.webkitPreservesPitch = true;
      pEl.playbackRate = rate;
      pGain.gain.value = origVol;
      if (pPan) pPan.pan.value = -1;
      try { pEl.currentTime = oStartInBuf; } catch {}
      pEl.onended = checkDone;

      await pEl.play();
      if (!isLrPlaying) { stopAllAudio(); return; }
      const startAt = ctx.currentTime;
      const desiredMine = offsetSec - (mixOffsetMs / 1000);
      if (desiredMine >= 0) {
        if (desiredMine < mBuf.duration - 0.02) mSrc.start(startAt, desiredMine);
        else checkDone();
      } else {
        mSrc.start(startAt + (-desiredMine));
      }

      const origDur = oBuf.duration / rate;
      const totalDur = Math.max(origDur, mBuf.duration + Math.max(0, mixOffsetMs / 1000));
      const tickWave = () => {
        if (!isLrPlaying) return;
        const elapsed = offsetSec + (ctx.currentTime - startAt);
        drawDualWaveform(elapsed);
        if (elapsed <= totalDur + 0.1) waveRaf = requestAnimationFrame(tickWave);
      };
      waveRaf = requestAnimationFrame(tickWave);

      recStatus.textContent = `● 双耳分离对比：左耳原声 ${Math.round(origVol * 100)}% / 右耳我的 ${Math.round(mineGain * 100)}% · 对齐 ${mixOffsetMs > 0 ? '+' : ''}${mixOffsetMs}ms`;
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
      startLrSplitAt(0);
    });
  }

  if (waveCanvas) {
    waveCanvas.addEventListener('click', (e) => {
      if (!cachedOrigBuf || !myAudioBuffer) return;
      const rect = waveCanvas.getBoundingClientRect();
      const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const totalDur = Math.max(cachedOrigBuf.duration / rate, myAudioBuffer.duration + Math.max(0, mixOffsetMs / 1000));
      startLrSplitAt(frac * totalDur);
    });
  }

  if (origVolSlider && origVolVal) {
    origVolSlider.value = String(Math.round(origVol * 100));
    origVolVal.textContent = `${origVolSlider.value}%`;
    origVolSlider.addEventListener('input', () => {
      origVol = Number(origVolSlider.value) / 100;
      origVolVal.textContent = `${origVolSlider.value}%`;
      localStorage.setItem('tree_orig_vol', origVolSlider.value);
      if (pitchSafeGain) pitchSafeGain.gain.value = origVol;
    });
  }

  if (mineGainSlider && mineGainVal) {
    mineGainSlider.value = String(Math.round(mineGain * 100));
    mineGainVal.textContent = `${mineGainSlider.value}%`;
    mineGainSlider.addEventListener('input', () => {
      mineGain = Number(mineGainSlider.value) / 100;
      mineGainVal.textContent = `${mineGainSlider.value}%`;
      localStorage.setItem('tree_mine_gain', mineGainSlider.value);
      if (myGainNode) myGainNode.gain.value = mineGain;
    });
  }

  function findSpeechStartSec(buf) {
    const ch = buf.getChannelData(0);
    const sr = buf.sampleRate;
    let maxV = 0;
    for (let i = 0; i < ch.length; i++) {
      const v = Math.abs(ch[i]);
      if (v > maxV) maxV = v;
    }
    const thresh = Math.max(0.02, maxV * 0.12);
    const win = Math.max(1, Math.floor(sr * 0.02));
    for (let i = 0; i < ch.length - win; i += win) {
      let sum = 0;
      for (let j = 0; j < win; j++) sum += Math.abs(ch[i + j]);
      if (sum / win >= thresh) return i / sr;
    }
    return 0;
  }

  function setMixOffset(val) {
    mixOffsetMs = Math.max(-3000, Math.min(1000, Math.round(val / 10) * 10));
    if (mixOffSlider) mixOffSlider.value = String(mixOffsetMs);
    if (mixOffVal) mixOffVal.textContent = `${mixOffsetMs > 0 ? '+' : ''}${mixOffsetMs}ms`;
    localStorage.setItem('tree_mix_off_ms', String(mixOffsetMs));
    if (cachedOrigBuf && myAudioBuffer) drawDualWaveform(-1);
  }
  if (mixOffSlider) {
    setMixOffset(mixOffsetMs);
    mixOffSlider.addEventListener('input', () => setMixOffset(Number(mixOffSlider.value)));
  }
  if (mixOffM100) mixOffM100.addEventListener('click', () => setMixOffset(mixOffsetMs - 100));
  if (mixOffMinus) mixOffMinus.addEventListener('click', () => setMixOffset(mixOffsetMs - 20));
  if (mixOffAuto) {
    mixOffAuto.addEventListener('click', () => {
      if (!cachedOrigBuf || !myAudioBuffer) return;
      const origStart = findSpeechStartSec(cachedOrigBuf) / rate;
      const mineStart = findSpeechStartSec(myAudioBuffer);
      const suggestedMs = (origStart - mineStart) * 1000;
      setMixOffset(suggestedMs);
    });
  }
  if (mixOffReset) mixOffReset.addEventListener('click', () => setMixOffset(0));
  if (mixOffPlus) mixOffPlus.addEventListener('click', () => setMixOffset(mixOffsetMs + 20));
  if (mixOffP100) mixOffP100.addEventListener('click', () => setMixOffset(mixOffsetMs + 100));

  stopAllBtn.addEventListener('click', stopAllAudio);

  paraInput.addEventListener('input', () => {
    localStorage.setItem(draftStorageKey(), paraInput.value);
    updateTransferFrameBadges();
  });

  checkParaBtn.addEventListener('click', () => {
    const item = DATA[idx];
    const mItem = getActiveMacroItem();
    const rounds = getCompRounds(mItem);
    const curRound = rounds[Math.min(compRoundIdx, rounds.length - 1)];
    const opts = studyMode === 'macro'
      ? {
          macroTask,
          frames: mItem?.macro?.frames || [],
          sourceIds: mItem?.sourceIds || [],
          isShortRound: Boolean(curRound && curRound.sec > 0 && curRound.sec <= 15)
        }
      : {};
    const res = window.PARAPHRASE_CHECKER?.check(idx, paraInput.value, item.sentence, opts);
    if (!res || res.empty) {
      paraFeedback.hidden = false;
      paraFeedback.className = 'feedback-box warn';
      paraFeedback.textContent = '请先输入你的英文造句再批改。';
      return;
    }
    paraFeedback.hidden = false;
    paraFeedback.className = `feedback-box ${res.level}`;
    const lines = [];
    if (res.hit.length) lines.push(`<li><strong>${studyMode === 'macro' && macroTask === 'transfer' ? '模具命中' : '已覆盖语义'}：</strong>${res.hit.join('、')}</li>`);
    if (res.miss.length) lines.push(`<li><strong>${studyMode === 'macro' && macroTask === 'transfer' ? '待尝试模具' : '可能漏掉的语义'}：</strong>${res.miss.join('、')}</li>`);
    res.issues.forEach((msg) => lines.push(`<li>${msg}</li>`));
    res.tips.forEach((msg) => lines.push(`<li>${msg}</li>`));
    if (!(studyMode === 'macro' && macroTask === 'transfer')) {
      lines.push(`<li><strong>转述原创度：</strong>${res.copyRatio}%（未直接照搬原词的比例）</li>`);
    }
    paraFeedback.innerHTML = `<strong>${res.verdict}</strong><ul class="fb-list">${lines.join('')}</ul>`;
  });

  const DEFAULT_GEMINI_MODELS = ['gemini-flash-latest', 'gemini-pro-latest', 'gemini-3.8-flash', 'gemini-3.5-flash-lite'];
  const DEFAULT_OPENAI_MODELS = ['gpt-4o', 'gpt-4o-mini', 'deepseek-chat'];

  function populateModelSelect(list, currentVal = '') {
    if (!aiModelSelect) return;
    const merged = [...new Set((list || []).filter(Boolean))];
    aiModelSelect.innerHTML = '';
    const ph = document.createElement('option');
    ph.value = '';
    ph.textContent = `-- 点此选择模型（共 ${merged.length} 个）--`;
    aiModelSelect.appendChild(ph);
    merged.forEach((m) => {
      const opt = document.createElement('option');
      opt.value = m;
      opt.textContent = m;
      aiModelSelect.appendChild(opt);
    });
    aiModelSelect.value = merged.includes(currentVal) ? currentVal : '';
  }

  if (aiModelSelect) {
    aiModelSelect.addEventListener('change', () => {
      if (aiModelSelect.value) aiModel.value = aiModelSelect.value;
    });
  }

  function loadAiConfig() {
    const cfg = JSON.parse(localStorage.getItem('tree_story_ai_cfg') || '{}');
    const provider = cfg.provider || 'gemini';
    aiProvider.value = provider;
    aiUrlWrap.hidden = provider !== 'openai';
    const savedModel = cfg.model;
    aiModel.value = savedModel || (provider === 'gemini' ? 'gemini-flash-latest' : 'gpt-4o-mini');
    populateModelSelect(provider === 'gemini' ? DEFAULT_GEMINI_MODELS : DEFAULT_OPENAI_MODELS, aiModel.value);
    aiBaseUrl.value = cfg.baseUrl || 'https://api.openai.com/v1';
    aiKeyInput.value = cfg.apiKey || '';
    return {
      provider,
      model: aiModel.value.trim(),
      baseUrl: aiBaseUrl.value.trim(),
      apiKey: aiKeyInput.value.trim()
    };
  }
  loadAiConfig();

  aiProvider.addEventListener('change', () => {
    const p = aiProvider.value;
    aiUrlWrap.hidden = p !== 'openai';
    aiModel.value = p === 'gemini' ? 'gemini-flash-latest' : 'gpt-4o-mini';
    populateModelSelect(p === 'gemini' ? DEFAULT_GEMINI_MODELS : DEFAULT_OPENAI_MODELS, aiModel.value);
    if (aiModelsStatus) aiModelsStatus.textContent = '';
  });

  if (fetchModelsBtn) {
    fetchModelsBtn.addEventListener('click', async () => {
      const apiKey = aiKeyInput.value.trim();
      const provider = aiProvider.value;
      const baseUrl = aiBaseUrl.value.trim();
      if (!apiKey) {
        if (aiModelsStatus) aiModelsStatus.textContent = '请先粘贴你的 API Key，再拉取可用模型。';
        return;
      }
      fetchModelsBtn.disabled = true;
      fetchModelsBtn.textContent = '🔄 拉取中...';
      if (aiModelsStatus) aiModelsStatus.textContent = '正在向官方接口查询当前 Key 可用的模型...';
      try {
        const models = await window.PARAPHRASE_CHECKER.listModels({ provider, baseUrl, apiKey });
        if (!models.length) {
          if (aiModelsStatus) aiModelsStatus.textContent = '未查到可用模型，请检查 Key 或 Base URL。';
          return;
        }
        const pinned = provider === 'gemini' ? ['gemini-flash-latest', 'gemini-pro-latest'] : [];
        const merged = [...new Set([...pinned, ...models])];
        populateModelSelect(merged, aiModel.value.trim());
        const preview = merged.slice(0, 5).join('、');
        if (aiModelsStatus) aiModelsStatus.textContent = `✓ 已拉取 ${merged.length} 个可用模型（前排：${preview}），请在上方「快捷选模型」下拉框直接点选，再点「保存配置」。`;
        if (aiModelSelect) aiModelSelect.focus();
      } catch (err) {
        if (aiModelsStatus) aiModelsStatus.textContent = `拉取失败：${err.message}`;
      } finally {
        fetchModelsBtn.disabled = false;
        fetchModelsBtn.textContent = '🔄 拉取可用模型';
      }
    });
  }

  aiConfigBtn.addEventListener('click', () => {
    aiConfigBox.hidden = !aiConfigBox.hidden;
  });

  saveAiCfgBtn.addEventListener('click', () => {
    const cfg = {
      provider: aiProvider.value,
      model: aiModel.value.trim(),
      baseUrl: aiBaseUrl.value.trim(),
      apiKey: aiKeyInput.value.trim()
    };
    localStorage.setItem('tree_story_ai_cfg', JSON.stringify(cfg));
    aiConfigBox.hidden = true;
    paraFeedback.hidden = false;
    paraFeedback.className = 'feedback-box ok';
    paraFeedback.textContent = cfg.apiKey ? '✓ AI 配置已保存到本地浏览器，现在可以点“🤖 AI 老师精批”了。' : '已保存（尚未填写 API Key）。';
  });

  clearAiCfgBtn.addEventListener('click', () => {
    localStorage.removeItem('tree_story_ai_cfg');
    aiKeyInput.value = '';
    paraFeedback.hidden = false;
    paraFeedback.className = 'feedback-box warn';
    paraFeedback.textContent = '已清除本地保存的 API Key。';
  });

  aiCheckBtn.addEventListener('click', async () => {
    const userText = paraInput.value.trim();
    if (!userText) {
      paraFeedback.hidden = false;
      paraFeedback.className = 'feedback-box warn';
      paraFeedback.textContent = '请先输入你的英文造句再批改。';
      return;
    }
    const provider = aiProvider.value || 'gemini';
    const model = aiModel.value.trim() || (provider === 'gemini' ? 'gemini-flash-latest' : 'gpt-4o-mini');
    const baseUrl = aiBaseUrl.value.trim() || 'https://api.openai.com/v1';
    const apiKey = aiKeyInput.value.trim();
    const cfg = { provider, model, baseUrl, apiKey };
    if (!cfg.apiKey) {
      aiConfigBox.hidden = false;
      paraFeedback.hidden = false;
      paraFeedback.className = 'feedback-box warn';
      paraFeedback.textContent = '请先在下方填写你自己的 API Key 并点“保存配置”（仅存本地浏览器）。';
      return;
    }
    // Auto-persist selected model/provider so users don't forget to click Save
    localStorage.setItem('tree_story_ai_cfg', JSON.stringify(cfg));

    const item = DATA[idx];
    const startedAt = Date.now();
    let gotFirstChunk = false;
    let replyDiv = null;
    let waitTimer = 0;

    aiCheckBtn.disabled = true;
    aiCheckBtn.textContent = '🤖 批改中...';
    paraFeedback.hidden = false;
    paraFeedback.className = 'feedback-box ok';
    paraFeedback.textContent = `正在请求 AI 老师精批（${model}）… 已耗时 0s`;
    waitTimer = setInterval(() => {
      if (gotFirstChunk) return;
      const secs = Math.floor((Date.now() - startedAt) / 1000);
      paraFeedback.textContent = `正在请求 AI 老师精批（${model}）… 已耗时 ${secs}s`;
    }, 1000);

    try {
      const mItem = getActiveMacroItem();
      const isTransfer = studyMode === 'macro' && macroTask === 'transfer';
      const reply = await window.PARAPHRASE_CHECKER.checkWithAI({
        origSentence: item.sentence,
        intentZh: isTransfer && mItem?.macro?.transfer ? mItem.macro.transfer.promptZh : item.paraphrase.promptZh,
        userText,
        mode: studyMode,
        macroTask: studyMode === 'macro' ? macroTask : 'retell',
        targetFrames: studyMode === 'macro' && mItem?.macro ? mItem.macro.frames : [],
        transferPrompt: isTransfer && mItem?.macro?.transfer ? mItem.macro.transfer.promptZh : '',
        onChunk: (acc) => {
          if (!gotFirstChunk) {
            gotFirstChunk = true;
            clearInterval(waitTimer);
            waitTimer = 0;
            paraFeedback.innerHTML = '<strong>🤖 AI 老师点评（生成中…）：</strong><div class="ai-reply"></div>';
            replyDiv = paraFeedback.querySelector('.ai-reply');
          }
          if (replyDiv) replyDiv.textContent = acc;
        },
        ...cfg
      });
      const totalSec = ((Date.now() - startedAt) / 1000).toFixed(1);
      paraFeedback.className = 'feedback-box ok';
      paraFeedback.innerHTML = `<strong>🤖 AI 老师点评（${model} · 用时 ${totalSec}s）：</strong><div class="ai-reply"></div>`;
      paraFeedback.querySelector('.ai-reply').textContent = reply;
    } catch (err) {
      paraFeedback.className = 'feedback-box warn';
      paraFeedback.textContent = `AI 批改失败：${err.message}`;
    } finally {
      if (waitTimer) clearInterval(waitTimer);
      aiCheckBtn.disabled = false;
      aiCheckBtn.textContent = '🤖 AI 老师精批';
    }
  });

  saveParaBtn.addEventListener('click', () => {
    const text = paraInput.value.trim();
    if (!text) {
      paraSavedMsg.textContent = '请先写下你的造句再保存。';
      return;
    }
    const item = DATA[idx];
    const mItem = getActiveMacroItem();
    const isTransfer = studyMode === 'macro' && macroTask === 'transfer';
    const sk = savedKeyForCurrent();
    savedMap[sk] = {
      id: idx,
      entryKey: sk,
      task: isTransfer ? 'transfer' : 'retell',
      tag: isTransfer ? '跨话题迁移' : '',
      chapter: item.chapter,
      orig: isTransfer && mItem?.macro?.transfer
        ? `迁移题：${mItem.macro.transfer.promptZh}`
        : item.sentence,
      mine: text,
      savedAt: new Date().toLocaleString()
    };
    localStorage.setItem('tree_story_saved', JSON.stringify(savedMap));
    updateNotebookCount();
    populateSelect();
    paraSavedMsg.textContent = `✓ 已保存${isTransfer ? '（跨话题迁移，不会覆盖本章复述）' : ''}！现在造句本共有 ${Object.keys(savedMap).length} 条（点顶部“我的造句本”可随时回顾）。`;
  });

  showParaBtn.addEventListener('click', () => {
    paraSample.hidden = !paraSample.hidden;
  });

  markDoneBtn.addEventListener('click', () => {
    if (doneSet.has(idx)) doneSet.delete(idx);
    else doneSet.add(idx);
    localStorage.setItem('tree_story_done', JSON.stringify([...doneSet]));
    populateSelect();
    markDoneBtn.textContent = doneSet.has(idx) ? '✓ 已标记掌握（点此取消）' : '✓ 标记本句已掌握';
  });

  function sortNotebookEntries() {
    return Object.values(savedMap).sort((a, b) => {
      const d = (Number(a.id) || 0) - (Number(b.id) || 0);
      if (d !== 0) return d;
      return (a.task === 'transfer' ? 1 : 0) - (b.task === 'transfer' ? 1 : 0);
    });
  }

  function renderNotebook() {
    const entries = sortNotebookEntries();
    notebookList.innerHTML = '';
    if (!entries.length) {
      notebookList.innerHTML = '<p class="sub-desc">还没有保存任何造句。在每句第 4 步写好并点击“💾 保存这句造句”后，就会出现在这里供回顾。</p>';
      return;
    }
    entries.forEach((entry) => {
      const div = document.createElement('div');
      div.className = 'nb-item';
      const tagHtml = entry.tag ? `<span class="nb-tag">${entry.tag}</span>` : '';
      div.innerHTML = `
        <div class="nb-meta">
          <span>#${Number(entry.id) + 1} · ${entry.chapter}${tagHtml} · 保存于 ${entry.savedAt}</span>
          <button class="btn tiny jump-btn" type="button">跳转修改</button>
        </div>
        <p class="nb-mine">${entry.mine}</p>
        <p class="nb-orig">${entry.task === 'transfer' ? entry.orig : `原句：${entry.orig}`}</p>
      `;
      div.querySelector('.jump-btn').addEventListener('click', () => {
        idx = Number(entry.id) || 0;
        if (entry.task === 'transfer') {
          studyMode = 'macro';
          localStorage.setItem('tree_story_mode', 'macro');
          macroTask = 'transfer';
        } else {
          macroTask = 'retell';
        }
        notebookModal.hidden = true;
        render();
      });
      notebookList.appendChild(div);
    });
  }

  notebookBtn.addEventListener('click', () => {
    renderNotebook();
    notebookModal.hidden = false;
  });

  closeNbBtn.addEventListener('click', () => { notebookModal.hidden = true; });
  notebookModal.addEventListener('click', (e) => {
    if (e.target === notebookModal) notebookModal.hidden = true;
  });

  copyAllBtn.addEventListener('click', async () => {
    const entries = sortNotebookEntries();
    if (!entries.length) return;
    const md = entries.map((e) => {
      const label = e.tag ? ` [${e.tag}]` : '';
      const origLabel = e.task === 'transfer' ? e.orig : `原句：${e.orig}`;
      return `### #${Number(e.id) + 1} ${e.chapter}${label}\n- 我的造句：${e.mine}\n- ${origLabel}`;
    }).join('\n\n');
    try {
      await navigator.clipboard.writeText(md);
      copyAllBtn.textContent = '✓ 已复制 Markdown';
      setTimeout(() => { copyAllBtn.textContent = '📋 复制全部造句'; }, 2000);
    } catch {}
  });

  prevBtn.addEventListener('click', () => { if (idx > 0) { idx -= 1; render(); } });
  nextBtn.addEventListener('click', () => { if (idx < DATA.length - 1) { idx += 1; render(); } });
  beatSelect.addEventListener('change', () => { idx = Number(beatSelect.value); render(); });

  render();
})();
