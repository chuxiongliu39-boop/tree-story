(() => {
  const DATA = window.SENTENCE_DATA || [];
  const savedIdx = Number(localStorage.getItem('tree_story_idx') || '0');
  let idx = Number.isFinite(savedIdx) ? Math.max(0, Math.min(DATA.length - 1, savedIdx)) : 0;
  const savedRate = Number(localStorage.getItem('tree_story_rate') || '0.9');
  let rate = [0.75, 0.8, 0.85, 0.9, 0.95, 1].includes(savedRate) ? savedRate : 0.9;
  let looping = false;
  let revealed = false;
  let origAudio = null;
  let myAudioUrl = null;
  let myAudio = null;
  let mediaRecorder = null;
  let recChunks = [];
  let isRecording = false;
  let isComparing = false;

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
  const origSentence = el('orig-sentence');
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
  const playCompareBtn = el('play-compare-btn');
  const stopAllBtn = el('stop-all-btn');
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
    playCompareBtn.textContent = isComparing ? '⏹ 停止对比' : '⇄ 原声 → 我的';
    stopAllBtn.disabled = !(origPlaying || minePlaying || isComparing);
  }

  function stopAllAudio() {
    isComparing = false;
    if (origAudio) { origAudio.pause(); origAudio.currentTime = 0; }
    if (myAudio) { myAudio.pause(); myAudio.currentTime = 0; }
    updateAudioButtons();
  }

  function updateNotebookCount() {
    const count = Object.keys(savedMap).length;
    notebookBtn.textContent = `📖 我的造句本 (${count})`;
  }

  function populateSelect() {
    beatSelect.innerHTML = '';
    DATA.forEach((item, i) => {
      const opt = document.createElement('option');
      opt.value = String(i);
      const mark = doneSet.has(i) ? '✓ ' : (savedMap[i] ? '★ ' : '');
      opt.textContent = `${mark}${i + 1}/21 · ${item.chapter}`;
      beatSelect.appendChild(opt);
    });
    beatSelect.value = String(idx);
  }

  function render() {
    const item = DATA[idx];
    if (!item) return;
    localStorage.setItem('tree_story_idx', String(idx));
    revealed = false;
    stopAllAudio();
    populateSelect();
    updateNotebookCount();

    chapterTag.textContent = `${item.chapter} · ${idx + 1}/21`;
    prevBtn.disabled = idx === 0;
    nextBtn.disabled = idx === DATA.length - 1;

    // Step 1
    origSentence.textContent = item.sentence;
    origSentence.className = revealed ? 'orig-text' : 'orig-text hidden-blur';
    revealBtn.textContent = revealed ? '🙈 隐藏原文' : '👁 显示原文';

    // Step 2 (collapsed by default)
    chunksList.innerHTML = '';
    item.chunks.forEach((c) => {
      const row = document.createElement('div');
      row.className = 'chunk-row';
      row.innerHTML = `<span class="chunk-role">${c.role}</span><span class="chunk-en">${c.en}</span><span class="chunk-zh">${c.zh}</span>`;
      chunksList.appendChild(row);
    });
    document.querySelectorAll('.panel.collapsible').forEach((panel) => {
      panel.classList.add('collapsed');
      const btn = panel.querySelector('.toggle-btn');
      if (btn) btn.textContent = '展开';
    });

    // Step 3
    recallHintZh.textContent = `意思提示：${item.recall.hintZh}`;
    recallFrame.textContent = `${item.recall.before}[ ______ ]${item.recall.after}`;
    recallInput.value = '';
    recallFeedback.hidden = true;

    // Step 4
    if (myAudioUrl) { URL.revokeObjectURL(myAudioUrl); myAudioUrl = null; }
    playMineBtn.disabled = true;
    playCompareBtn.disabled = true;
    recStatus.textContent = '';
    updateAudioButtons();

    paraPrompt.textContent = item.paraphrase.promptZh;
    paraStarters.innerHTML = '';
    item.paraphrase.starters.forEach((s) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'starter-chip';
      chip.textContent = s;
      chip.addEventListener('click', () => {
        paraInput.value = s + ' ';
        paraInput.focus();
      });
      paraStarters.appendChild(chip);
    });
    paraInput.value = localStorage.getItem(`tree_para_${idx}`) || savedMap[idx]?.mine || '';
    paraFeedback.hidden = true;
    paraSavedMsg.textContent = savedMap[idx] ? `已保存过这句造句：${savedMap[idx].mine}` : '';
    paraSample.hidden = true;
    paraSample.textContent = `参考转述：${item.paraphrase.sample}`;
    markDoneBtn.textContent = doneSet.has(idx) ? '✓ 已标记掌握（点此取消）' : '✓ 标记本句已掌握';
  }

  function playOriginal(onEnded) {
    stopAllAudio();
    if (onEnded) isComparing = true;
    origAudio = new Audio(`audio/beat-${idx}.mp3?v=6`);
    origAudio.playbackRate = rate;
    origAudio.loop = looping && !onEnded;
    origAudio.addEventListener('ended', () => {
      if (onEnded && isComparing) {
        onEnded();
      } else {
        isComparing = false;
        updateAudioButtons();
      }
    });
    origAudio.play().then(() => {
      updateAudioButtons();
    }).catch(() => {
      isComparing = false;
      updateAudioButtons();
      recStatus.textContent = '音频播放被浏览器拦截，请再点一次播放按钮。';
    });
  }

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
      mediaRecorder.stop();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      recStatus.textContent = '当前浏览器不支持麦克风录音。';
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recChunks = [];
      mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) recChunks.push(e.data); };
      mediaRecorder.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        isRecording = false;
        recBtn.textContent = '🎙 重新录音';
        recBtn.classList.remove('recording');
        if (myAudioUrl) URL.revokeObjectURL(myAudioUrl);
        const blob = new Blob(recChunks, { type: mediaRecorder.mimeType || 'audio/webm' });
        myAudioUrl = URL.createObjectURL(blob);
        playMineBtn.disabled = false;
        playCompareBtn.disabled = false;
        recStatus.textContent = '录音已保存！点“听我的录音”或“原声 → 我的”直接对比。';
        updateAudioButtons();
      };
      mediaRecorder.start();
      isRecording = true;
      recBtn.textContent = '⏹ 停止录音';
      recBtn.classList.add('recording');
      recStatus.textContent = '正在录音，请开口复述这句话...';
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

  stopAllBtn.addEventListener('click', stopAllAudio);

  paraInput.addEventListener('input', () => {
    localStorage.setItem(`tree_para_${idx}`, paraInput.value);
  });

  checkParaBtn.addEventListener('click', () => {
    const item = DATA[idx];
    const res = window.PARAPHRASE_CHECKER?.check(idx, paraInput.value, item.sentence);
    if (!res || res.empty) {
      paraFeedback.hidden = false;
      paraFeedback.className = 'feedback-box warn';
      paraFeedback.textContent = '请先输入你的英文造句再批改。';
      return;
    }
    paraFeedback.hidden = false;
    paraFeedback.className = `feedback-box ${res.level}`;
    const lines = [];
    if (res.hit.length) lines.push(`<li><strong>已覆盖语义：</strong>${res.hit.join('、')}</li>`);
    if (res.miss.length) lines.push(`<li><strong>可能漏掉的语义：</strong>${res.miss.join('、')}</li>`);
    res.issues.forEach((msg) => lines.push(`<li>${msg}</li>`));
    res.tips.forEach((msg) => lines.push(`<li>${msg}</li>`));
    lines.push(`<li><strong>转述原创度：</strong>${res.copyRatio}%（未直接照搬原词的比例）</li>`);
    paraFeedback.innerHTML = `<strong>${res.verdict}</strong><ul class="fb-list">${lines.join('')}</ul>`;
  });

  function loadAiConfig() {
    const cfg = JSON.parse(localStorage.getItem('tree_story_ai_cfg') || '{}');
    const provider = cfg.provider || 'gemini';
    aiProvider.value = provider;
    aiUrlWrap.hidden = provider !== 'openai';
    const savedModel = cfg.model === 'gemini-2.5-flash' ? 'gemini-3.5-flash-lite' : cfg.model;
    aiModel.value = savedModel || (provider === 'gemini' ? 'gemini-3.5-flash-lite' : 'gpt-4o-mini');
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
    aiModel.value = p === 'gemini' ? 'gemini-3.5-flash-lite' : 'gpt-4o-mini';
  });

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
    const cfg = loadAiConfig();
    if (!cfg.apiKey) {
      aiConfigBox.hidden = false;
      paraFeedback.hidden = false;
      paraFeedback.className = 'feedback-box warn';
      paraFeedback.textContent = '请先在下方填写你自己的 API Key 并点“保存配置”（仅存本地浏览器）。';
      return;
    }
    const item = DATA[idx];
    aiCheckBtn.disabled = true;
    aiCheckBtn.textContent = '🤖 批改中...';
    paraFeedback.hidden = false;
    paraFeedback.className = 'feedback-box ok';
    paraFeedback.textContent = '正在请求 AI 老师逐句批改...';
    try {
      const reply = await window.PARAPHRASE_CHECKER.checkWithAI({
        origSentence: item.sentence,
        intentZh: item.paraphrase.promptZh,
        userText,
        ...cfg
      });
      paraFeedback.className = 'feedback-box ok';
      paraFeedback.innerHTML = '<strong>🤖 AI 老师点评：</strong><div class="ai-reply"></div>';
      paraFeedback.querySelector('.ai-reply').textContent = reply;
    } catch (err) {
      paraFeedback.className = 'feedback-box warn';
      paraFeedback.textContent = `AI 批改失败：${err.message}`;
    } finally {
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
    savedMap[idx] = {
      id: idx,
      chapter: item.chapter,
      orig: item.sentence,
      mine: text,
      savedAt: new Date().toLocaleString()
    };
    localStorage.setItem('tree_story_saved', JSON.stringify(savedMap));
    updateNotebookCount();
    populateSelect();
    paraSavedMsg.textContent = `✓ 已保存！现在造句本共有 ${Object.keys(savedMap).length} 句（点顶部“我的造句本”可随时回顾）。`;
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

  function renderNotebook() {
    const entries = Object.values(savedMap).sort((a, b) => a.id - b.id);
    notebookList.innerHTML = '';
    if (!entries.length) {
      notebookList.innerHTML = '<p class="sub-desc">还没有保存任何造句。在每句第 4 步写好并点击“💾 保存这句造句”后，就会出现在这里供回顾。</p>';
      return;
    }
    entries.forEach((entry) => {
      const div = document.createElement('div');
      div.className = 'nb-item';
      div.innerHTML = `
        <div class="nb-meta">
          <span>#${entry.id + 1} · ${entry.chapter} · 保存于 ${entry.savedAt}</span>
          <button class="btn tiny jump-btn" type="button">跳转修改</button>
        </div>
        <p class="nb-mine">${entry.mine}</p>
        <p class="nb-orig">原句：${entry.orig}</p>
      `;
      div.querySelector('.jump-btn').addEventListener('click', () => {
        idx = entry.id;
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
    const entries = Object.values(savedMap).sort((a, b) => a.id - b.id);
    if (!entries.length) return;
    const md = entries.map((e) => `### #${e.id + 1} ${e.chapter}\n- 我的造句：${e.mine}\n- 原句：${e.orig}`).join('\n\n');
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
