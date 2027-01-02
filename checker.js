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

  // Add all vocabulary from SENTENCE_DATA (including macro transfer/frames/oneLiner) so valid essay words are recognized
  function buildVocab() {
    const vocab = new Set(COMMON_WORDS);
    'song songs music guitar guitars solo solos practice practicing practiced scroll scrolling focus focused focusing habit habits tool tools skill skills brain speed rhythm groove timing melody language english writing reading video videos camera stage effort patience growth mistake mistakes failure convenience ownership agency craftsmanship friction efficiency attention honesty talent routine comfort zone curiosity metronome excuse excuses teacher raw voice clip clips script algorithm algorithms social feed feeds shortcut shortcuts template templates transcribe transcribing tab tabs ear ears instinct download downloading listening speaking fluency embarrassment discomfort awkward faster slowly daily quiet repetitive drilling effortless sudden genius glamorous artistry improvisation sloppy sharp sharpening invisible doomscrolling night tackle tackling phone'.split(/\s+/).forEach((w) => vocab.add(w));
    (window.SENTENCE_DATA || []).forEach((item) => {
      const m = item.macro || {};
      const mText = [
        m.oneLiner || '',
        (m.anchors || []).map((a) => a.en).join(' '),
        (m.frames || []).map((f) => `${f.pattern || ''} ${f.starter || ''} ${f.example || ''}`).join(' '),
        m.transfer?.sample || '',
        (m.transfer?.starters || []).join(' ')
      ].join(' ');
      const text = `${item.sentence} ${item.paraphrase?.sample || ''} ${(item.paraphrase?.starters || []).join(' ')} ${mText}`;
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

  function frameMatched(lowText, frame) {
    const keys = (frame && frame.matchKeys) || [];
    return keys.some((k) => lowText.includes(String(k).toLowerCase()));
  }

  function checkParaphrase(beatId, input, origSentence, opts = {}) {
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

    // 3. Macro Transfer mode: check target frame embedding instead of source CONCEPTS
    if (opts.macroTask === 'transfer') {
      const frames = opts.frames || [];
      const hit = [];
      const miss = [];
      frames.forEach((f) => {
        if (frameMatched(low, f)) hit.push(`已嵌入模具：${f.role}（${f.pattern}）`);
        else miss.push(`${f.role}（${f.pattern}）`);
      });
      if (words.length < 6) {
        issues.push('句子太短：建议尽量写成完整的英文句子，而不只是片段。');
      }
      if (frames.length && hit.length === 0) {
        tips.push('模具提醒：当前还没检测到本章目标句式骨架，可以试着套用上方任意一张模具卡再说一遍。');
      }
      let verdict = '👍 迁移表达很自然，可以再打磨一下张力！';
      let level = 'ok';
      if (issues.length > 0) {
        verdict = '🛠 发现几处可以修改的地方：';
        level = 'warn';
      } else if (hit.length > 0 && tips.length === 0) {
        verdict = '🌟 太棒了！你已经把原讲者的句式模具自然用到自己的故事里了！';
        level = 'great';
      }
      return { empty: false, verdict, level, hit, miss: hit.length ? [] : miss, issues, tips, copyRatio: 100 };
    }

    // 4. Semantic concept coverage (single sentence or aggregated macro chapter retell)
    const isMacroRetell = opts.macroTask === 'retell' && Array.isArray(opts.sourceIds) && opts.sourceIds.length > 0;
    const hit = [];
    const miss = [];
    if (isMacroRetell) {
      const perSent = opts.sourceIds.map((sid) => {
        const list = CONCEPTS[sid] || [];
        const covered = list.some((c) => c.keys.some((k) => low.includes(k)));
        const label = list.map((c) => c.label).join(' / ');
        return { sid, covered, label };
      });
      perSent.forEach((p) => {
        if (p.covered) hit.push(`句${(p.sid % 3) + 1}：${p.label}`);
        else if (opts.sourceIds.length <= 4 && !opts.isShortRound) miss.push(`句${(p.sid % 3) + 1}：${p.label}`);
      });
      if (opts.sourceIds.length > 4) {
        const ratio = Math.round((hit.length / Math.max(1, perSent.length)) * 100);
        hit.length = 0;
        hit.push(`覆盖全篇核心脉络 ${ratio}%`);
      }
    } else {
      const concepts = CONCEPTS[beatId] || [];
      concepts.forEach((c) => {
        const ok = c.keys.some((k) => low.includes(k));
        if (ok) hit.push(c.label);
        else miss.push(c.label);
      });
    }

    // 5. Originality vs verbatim copy
    const origWords = new Set(origSentence.toLowerCase().replace(/[^a-z'\s]/g, ' ').split(/\s+/).filter((w) => w.length > 3));
    const userContentWords = words.filter((w) => w.length > 3);
    const overlap = userContentWords.filter((w) => origWords.has(w)).length;
    const copyRatio = userContentWords.length ? overlap / userContentWords.length : 0;

    if (words.length < 5) {
      issues.push('句子太短：建议尽量写成完整的英文句子，而不只是单词。');
    } else if (!isMacroRetell && copyRatio > 0.78) {
      tips.push('转述度提醒：当前用词和原句重合度较高，可以试着换几个动词或句型（比如用自己的说法替换原词）。');
    }

    let verdict = '👍 意思基本到位，可以继续打磨！';
    let level = 'ok';
    const allMissed = !isMacroRetell && (CONCEPTS[beatId] || []).length > 0 && miss.length === (CONCEPTS[beatId] || []).length;
    if (issues.length > 0 || allMissed || (isMacroRetell && hit.length === 0)) {
      verdict = '🛠 发现几处可以修改的地方：';
      level = 'warn';
    } else if ((miss.length === 0 || opts.isShortRound) && tips.length === 0) {
      verdict = isMacroRetell
        ? '🌟 很棒！主旨脉络抓得很稳，可以直接点“AI 老师精批”看三档表达升级！'
        : '🌟 很棒！语义完整、拼写和表达都很自然，可以点“保存这句造句”存进回顾本了！';
      level = 'great';
    }

    return { empty: false, verdict, level, hit, miss, issues, tips, copyRatio: Math.round((1 - copyRatio) * 100) };
  }

  async function readSseLines(res, onDataLine) {
    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buf = '';
    while (true) {
      const { value, done } = await reader.read();
      if (value) buf += decoder.decode(value, { stream: true });
      const lines = buf.split(/\r?\n/);
      buf = lines.pop() || '';
      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('data:')) {
          const payload = trimmed.slice(5).trim();
          if (payload) onDataLine(payload);
        }
      }
      if (done) {
        const tail = (buf + decoder.decode()).trim();
        if (tail.startsWith('data:')) {
          const payload = tail.slice(5).trim();
          if (payload) onDataLine(payload);
        }
        break;
      }
    }
  }

  async function checkWithAI({ origSentence, intentZh, userText, mode = 'micro', macroTask = 'retell', targetFrames = [], transferPrompt = '', provider, model, baseUrl, apiKey, onChunk }) {
    const systemRule = [
      '你是一位专业、严谨且贴近母语语感的英语口语教练，用自然、直接的中文点评（不要客服腔，不要和稀泥，不要使用 ** 星号等 Markdown 符号）。',
      '【四条专业红线 — 必须严格遵守】',
      '1. 原文母语地道性保护（严禁降级替换或倒打一耙）：任务里给出的“原句/原段”是母语者真实地道英语。凡是学生合理保留或复用了原句中的精准搭配与表达（例如 watch your footing、creeping realization、at the mercy of、fill in your own meaning、mutually inclusive 等），严禁批评其生硬、严禁称其为“你自己造的词组”，也严禁用更高频但更泛化/平庸的词（例如把爬树场景精准的 watch your footing 贬低替换为 watch your step）去降级改写；应明确肯定并优先保留。',
      '2. 批评前强制核对原句与具体语境：挑任何词组或表达毛病前，必须先核对它是否已出现在原句中、或在当前具体场景下本就地道精准。只批真问题，绝不瞎指挥。',
      '3. 语法与中式搭配精准诊断（不放水、不和稀泥）：严格区分「真语法/中式搭配硬伤」与「个人偏好/语域差异」。像 until + V-ing 误表程度、逗号拼接两个独立分句（如 ", also you didn\'t..."）、介词/时态/主谓/动宾搭配真错，必须直白点透问题与原因，绝不能含糊说“句法上没有硬伤”；确实没有硬伤才直接肯定。',
      '4. 改写与小贴士客观准确：改写时优先保留学生用得准的地道词块，只修真正有问题的结构；如给出替代表达，必须如实说明语感/场景差异（如精准具体场景 vs 泛用高频口语），严禁杜撰“比你自己造的自然得多”等误导性评价。前后必须一致，不要否定某个词后自己在改写里又用它。'
    ].join('\n');

    const framesBlock = (targetFrames || []).map((f, i) => `  - 模具${i + 1}（${f.role}）：${f.pattern}`).join('\n');
    const macroPrompt = macroTask === 'transfer'
      ? [
          '当前是【宏观 · 跨话题叙事模具迁移任务】：学生正在借用原讲者的句式骨架，讲自己生活中的事（练琴、学习、工作、日常）。',
          `迁移任务题干：${transferPrompt || intentZh}`,
          `本章目标叙事模具：\n${framesBlock || '  （自由借用原讲者对比/隐喻风格）'}`,
          `学生的迁移表达：${userText}`,
          '点评重点：① 意思自然通顺吗？② 目标模具嵌得地道、有画面感吗？③ 有没有真语法/搭配硬伤（忽略不影响理解的极小瑕疵，有硬伤必点透）。',
          '请严格按以下 4 段简洁输出：',
          '1. 总评与抓神度（1-10分 + 一句大白话评价逻辑与模具运用自不自然，有必改硬伤只点最关键 1-2 处）',
          '2. 保底口语版（顺着学生原意，保留用得准的表达，只修真问题，确保张嘴就能说）',
          '3. 原讲者风味版（用本章原讲者的对比/隐喻/排比模具改写学生的意思，示范高级叙事张力）',
          '4. 一句话抓神版（把整段意思极限压缩成 1 句最有分量的英文 One-liner 金句）'
        ].join('\n')
      : [
          '当前是【宏观 · 脱稿压缩复述任务】：学生听完整段英文后，只看逻辑锚点用自己的话抓大意、讲顺逻辑。',
          `原段内容（母语者地道原文；学生复用其中精准搭配应予保留和肯定，非必须逐字背诵）：${origSentence}`,
          `本章可借鉴的原讲者模具：\n${framesBlock || '  （自由发挥）'}`,
          `任务提示：${intentZh}`,
          `学生的宏观复述：${userText}`,
          '点评重点：核心观点抓准了吗、逻辑顺畅吗、有没有真语法或搭配硬伤；不要因为省略了原文修饰细节而扣分。',
          '请严格按以下 4 段简洁输出：',
          '1. 总评与抓神度（1-10分 + 一句大白话评价主旨抓得准不准、听起来顺不顺，有必改硬伤只点最关键 1-2 处）',
          '2. 保底口语版（顺着学生原意，保留用得准的表达，只修真问题，确保张嘴就能说）',
          '3. 原讲者风味版（用本章原讲者的对比/隐喻/排比模具改写学生的意思，示范高级叙事张力）',
          '4. 一句话抓神版（把整段意思极限压缩成 1 句最有分量的英文 One-liner 金句）'
        ].join('\n');

    const userPrompt = mode === 'macro'
      ? macroPrompt
      : [
          `原句（母语者地道原文；学生复用其中精准搭配应予保留和肯定，非必须逐字背诵）：${origSentence}`,
          `想表达的意思：${intentZh}`,
          `学生的造句：${userText}`,
          '请先默默核对“学生的造句”和“原句”的重合搭配，再按简洁好读的 4 段输出：',
          '1. 总评（1-10分 + 一句大白话，说清意思到没到位、开口自不自然，顺手肯定学生用准了的好表达）',
          '2. 真问题（严格列出语法/拼写/标点衔接/中式搭配硬伤并讲清原因；确实没有才写“无明显硬伤，可以直接说出口”）',
          '3. 换个说法（优先保留学生用得准的原句地道搭配，只修真问题，给出 1-2 个母语者自然说法；如提供同义替换请标明场景差异）',
          '4. 下次开口小贴士（只总结本次真正需要改的搭配/衔接点，或点拨一个精准表达的妙处；严禁贬低原句地道词组）'
        ].join('\n');

    if (provider === 'gemini') {
      const targetModel = model || 'gemini-flash-latest';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`;
      const sendGemini = (withThinkingLow) => {
        const genCfg = { temperature: 0.2, maxOutputTokens: 4096 };
        if (withThinkingLow) genCfg.thinkingConfig = { thinkingLevel: 'LOW' };
        return fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemRule }] },
            contents: [{ parts: [{ text: userPrompt }] }],
            generationConfig: genCfg
          })
        });
      };

      let res = await sendGemini(true);
      if (!res.ok && res.status === 400) {
        const errData = await res.json().catch(() => ({}));
        const errMsg = errData?.error?.message || '';
        if (/thinking|thinkingLevel|INVALID_ARGUMENT/i.test(errMsg)) {
          res = await sendGemini(false);
        } else {
          throw new Error(errMsg || `HTTP ${res.status}`);
        }
      }
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData?.error?.message || `HTTP ${res.status}`);
      }

      const cType = (res.headers && res.headers.get && res.headers.get('content-type')) || '';
      if (res.body && res.body.getReader && (cType.includes('event-stream') || !cType)) {
        let acc = '';
        let finishReason = '';
        await readSseLines(res, (payload) => {
          if (payload === '[DONE]') return;
          let chunk;
          try { chunk = JSON.parse(payload); } catch { return; }
          const cand = chunk?.candidates?.[0];
          if (cand?.finishReason) finishReason = cand.finishReason;
          const parts = cand?.content?.parts || [];
          const textDelta = parts.filter((p) => !p.thought && typeof p.text === 'string').map((p) => p.text).join('');
          if (textDelta) {
            acc += textDelta;
            if (typeof onChunk === 'function') onChunk(acc);
          }
        });
        const suffix = (finishReason && finishReason !== 'STOP')
          ? `\n\n（提示：模型输出提前结束，原因：${finishReason}）`
          : '';
        return (acc || '未返回内容') + suffix;
      }

      const data = await res.json();
      const cand = data?.candidates?.[0];
      const parts = cand?.content?.parts || [];
      const nonThought = parts.filter((p) => !p.thought && typeof p.text === 'string').map((p) => p.text);
      const allText = nonThought.length ? nonThought.join('') : parts.filter((p) => typeof p.text === 'string').map((p) => p.text).join('');
      const finishReason = cand?.finishReason;
      const suffix = (finishReason && finishReason !== 'STOP')
        ? `\n\n（提示：模型输出提前结束，原因：${finishReason}）`
        : '';
      return (allText || '未返回内容') + suffix;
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
        messages: [
          { role: 'system', content: systemRule },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.2,
        max_tokens: 2048,
        stream: true
      })
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData?.error?.message || `HTTP ${res.status}`);
    }

    const cType = (res.headers && res.headers.get && res.headers.get('content-type')) || '';
    if (res.body && res.body.getReader && cType.includes('text/event-stream')) {
      let acc = '';
      let finishReason = '';
      await readSseLines(res, (payload) => {
        if (payload === '[DONE]') return;
        let chunk;
        try { chunk = JSON.parse(payload); } catch { return; }
        const ch = chunk?.choices?.[0];
        if (ch?.finish_reason) finishReason = ch.finish_reason;
        const delta = ch?.delta?.content;
        if (typeof delta === 'string' && delta) {
          acc += delta;
          if (typeof onChunk === 'function') onChunk(acc);
        }
      });
      const suffix = (finishReason && finishReason !== 'stop')
        ? `\n\n（提示：模型输出提前结束，原因：${finishReason}）`
        : '';
      return (acc || '未返回内容') + suffix;
    }

    const data = await res.json();
    const choice = data?.choices?.[0];
    const msgContent = choice?.message?.content;
    const text = Array.isArray(msgContent)
      ? msgContent.map((c) => (typeof c === 'string' ? c : (c?.text || ''))).join('')
      : (msgContent || '');
    const finishReason = choice?.finish_reason;
    const suffix = (finishReason && finishReason !== 'stop')
      ? `\n\n（提示：模型输出提前结束，原因：${finishReason}）`
      : '';
    return (text || '未返回内容') + suffix;
  }

  async function listModels({ provider, baseUrl, apiKey }) {
    if (!apiKey) throw new Error('请先填写 API Key');
    if (provider === 'gemini') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}&pageSize=100`;
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
      const names = (data?.models || [])
        .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
        .map((m) => String(m.name || '').replace(/^models\//, ''))
        .filter((n) => n && n.toLowerCase().includes('gemini'));
      const score = (n) => {
        const s = n.toLowerCase();
        if (s.includes('latest') && !s.includes('lite')) return 0;
        if (s.includes('pro') && !s.includes('lite')) return 1;
        if (s.includes('flash') && !s.includes('lite')) return 2;
        if (s.includes('lite')) return 3;
        return 4;
      };
      return [...new Set(names)].sort((a, b) => (score(a) - score(b)) || b.localeCompare(a));
    }

    const endpoint = `${(baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '')}/models`;
    const res = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${apiKey}` }
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
    return [...new Set((data?.data || []).map((m) => String(m.id || '')).filter(Boolean))].sort();
  }

  window.PARAPHRASE_CHECKER = { check: checkParaphrase, checkWithAI, listModels, frameMatched };
})();
