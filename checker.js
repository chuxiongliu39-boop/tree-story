(() => {
  // Core semantic checkpoints per sentence (id 0..20)
  const CONCEPTS = {
    0: [
      { label: '外部世界/日常之外', keys: ['world', 'outside', 'routine', 'beyond', 'around', 'out there', 'surroundings'] },
      { label: '自己原本碰不到/体验不到', keys: ['myself', 'alone', 'own', 'experience', 'reach', 'never', 'could'] }
    ],
    1: [
      { label: '群山环绕', keys: ['mountain', 'mountains', 'hill', 'surround', 'around', 'landscape', 'tall'] },
      { label: '被困住/失去自由', keys: ['cage', 'trap', 'prison', 'wall', 'freedom', 'free', 'block', 'limit', 'stuck'] }
    ],
    2: [
      { label: '沉浸自然/户外', keys: ['nature', 'outdoor', 'outdoors', 'outside', 'immersion', 'wild', 'time'] },
      { label: '促进创造力', keys: ['creativity', 'creative', 'imagination', 'imagine', 'connection', 'tie', 'link', 'help'] }
    ],
    3: [
      { label: '自然巨大 vs 孩子渺小', keys: ['dwarf', 'tiny', 'small', 'huge', 'vast', 'massive', 'giant', 'nature', 'forest'] },
      { label: '属于整体的一部分', keys: ['part', 'whole', 'belong', 'blend', 'fit'] }
    ],
    4: [
      { label: '逐渐意识到', keys: ['creeping', 'realize', 'realization', 'gradual', 'slowly', 'notice', 'little by little'] },
      { label: '旅程中的忧伤', keys: ['melancholic', 'melancholy', 'sad', 'sadness', 'journey', 'trip', 'adventure'] }
    ],
    5: [
      { label: '养育/塑造', keys: ['sustain', 'shape', 'feed', 'support', 'grow', 'form', 'nurture'] },
      { label: '冷漠/不在乎', keys: ['indifferent', 'care', 'regard', 'cold', 'unconcerned', 'neutral'] }
    ],
    6: [
      { label: '任凭摆布/无力控制', keys: ['mercy', 'helpless', 'control', 'powerless', 'vulnerable'] },
      { label: '不顾及人类', keys: ['regard', 'care', 'attention', 'ecosystem', 'environment', 'species', 'human'] }
    ],
    7: [
      { label: '伤害与益处并存', keys: ['hurt', 'harm', 'danger', 'benefit', 'reward', 'good', 'heal'] },
      { label: '互相包含/缺一不可', keys: ['inclusive', 'inseparable', 'without', 'together', 'depend', 'both'] }
    ],
    8: [
      { label: '把对立概念等同', keys: ['oxymoron', 'paradox', 'equate', 'pair', 'opposite', 'same', 'link', 'treat'] },
      { label: '危险与治愈', keys: ['danger', 'risk', 'threat', 'heal', 'healing'] }
    ],
    9: [
      { label: '突然撞上现实的冲击', keys: ['slap', 'hit', 'shock', 'confront', 'wake', 'jarring', 'hard'] },
      { label: '城市化/非魔法世界', keys: ['urban', 'city', 'town', 'reality', 'real', 'modern', 'magic'] }
    ],
    10: [
      { label: '旧时代的残留/回声', keys: ['echo', 'trace', 'reminder', 'leftover', 'past', 'older', 'magical'] },
      { label: '城市没有容身之处', keys: ['place', 'room', 'space', 'city', 'no'] }
    ],
    11: [
      { label: '被结构/规则困住', keys: ['stuck', 'trap', 'box', 'framework', 'system', 'rule', 'rigid'] },
      { label: '连喜好/渴望都被规定', keys: ['dictate', 'tell', 'long', 'want', 'desire', 'enjoy', 'live'] }
    ],
    12: [
      { label: '曾经辉煌的魔法居所', keys: ['habitation', 'home', 'building', 'place', 'sanctuary', 'ruin', 'magic', 'great'] },
      { label: '摇摇欲坠/快撑不住', keys: ['fragile', 'leg', 'barely', 'hold', 'collapse', 'worn'] }
    ],
    13: [
      { label: '变暗/失去灵魂', keys: ['dark', 'soulless', 'spirit', 'bleak'] },
      { label: '与当代进步观相反', keys: ['opposite', 'flip', 'progress', 'modern', 'contemporary', 'industry', 'technology'] }
    ],
    14: [
      { label: '偏离自然', keys: ['stray', 'away', 'drift', 'disconnect', 'nature', 'lose'] },
      { label: '失去人性与根源', keys: ['humanity', 'human', 'root', 'roots', 'ourselves'] }
    ],
    15: [
      { label: '梦境里的鲜活对比', keys: ['headspace', 'dream', 'imagination', 'vibrant', 'colorful', 'bright', 'vivid'] },
      { label: '现实中破旧/脏乱', keys: ['underwhelming', 'trash', 'litter', 'dull', 'messy', 'real', 'dirty'] }
    ],
    16: [
      { label: '非结构化/无预设规则', keys: ['unstructured', 'open', 'label', 'preset', 'rule', 'magic'] },
      { label: '自己填入意义', keys: ['fill', 'meaning', 'invent', 'create', 'own'] }
    ],
    17: [
      { label: '专注喜悦与惊奇', keys: ['fixate', 'focus', 'zoom', 'joy', 'wonder', 'excite', 'fun'] },
      { label: '忽略限制/扫兴的部分', keys: ['omit', 'ignore', 'leave', 'skip', 'limit', 'spoil', 'ruin'] }
    ],
    18: [
      { label: '不在真实野外', keys: ['woods', 'outside', 'outdoor', 'indoor', 'screen'] },
      { label: '被树枝划伤/看脚下', keys: ['scratch', 'scrape', 'branch', 'stick', 'footing', 'step', 'climb'] }
    ],
    19: [
      { label: '木棍激发想象', keys: ['stick', 'challenge', 'force', 'push', 'imagine', 'creative', 'metaphor'] },
      { label: '宝剑替你做好了设计', keys: ['sword', 'already', 'done', 'design', 'limit', 'take away'] }
    ],
    20: [
      { label: '不是玩具/表面物体的问题', keys: ['matter', 'issue', 'stick', 'sword', 'not'] },
      { label: '真实世界 vs 投影 & 自由', keys: ['world', 'reality', 'projection', 'copy', 'simulation', 'freedom', 'free'] }
    ]
  };

  // Common learner spelling mistakes & general vocabulary
  const TYPO_FIXES = {
    exprience: 'experience',
    experiance: 'experience',
    cloudnt: "couldn't",
    "cloudn't": "couldn't",
    culdnt: "couldn't",
    recieve: 'receive',
    seperate: 'separate',
    definately: 'definitely',
    occured: 'occurred',
    untill: 'until',
    thier: 'their',
    teh: 'the',
    becuase: 'because',
    beacuse: 'because',
    wich: 'which',
    woudl: 'would',
    shoudl: 'should',
    coudl: 'could',
    enviroment: 'environment',
    imporant: 'important',
    diffrent: 'different',
    freedon: 'freedom',
    imagintion: 'imagination',
    natur: 'nature',
    progres: 'progress',
    realty: 'reality'
  };

  const COMMON_WORDS = new Set((
    "a about above across after again against all almost alone along already also although always am among an and another any anyone anything anywhere are around as at away back be became because become been before began begin behind being below beside best better between beyond big both bring brought build built but by call came can cannot cant could couldnt couldn't day days deep did didnt didn't do does doesnt doesn't doing done down during each early earth easy else end enough even ever every everyone everything everywhere except experience experiences face fact fall far feel feeling felt few fill filled find finding first for forest forests form found free freedom from full fun further get gets getting give given gives go goes going gone good got great grow growing had has have having he head hear heard heart help helps her here herself high him himself his hold holding home house how however human humanity i idea ideas if imagine imagination immediate in into is isnt isn't it its itself journey just keep keeping kept kids kind know knowing known landscape landscapes large last later learn learned least leave leaving less let lets life like likely limit limits little live lived lives living long look looking lost lot made make makes making many matter may maybe me mean meaning means meant memory might mind mine modern more most move moved much must my myself natural nature near nearly need needed needs never new next no none nor not nothing now of off often old older on once one only open or other others our ours ourselves out outside over own page part parts past people perhaps place places play played playing point possible possibly power pretty progress project projection put quite real reality realize realization really reason right room root roots rule rules same saw say says scene scenes screen see seem seems seen sense set several shape shapes share shares she should shouldnt shouldn't show showed shown shows side simple simply since small so some someone something sometimes soon soul soulless space speak stand standing start started state stay still stick sticks story strange stray straying street strong structure structured stuck such suddenly support suppose sure sustain sustaining take taken takes taking tell tells than that the their them themselves then there these they thing things think thinking this those though thought through time to today together told too took touch toward towards town trap trapped tree trees tried try trying turn turned under understand understood until up upon us use used using usually very view vibrant walk walking wall walls want wanted wants was watch watching way ways we well were what whatever when where whereas whether which while who whole wholly whose why wide wider wild will with within without wonder wood woods word words work world worlds would wouldnt wouldn't write writer wrong year years yet you young your yours yourself"
  ).split(/\s+/));

  // Add all vocabulary from SENTENCE_DATA so valid essay words are recognized
  function buildVocab() {
    const vocab = new Set(COMMON_WORDS);
    (window.SENTENCE_DATA || []).forEach((item) => {
      const text = `${item.sentence} ${item.paraphrase?.sample || ''} ${(item.paraphrase?.starters || []).join(' ')}`;
      text.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z'\s]/g, ' ').split(/\s+/).forEach((w) => {
        if (w) vocab.add(w);
      });
    });
    return vocab;
  }

  function editDistance(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 99;
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        dp[i][j] = a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
    return dp[a.length][b.length];
  }

  function checkParaphrase(beatId, input, origSentence) {
    const raw = (input || '').trim();
    if (!raw) return { empty: true };

    const vocab = buildVocab();
    const low = raw.toLowerCase().replace(/[’']/g, "'");
    const words = low.replace(/[^a-z'\s]/g, ' ').trim().split(/\s+/).filter(Boolean);

    const issues = [];
    const tips = [];

    // 1. Spell check
    const typos = [];
    words.forEach((w) => {
      const clean = w.replace(/^'+|'+$/g, '');
      if (!clean || clean.length <= 2) return;
      if (TYPO_FIXES[clean]) {
        typos.push(`<code>${clean}</code> → <strong>${TYPO_FIXES[clean]}</strong>`);
        return;
      }
      if (!vocab.has(clean) && !vocab.has(clean.replace(/s$|ed$|ing$/, ''))) {
        let best = null;
        let bestD = 3;
        for (const v of vocab) {
          if (Math.abs(v.length - clean.length) > 2) continue;
          const d = editDistance(clean, v);
          if (d < bestD) { bestD = d; best = v; }
        }
        if (best) typos.push(`<code>${clean}</code> 疑似拼写有误，建议检查是否为 <strong>${best}</strong>`);
      }
    });
    if (typos.length) issues.push(`拼写问题：${[...new Set(typos)].join('；')}`);

    // 2. Grammar & collocation heuristics
    if (/\bget\s+myself\s+to\b/i.test(raw)) {
      issues.push('搭配建议：<code>get myself to ...</code> 通常表示“好不容易逼自己去做某事”；想表达“有机会体验到”，直接用 <strong>get to experience / have the chance to experience</strong> 更自然。');
    }
    if (/\bperhaps\b.*\b(couldn't|could not|can't|cannot)\b/i.test(raw) && !/\bperhaps\s+i\b/i.test(raw)) {
      tips.push('语序微调：<code>I perhaps couldn\'t</code> 口语里更常说 <strong>perhaps I couldn\'t</strong> 或 <strong>I might not be able to</strong>。');
    }
    if (/\bi\b/.test(raw)) {
      issues.push('大小写：英文中独立人称代词 <code>I</code> 需要始终大写。');
    }
    if (/\bthere\s+(have|has)\b/i.test(raw)) {
      issues.push('语法问题：英文“存在/有”用 <strong>there is / there are</strong>，不要用 <code>there have/has</code>。');
    }
    if (/\bmore\s+(better|easier|bigger|smaller|faster)\b/i.test(raw)) {
      issues.push('语法问题：比较级不要叠加 <code>more</code>（如直接用 <code>better</code>）。');
    }
    if (!/[.!?]$/.test(raw)) {
      tips.push('标点：句末记得加上句号 <code>.</code>。');
    }

    // 3. Semantic concept coverage
    const concepts = CONCEPTS[beatId] || [];
    const hit = [];
    const miss = [];
    concepts.forEach((c) => {
      const ok = c.keys.some((k) => low.includes(k));
      if (ok) hit.push(c.label);
      else miss.push(c.label);
    });

    // 4. Originality vs verbatim copy
    const origWords = new Set(origSentence.toLowerCase().replace(/[^a-z'\s]/g, ' ').split(/\s+/).filter((w) => w.length > 3));
    const userContentWords = words.filter((w) => w.length > 3);
    const overlap = userContentWords.filter((w) => origWords.has(w)).length;
    const copyRatio = userContentWords.length ? overlap / userContentWords.length : 0;

    if (words.length < 5) {
      issues.push('句子太短：建议尽量写成完整的英文句子，而不只是单词。');
    } else if (copyRatio > 0.78) {
      tips.push('转述度提醒：当前用词和原句重合度较高，可以试着换几个动词或句型（比如用自己的说法替换原词）。');
    }

    let verdict = '👍 意思基本到位，可以继续打磨！';
    let level = 'ok';
    if (issues.length > 0 || miss.length === concepts.length) {
      verdict = '🛠 发现几处可以修改的地方：';
      level = 'warn';
    } else if (miss.length === 0 && tips.length === 0) {
      verdict = '🌟 很棒！语义完整、拼写和表达都很自然，可以点“保存这句造句”存进回顾本了！';
      level = 'great';
    }

    return { empty: false, verdict, level, hit, miss, issues, tips, copyRatio: Math.round((1 - copyRatio) * 100) };
  }

  async function checkWithAI({ origSentence, intentZh, userText, mode = 'micro', provider, model, baseUrl, apiKey }) {
    const prompt = mode === 'macro'
      ? [
          '你是一位注重「大局观和流畅表达」的英语母语口语教练，用自然、直接、鼓励式的中文聊天点评（不要客服腔，不要使用 ** 星号等 Markdown 符号）。',
          '当前是【宏观大面模式】：学生听完一整段英文后，用自己的话抓大意、讲逻辑。',
          `原段内容（仅供参考大意，完全不需要逐词贴合）：${origSentence}`,
          `任务提示：${intentZh}`,
          `学生的宏观复述：${userText}`,
          '宏观模式点评原则（非常重要）：',
          '- 重点看三件事：① 核心观点抓准了吗？② 逻辑顺畅、听得懂吗？③ 像不像真人在聊一个观点？',
          '- 刻意忽略细枝末节：轻微的冠词/介词/单复数小瑕疵只要完全不影响理解，就不要揪着不放，也不要因为学生省略了原文的修饰细节而扣分。',
          '- 只要大意对、逻辑顺（≥8分），直接大方肯定，帮学生建立“我能用英语讲清一整段想法”的信心。',
          '请按简洁的 3 行输出：',
          '1. 大意与流畅度（1-10分 + 一句大白话评价主旨抓得准不准、听起来顺不顺）',
          '2. 逻辑/表达亮点或唯一最值得改的地方（最多 1 点；已经很顺就直接夸）',
          '3. 母语者聊这个观点的自然总结版（2-3 句简短口语，方便学生吸收大框架）'
        ].join('\n')
      : [
          '你是一位真正懂口语的英语母语教练，像靠谱的朋友兼老师一样用自然、直接的中文聊天点评（不要客服腔，不要端着装严厉，也不要使用 ** 星号等 Markdown 符号）。',
          `原句（仅供参考语境，不是标准答案）：${origSentence}`,
          `想表达的意思：${intentZh}`,
          `学生的造句：${userText}`,
          '点评原则（非常重要）：',
          '- 严格区分「真错误」和「个人偏好」：只有语法、拼写、单复数、时态、介词真错，或英语里根本没这种说法（如把 "deep time" 当“很多时间”）才算问题。',
          '- 像 "outside my daily life"、"I get to..." 这类母语者天天用的自然表达，绝对不要硬扣“略显中式”的帽子，也不要拿它凑问题。',
          '- 如果学生这句已经很自然（≥9分），直接肯定它，问题栏直接写“无明显问题，可以直接说出口”，不要硬挑刺。',
          '- 前后一致：不要批评某个词不好，结果自己在改写里又用了同一个词。',
          '- 贴近真实口语：优先给普通人聊天真会说出口的句子，别硬塞书面大词。',
          '- 有必要时顺手点一下「语感/语气差异」（比如正式 vs 口语、更柔和 vs 更有画面感）。',
          '请按简洁好读的 4 行输出：',
          '1. 总评（1-10分 + 一句大白话，说清意思到没到位、开口自不自然）',
          '2. 真问题（只列必须改的硬伤；没有就直接说没有）',
          '3. 换个说法（最多给 1-2 个母语者常用的自然说法；原句已经很好时就当拓展表达，不否定原句）',
          '4. 下次开口小贴士（一句最值得记住的表达或语感提醒）'
        ].join('\n');

    if (provider === 'gemini') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model || 'gemini-3.5-flash-lite')}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || '未返回内容';
    }

    const endpoint = `${(baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '')}/chat/completions`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: model || 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.4
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
    return data?.choices?.[0]?.message?.content || '未返回内容';
  }

  window.PARAPHRASE_CHECKER = { check: checkParaphrase, checkWithAI };
})();
