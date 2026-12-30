window.GUITAR_LICKS = [
  {
    id: 0,
    title: 'Lick 1 · A1 主旋律引子',
    bars: 'Bar 1–5前半',
    bpm: 165,
    position: '12–15 品高把位（C 大调 / A 小调）',
    audio: 'audio/lick-0.mp3',
    tabImg: 'tabs/tab-0.jpg',
    tabBars: [1, 9],
    rhythm: {
      summary: '按真实呼吸口切分：Bar 1(4&) 弱起 → Bar 2–4 → 停在 Bar 5 第 3 拍空拍休止（不硬切 5|6 的跨小节延音）。',
      bars: [
        {
          label: 'Bar 1-2 起句切分（共 5 下）',
          slots: ['rest','rest','rest','rest','rest','rest','rest','sync','tie','tie','tie','tie','down','sync','down','sync'],
          notes: ['','','','','','','','1','延','延','延','延','3','6','7','1']
        },
        {
          label: 'Bar 3-4 延音推进（共 8 下）',
          slots: ['tie','tie','tie','tie','down','sync','down','sync','tie','tie','down','sync','rest','sync','rest','sync'],
          notes: ['延','延','延','延','4','6','7','1','延','延','7','5','休','1','休','2']
        },
        {
          label: 'Bar 5 前半收口（共 2 下：滑音 3 → 回 2）',
          slots: ['tie','tie','down','sync'],
          notes: ['(2)延','延','滑3','回2']
        }
      ],
      tapPattern: [0, 3.5, 6, 6.5, 7, 7.5]
    },
    theory: '1 = C（C 大调 / A 小调）。旋律围绕 C(1) - E(3) - A(6) - B(7) - C(1) 和 F(4) - A(6) - B(7) - C(1) 展开，典型日式热血旋律线。',
    fretboard: {
      startFret: 10, endFret: 16,
      notes: [
        { s: 2, f: 13, deg: '1', root: true },
        { s: 3, f: 14, deg: '6' },
        { s: 2, f: 12, deg: '7' },
        { s: 4, f: 14, deg: '3' },
        { s: 4, f: 15, deg: '4' },
        { s: 3, f: 12, deg: '5' },
        { s: 4, f: 10, deg: '1', root: true },
        { s: 4, f: 12, deg: '2' }
      ]
    },
    techniques: [
      '反拍进音（Bar 1 的 4&）：2弦13品提前半拍进来并立刻加揉弦（Vibrato），跨到第 2 小节。',
      'Bar 5 有一个 4弦 12→14 滑音（Slide）再回 12，注意左手贴弦连贯，不要断音。',
      '高把位多用无名指/中指揉弦，其余闲置手指轻触低音弦做好护弦消噪。'
    ],
    bendTarget: null,
    variation: '脱谱挑战：只看简谱级数 1 - 3 6 7 1 / 1 - 4 6 7 1，试着把这一句移到 5–8 品中把位弹一遍。'
  },
  {
    id: 1,
    title: 'Lick 2 · A2 旋律推进 + 半音推弦',
    bars: 'Bar 5后半–9',
    bpm: 165,
    position: '12–15 品高把位',
    audio: 'audio/lick-1.mp3',
    tabImg: 'tabs/tab-1.jpg',
    tabBars: [5, 9],
    rhythm: {
      summary: '严格区分带括号延音（不拨）与实音：Bar 5 后半只拨 3 下（6 7 1）；Bar 6–7 只拨 5 下（所有 (13) 和推弦回落 (12) 全部延音不拨）；Bar 8–9 只拨 11 下（(13)/(15) 不拨）。',
      bars: [
        {
          label: 'Bar 5 后半抢拍（共 3 下：6 7 1）',
          slots: ['rest','sync','down','sync'],
          notes: ['休','6','7','1']
        },
        {
          label: 'Bar 6-7 延音与半音推弦（共 5 下）',
          slots: ['tie','tie','tie','tie','tie','sync','down','sync','tie','tie','tie','tie','tie','sync','tie','sync'],
          notes: ['(1)延','延','延','延','(1)延','3','2','1','(1)延','延','延','延','(1)延','3↑','(3)延','1']
        },
        {
          label: 'Bar 8-9 切分下行（共 11 下）',
          slots: ['tie','tie','down','sync','tie','sync','down','sync','tie','sync','down','sync','tie','sync','down','sync'],
          notes: ['(1)延','延','5','4','延','3','1','2','(2)延','7','6','#5','延','6','7','3']
        }
      ],
      tapPattern: [0, 2, 2.5, 3, 3.5, 6, 6.5, 7.5]
    },
    theory: '在第 9 小节出现离调色彩音 #5（3弦13品，G#），形成 E7 → Am 的和声小调倾向，制造强烈推进感。',
    fretboard: {
      startFret: 11, endFret: 16,
      notes: [
        { s: 1, f: 12, deg: '3' },
        { s: 1, f: 13, deg: '4' },
        { s: 1, f: 15, deg: '5' },
        { s: 2, f: 13, deg: '1', root: true },
        { s: 2, f: 15, deg: '2' },
        { s: 2, f: 12, deg: '7' },
        { s: 3, f: 14, deg: '6' },
        { s: 3, f: 13, deg: '#5' }
      ]
    },
    techniques: [
      '重点推弦：Bar 7 的 1弦12品 推半音（1/2 Bend，E5 → F5），幅度很小，千万别推成全音！',
      '15-13-12 下行时保持交替拨弦（下-上-下），手腕放松不要僵硬。',
      'Bar 9 的 3弦 14-13-14（6-#5-6）注意清晰度，这是全段最抓耳的半音色彩。'
    ],
    bendTarget: { label: '1弦12品 半音推弦 (E5 → F5)', note: 'F5', hz: 698.46 },
    variation: '用第 4 步音准表专门练 Bar 7 的 1弦12品 1/2 推弦，连续 5 次推到 F5 误差在 ±10 cents 内。'
  },
  {
    id: 2,
    title: 'Lick 3 · A3 八分音符跑动收束',
    bars: 'Bar 10–18',
    bpm: 165,
    position: '12–15 品高把位 → 滑出换把',
    audio: 'audio/lick-2.mp3',
    tabImg: 'tabs/tab-2.jpg',
    tabBars: [10, 18],
    rhythm: {
      summary: '已逐小节核对原谱补齐完整 9 小节（Bar 10–18 = 36 拍，对齐音频 35.5 拍）：Bar 11 开头 (1) 是四分延音；Bar 14–15 与 Bar 18 休止拍全部补齐，不再跳过小节。',
      bars: [
        {
          label: 'Bar 10-11 起句与八分跑动（共 10 下）',
          slots: ['down','tie','tie','tie','tie','sync','down','sync','tie','tie','down','sync','down','sync','down','sync'],
          notes: ['1','延','延','延','(1)延','6','7','1','(1)延','延','5','1','5','4','3','1']
        },
        {
          label: 'Bar 12-13 连续八分（共 14 下）',
          slots: ['tie','sync','down','sync','down','sync','down','sync','tie','sync','down','sync','down','sync','down','sync'],
          notes: ['(1)延','5','1','5','4','3','1','2','(2)延','3','2','1','7','3','7','1']
        },
        {
          label: 'Bar 14-15 延音重起与爬升（共 8 下）',
          slots: ['tie','tie','tie','tie','tie','sync','down','sync','tie','tie','tie','sync','down','sync','down','sync'],
          notes: ['(1)延','延','延','延','(1)延','6','7','1','(1)延','延','延','1','4','6','7','1']
        },
        {
          label: 'Bar 16-17 收尾滑出（共 9 下）',
          slots: ['tie','sync','down','sync','down','sync','down','sync','tie','tie','tie','sync','tie','sync','tie','tie'],
          notes: ['(1)延','5','7','1','5','4','3','2','(2)延','延','延','3','(3)延','7','(7)滑\\','延']
        },
        {
          label: 'Bar 18 整小节空拍休止（共 0 下）',
          restOnly: true,
          slots: ['rest','rest','rest','rest','rest','rest','rest','rest'],
          notes: ['休','','休','','休','','休','']
        }
      ],
      tapPattern: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]
    },
    theory: '围绕高音 5-1-5-4-3-1（G-C-G-F-E-C）与 2-3-2-1-7-3-7-1 模进下行，最后在 Bar 17 落回 7（B，属和弦导音）并滑出，留白一整个第 18 小节给 B 段开放和弦。',
    fretboard: {
      startFret: 11, endFret: 16,
      notes: [
        { s: 1, f: 12, deg: '3' },
        { s: 1, f: 13, deg: '4' },
        { s: 1, f: 15, deg: '5' },
        { s: 2, f: 12, deg: '7' },
        { s: 2, f: 13, deg: '1', root: true },
        { s: 2, f: 15, deg: '2' },
        { s: 3, f: 12, deg: '5' },
        { s: 3, f: 14, deg: '6' }
      ]
    },
    techniques: [
      '连续八分音符（165 BPM）建议先降到 0.75x 练右手严格交替拨弦（下上下上），再提速。',
      'Bar 17 结尾 2弦12品下行滑出（Slide down），顺势把左手带回 1–3 品开放把位准备接 B 段。'
    ],
    bendTarget: null,
    variation: '先开 0.75x 联动节拍器把 Bar 11–13 的连续八分音符弹得颗粒均匀，再提到 0.9x 和原速。'
  },
  {
    id: 3,
    title: 'Lick 4 · B1 开放和弦琶音前段',
    bars: 'Bar 19–26前半',
    bpm: 165,
    position: '0–3 品开放把位',
    audio: 'audio/lick-3.mp3',
    tabImg: 'tabs/tab-3.jpg',
    tabBars: [18, 30],
    rhythm: {
      summary: '停在 Bar 26 E7 延音收口（不抢 B2 开头的 Am7 弱起）：和弦长延音全部标为 tie，仅实拨和弦与 2 弦过门音发声。',
      bars: [
        {
          label: 'Bar 19-20 Am7 → F（共 5 下）',
          slots: ['down','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','down','sync','down','sync'],
          notes: ['Am7','延','延','延','延','延','延','延','(Am7)延','延','延','延','1','7','1','F']
        },
        {
          label: 'Bar 21-22 F → Dm7（共 4 下）',
          slots: ['tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','down','sync','down','sync'],
          notes: ['(F)延','延','延','延','延','延','延','延','(F)延','延','延','延','4','3','1','Dm7']
        },
        {
          label: 'Bar 23-24 Dm7 → G（共 4 下）',
          slots: ['tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','down','sync','down','sync'],
          notes: ['(Dm7)延','延','延','延','延','延','延','延','(Dm7)延','延','延','延','4','3','4','G']
        },
        {
          label: 'Bar 25-26前半 (G)延 → E7 收口（共 1 下）',
          slots: ['tie','tie','tie','tie','tie','tie','tie','tie','down','tie','tie','tie','tie','tie'],
          notes: ['(G)延','延','延','延','延','延','延','延','E7','延','延','延','延','延']
        }
      ],
      tapPattern: [0, 4, 5, 5.5, 6, 6.5, 7, 7.5]
    },
    theory: '经典 C 大调抒情进行：Am7 → Fadd9 → Dm7 → G → E7（3弦1品 G# 导音），右手用轻微琶音扫弦（带向上箭头）弹出通透感，同时用单音 1-0-1 串起顶部旋律。',
    fretboard: {
      startFret: 0, endFret: 4,
      notes: [
        { s: 1, f: 3, deg: '5' },
        { s: 2, f: 1, deg: '1', root: true },
        { s: 2, f: 0, deg: '7' },
        { s: 3, f: 0, deg: '5' },
        { s: 3, f: 1, deg: '#5' },
        { s: 3, f: 2, deg: '6' },
        { s: 4, f: 2, deg: '3' },
        { s: 4, f: 3, deg: '4' },
        { s: 5, f: 0, deg: '6' },
        { s: 5, f: 3, deg: '1', root: true }
      ]
    },
    techniques: [
      '和弦琶音（Arpeggiated chord）：右手拨片顺着高音方向略微拉开速度扫过，不要一坨砸下去。',
      '这里可以切换琴桥/琴颈拾音器或稍微关小吉他音量钮，让音色变清亮（跟视频里一样）。'
    ],
    bendTarget: null,
    variation: '遮住谱子，只按 Am7 → Fadd9 → Dm7 → G → E7 的顺序，自己加入 2弦 1-0-1 过门弹一遍。'
  },
  {
    id: 4,
    title: 'Lick 5 · B2 开放和弦推进（停在进 Solo 前）',
    bars: 'Bar 26尾–34前半',
    bpm: 165,
    position: '0–3 品开放把位 → 准备冲 13 品',
    audio: 'audio/lick-4.mp3',
    tabImg: 'tabs/tab-4.jpg',
    tabBars: [26, 36],
    rhythm: {
      summary: '从 Bar 26 尾拍 Am7 弱起完整起步，停在 Bar 34 第 4 拍休止口（不抢 Solo 的第一个音 13 品）：六线谱所有带括号延音一律为 tie 不响。',
      bars: [
        {
          label: 'Bar 26 尾拍弱起 · Am7（共 1 下：Am7）',
          slots: ['rest','sync'],
          notes: ['休','Am7']
        },
        {
          label: 'Bar 27-28 (Am7)延 → F（共 4 下）',
          slots: ['tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','down','sync','down','sync'],
          notes: ['(Am7)延','延','延','延','延','延','延','延','(Am7)延','延','延','延','1','7','1','F']
        },
        {
          label: 'Bar 29-30 (F)延 → C（共 1 下）',
          slots: ['tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','sync'],
          notes: ['(F)延','延','延','延','延','延','延','延','(F)延','延','延','延','延','延','(F)延','C']
        },
        {
          label: 'Bar 31-32 (C)延 → G（共 1 下）',
          slots: ['tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','sync'],
          notes: ['(C)延','延','延','延','延','延','延','延','(C)延','延','延','延','延','延','(C)延','G']
        },
        {
          label: 'Bar 33-34前半 (G)延 → E 收口（共 1 下）',
          slots: ['tie','tie','tie','tie','tie','tie','tie','sync','tie','tie','tie','tie','tie','tie'],
          notes: ['(G)延','延','延','延','延','延','(G)延','E','(E)延','延','延','延','延','延']
        }
      ],
      tapPattern: [6, 6.5, 7, 7.5]
    },
    theory: '延续 C 大调开放和弦铺垫：Am7 → F → C/E → G → E（属准备），在 Bar 34 第 4 拍休止处收住，把 Solo 起音（2弦13品）完整交给第 6 句。',
    fretboard: {
      startFret: 0, endFret: 4,
      notes: [
        { s: 1, f: 3, deg: '5' },
        { s: 2, f: 1, deg: '1', root: true },
        { s: 2, f: 0, deg: '7' },
        { s: 3, f: 0, deg: '5' },
        { s: 4, f: 2, deg: '3' },
        { s: 5, f: 2, deg: '7' },
        { s: 5, f: 3, deg: '1', root: true }
      ]
    },
    techniques: [
      '第 34 小节第 4 拍休止后，立刻把左手快速平滑移动到 2弦13品，眼睛提前看 12 品双点标记定位！',
      '如果之前调小了音量/切了清音，在 Bar 34 休止拍切回主音失真通道。'
    ],
    bendTarget: null,
    variation: '重点练 Bar 34 休止半拍内从 1 品空弦和弦瞬间精准落到 2弦13品（眼睛先看 12 品标记再动手）。'
  },
  {
    id: 5,
    title: 'Lick 6 · C1 副歌大 Solo 起句 + 全音推弦',
    bars: 'Bar 34尾–42前半',
    bpm: 165,
    position: '12–15 品 → 7–11 品',
    audio: 'audio/lick-5.mp3',
    tabImg: 'tabs/tab-5.jpg',
    tabBars: [34, 43],
    rhythm: {
      summary: '从 Bar 34 尾拍弱起（2弦13品 = Solo 第一个音！）完整起步，一直覆盖到 Bar 42，不再跨小节劈断起音。',
      bars: [
        {
          label: 'Bar 34 尾拍弱起 · 进 Solo（共 1 下：1）',
          slots: ['rest','sync'],
          notes: ['休','1']
        },
        {
          label: 'Bar 35-36 副歌起句（共 5 下）',
          slots: ['tie','tie','tie','sync','tie','tie','tie','tie','down','tie','down','sync','tie','tie','tie','sync'],
          notes: ['(1)延','延','延','1','(1)延','延','延','延','7','延','滑2','1','(1)延','延','延','5']
        },
        {
          label: 'Bar 37-38 全音推弦（共 7 下）',
          slots: ['down','tie','tie','sync','tie','sync','tie','sync','down','tie','tie','sync','tie','sync','tie','tie'],
          notes: ['6','延','延','5','(5)延','1','(1)延','2','2↑','延','延','2↑','(2)延','2','(2)延','延']
        },
        {
          label: 'Bar 39-40 附点切分（共 6 下）',
          slots: ['down','tie','tie','sync','tie','tie','tie','tie','down','tie','down','sync','tie','sync','tie','tie'],
          notes: ['#6','延','延','5','(5)延','延','延','延','4','延','#6','5','(5)延','4','延','延']
        },
        {
          label: 'Bar 41-42前半 休整收口（共 5 下）',
          slots: ['down','tie','tie','tie','down','tie','tie','tie','down','tie','down','sync','tie','tie'],
          notes: ['2','延','延','延','2','延','延','延','1','延','6','7','(7)延','延']
        }
      ],
      tapPattern: [0, 1.5, 2, 4, 5.5, 6, 7]
    },
    theory: 'Bar 39–40 出现降七级色彩音 #6 / b7（2弦11品 Bb），营造短暂转入 F/Bb 大调的史诗情绪，随后 Bar 41–42 回到 7–10 品休整。',
    fretboard: {
      startFret: 7, endFret: 15,
      notes: [
        { s: 2, f: 15, deg: '2' },
        { s: 2, f: 13, deg: '1', root: true },
        { s: 2, f: 12, deg: '7' },
        { s: 2, f: 11, deg: '#6' },
        { s: 2, f: 10, deg: '6' },
        { s: 2, f: 8, deg: '5' },
        { s: 3, f: 10, deg: '4' },
        { s: 3, f: 7, deg: '2' },
        { s: 1, f: 10, deg: '2' },
        { s: 1, f: 8, deg: '1', root: true },
        { s: 1, f: 7, deg: '7' }
      ]
    },
    techniques: [
      '核心推弦：Bar 38 的 2弦15品 连续两次 full 全音推弦（D5 → E5），三指合力推弦，第二次推完加揉弦！',
      'Bar 36 有 2弦 13→15 滑音；Bar 42 有 1弦 7 品倚音/轻推。',
      '从 15 品跨回 8–11 品时提前松手换把，不要拖泥带水。'
    ],
    bendTarget: { label: '2弦15品 全音推弦 (D5 → E5)', note: 'E5', hz: 659.25 },
    variation: '打开第 4 步音准表，专门练 Bar 38 的 2弦15品 full 推弦：先弹 1弦12品听一下 E5 的标准音高，再推 2弦15品对齐到 E5！'
  },
  {
    id: 6,
    title: 'Lick 7 · C2 副歌高潮推弦爬升',
    bars: 'Bar 42尾–50前半',
    bpm: 165,
    position: '12–22 品高把位大爬升',
    audio: 'audio/lick-6.mp3',
    tabImg: 'tabs/tab-6.jpg',
    tabBars: [42, 50],
    rhythm: {
      summary: '从 Bar 42 尾拍弱起（14-12 = 6·7）完整进入高潮，停在 Bar 50 第 4 拍休止口（不抢尾声 Bar 50 4& 的 3弦17品）。',
      bars: [
        {
          label: 'Bar 42 尾拍弱起 · 进高潮（共 1 下：6·7）',
          slots: ['rest','sync'],
          notes: ['休','6·7']
        },
        {
          label: 'Bar 43-44 高把位起句（共 8 下）',
          slots: ['down','tie','tie','sync','tie','sync','tie','tie','down','tie','down','sync','tie','sync','tie','sync'],
          notes: ['1','延','延','滑5','(5)延','1','(1)延','延','2','延','5','3','(3)延','2','(2)延','3']
        },
        {
          label: 'Bar 45-46 爬升与19品半音推（共 6 下）',
          slots: ['down','tie','tie','sync','tie','sync','tie','tie','down','tie','tie','sync','tie','sync','tie','tie'],
          notes: ['滑4','延','延','5','(5)延','6','(6)延','延','7↑','延','延','7','(7)↑','7','(7)延','延']
        },
        {
          label: 'Bar 47-48 #6 呼应（共 7 下）',
          slots: ['down','tie','tie','sync','tie','tie','tie','tie','down','tie','down','sync','tie','sync','tie','sync'],
          notes: ['#6','延','延','5','(5)延','延','延','延','4','延','#6','5','(5)延','4','(4)延','5']
        },
        {
          label: 'Bar 49-50前半 冲22品推弦（共 9 下）',
          slots: ['down','tie','down','sync','tie','sync','tie','sync','tie','sync','down','tie','down','sync'],
          notes: ['6','延','6','7','(7)延','1','(1)延','2','(2)延','2↑','2','延','1','2']
        }
      ],
      tapPattern: [0, 1.5, 2, 4, 4.5, 5, 5.5, 6, 6.5]
    },
    theory: '旋律从 13 品（C5）一路向上爬升整整一个八度多到 22 品推全音（E6），情绪逐级推到全曲最高点，Bar 47–48 再次呼应 #6（1弦18品 Bb）色彩。',
    fretboard: {
      startFret: 12, endFret: 22,
      notes: [
        { s: 2, f: 13, deg: '1', root: true },
        { s: 2, f: 15, deg: '2' },
        { s: 2, f: 18, deg: '4' },
        { s: 1, f: 12, deg: '3' },
        { s: 1, f: 13, deg: '4' },
        { s: 1, f: 15, deg: '5' },
        { s: 1, f: 17, deg: '6' },
        { s: 1, f: 18, deg: '#6' },
        { s: 1, f: 19, deg: '7' },
        { s: 1, f: 20, deg: '1', root: true },
        { s: 1, f: 22, deg: '2' }
      ]
    },
    techniques: [
      '重点推弦 1：Bar 46 的 1弦19品 连续两次 1/2 半音推弦（B5 → C6），高把位弦张力大，用三指并拢稳稳推上去。',
      '重点推弦 2：Bar 50 的 1弦22品 full 全音推弦（D6 → E6），推完立刻释放接 22-20-22。',
      'Bar 43 的 1弦 13→15 和 Bar 45 的 1弦 12→13 滑音要干净利落。'
    ],
    bendTarget: { label: '1弦19品 半音推弦 (B5 → C6)', note: 'C6', hz: 1046.50 },
    variation: '先 0.75x 练稳 Bar 46（19品 1/2 推）和 Bar 50（22品 full 推），两个推弦幅度不同（半音 vs 全音），一定用音准表校准肌肉记忆！'
  },
  {
    id: 7,
    title: 'Lick 8 · C3 超高把位尾声冲顶',
    bars: 'Bar 50尾–58',
    bpm: 165,
    position: '17–22 品超高把位',
    audio: 'audio/lick-7.mp3',
    tabImg: 'tabs/tab-7.jpg',
    tabBars: [50, 58],
    rhythm: {
      summary: '从 Bar 50 尾拍弱起（3弦17品 = 1）完整进入尾声，一直覆盖到 Bar 58 推全音与尾音衰减。',
      bars: [
        {
          label: 'Bar 50 尾拍弱起 · 进尾声（共 1 下：1）',
          slots: ['rest','sync'],
          notes: ['休','1']
        },
        {
          label: 'Bar 51-52 超高把位延音（共 7 下）',
          slots: ['tie','tie','tie','tie','down','sync','down','sync','tie','tie','tie','tie','tie','sync','down','sync'],
          notes: ['(1)延','延','延','延','1','6','5','H2','(2)延','延','延','延','(2)延','5','2','5']
        },
        {
          label: 'Bar 53-54 滑音推进（共 8 下）',
          slots: ['down','tie','tie','sync','tie','sync','tie','sync','tie','tie','tie','tie','down','sync','down','sync'],
          notes: ['滑3','延','延','4','(4)延','5','(5)延','5','(5)延','延','延','延','5','1','2','5']
        },
        {
          label: 'Bar 55-56 冲顶蓄力（共 7 下）',
          slots: ['tie','tie','tie','tie','down','sync','down','sync','tie','tie','tie','tie','tie','sync','down','sync'],
          notes: ['(5)延','延','延','延','5','1','5','2','(2)延','延','延','延','(2)延','2','5','2']
        },
        {
          label: 'Bar 57-58 长延音推弦收尾（共 1 下：结尾推全音）',
          slots: ['tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','tie','sync'],
          notes: ['(2)延','延','延','延','延','延','延','延','(2)延','延','延','延','延','延','延','↑full']
        },
        {
          label: '结尾尾音衰减（共 0 下）',
          restOnly: true,
          slots: ['rest','rest','rest','rest','rest','rest','rest','rest','rest','rest','rest','rest'],
          notes: ['尾音','','','','','','','','','','','']
        }
      ],
      tapPattern: [0.5, 2.5, 3, 4, 5.5, 6, 7]
    },
    theory: '全部在 17–22 品超高把位收尾（C 大调高八度音区），Bar 51 尾拍穿插 3弦17-19 击弦（Hammer-on），Bar 53 用 3弦 19→21 滑音接回 2弦 18-20，最后在 1弦22品推全音（D6→E6）辉煌结束。',
    fretboard: {
      startFret: 17, endFret: 22,
      notes: [
        { s: 1, f: 20, deg: '1', root: true },
        { s: 1, f: 22, deg: '2' },
        { s: 2, f: 18, deg: '4' },
        { s: 2, f: 20, deg: '5' },
        { s: 3, f: 17, deg: '1', root: true },
        { s: 3, f: 19, deg: '2' },
        { s: 3, f: 21, deg: '3' },
        { s: 4, f: 17, deg: '5' },
        { s: 4, f: 19, deg: '6' }
      ]
    },
    techniques: [
      'Bar 50 尾拍 4& 的 3弦17品是“空半拍”后反拍进入，心里先数稳第 4 拍休止再拨弦！',
      'Bar 51 尾拍有 3弦 17-19 击弦（H），Bar 53 有 3弦 19→21 滑音（sl.）。',
      '结尾 Bar 58 在 1弦22品 做一个干脆的 full 全音推弦（D6 → E6）后立刻切音收尾。'
    ],
    bendTarget: { label: '1弦22品 结尾全音推弦 (D6 → E6)', note: 'E6', hz: 1318.51 },
    variation: '把整首 8 个乐句在 0.75x 串起来弹一遍，哪里卡壳就退回对应乐句单练节奏网格和推弦音准！'
  }
];

// 追加 4 个大段通弹练习（直接复用上面 8 句的谱面与节奏网格，单一数据源零偏差）
(function appendFullSections() {
  const base = window.GUITAR_LICKS.slice(0, 8);
  const makeSection = (id, title, barsLabel, sliceIds, summary, techniques, bendTarget, variation) => {
    const picked = sliceIds.map((i) => base[i]);
    const tabImgs = picked.map((p) => ({ label: `${p.bars} · ${p.title.split('·')[1]?.trim() || p.title}`, src: p.tabImg }));
    const mergedBars = [];
    picked.forEach((p) => p.rhythm.bars.forEach((b) => mergedBars.push(Object.assign({}, b))));
    return {
      id,
      title,
      bars: barsLabel,
      bpm: 165,
      position: '整段通弹模式',
      audio: `audio/lick-${id}.mp3`,
      backingAudio: `audio/backing-${id}.mp3`,
      tabImg: picked[0].tabImg,
      tabImgs,
      tabBars: [picked[0].tabBars[0], picked[picked.length - 1].tabBars[1]],
      hideTheory: true,
      isSection: true,
      rhythm: {
        summary,
        bars: mergedBars,
        tapPattern: [0, 2, 4, 6]
      },
      theory: '',
      fretboard: null,
      techniques,
      bendTarget,
      variation
    };
  };

  window.GUITAR_LICKS.push(
    makeSection(
      8,
      '大段 1 · 第一大段 Solo（A 段通弹）',
      'Bar 1–18',
      [0, 1, 2],
      '合并 Lick 1–3（Bar 1–18 = 72 拍）：专练 A 段整段连贯推进与换把衔接，可勾选用小行局部循环。',
      [
        '重点盯住 Bar 5 前半滑音 → 后半 6 7 1 弱起抢拍衔接。',
        'Bar 10–17 连续八分音符保持右手交替拨弦均匀，Bar 17 尾滑出准备切 B 段。'
      ],
      { label: 'Bar 7 1弦12品 半音推弦 (E5 → F5)', note: 'F5', hz: 698.46 },
      '先在 0.8x 完整通弹一遍 A 段，录下来用「左原曲 / 右我的」检查每句衔接抢拍。'
    ),
    makeSection(
      9,
      '大段 2 · 开放和弦琶音变换（B 段通弹）',
      'Bar 19–34前半',
      [3, 4],
      '合并 Lick 4–5（Bar 19–34前半 = 63 拍）：停在进大 Solo 前的休止口，专练开放和弦琶音变换与延音把控。',
      [
        '六线谱括号内全是延音保持，切记忍住不重复拨弦，只在 4& 反拍切换和弦。',
        '结尾 Bar 34 第 4 拍休止处顺势把左手移向 12–13 品，为下一段大 Solo 做好准备。'
      ],
      null,
      '开「伴奏 + 我的」跟着鼓和贝斯整段录一遍，重点听和弦转换是否干净不糊。'
    ),
    makeSection(
      10,
      '大段 3 · 最后一段大 Solo（C 段通弹）',
      'Bar 34尾–58',
      [5, 6, 7],
      '合并 Lick 6–8（Bar 34尾–58 = 103 拍）：从 Bar 34 尾拍弱起（2 弦 13 品 = Solo 第一个音）完整冲到结尾推全音。',
      [
        '开头第 4 拍静音留白后立刻在 4& 抢拍进入 2 弦 13 品。',
        '三大推弦锚点：Bar 38（15 品全音）、Bar 46（19 品半音）、Bar 50/58（22 品全音）。'
      ],
      { label: 'Bar 58 1弦22品 结尾全音推弦 (D6 → E6)', note: 'E6', hz: 1318.51 },
      '大段体力与音准考验：先 0.75x 整段不出错，再一档一档往 0.9x / 1.0x 推。'
    ),
    makeSection(
      11,
      '全曲通弹 · 从头到尾完整版',
      'Bar 1–58',
      [0, 1, 2, 3, 4, 5, 6, 7],
      '完整覆盖全曲 8 句（Bar 1–58 = 238 拍）：支持全部节奏行勾选局部循环、真实节奏跟敲与全曲直录对比。',
      [
        'A 段（高把位主旋律）→ B 段（开放把位清亮琶音）→ C 段（12–22 品失真大 Solo）。',
        '录完整首后用波形对齐与左右耳分声道对比，快速定位体力和节奏松掉的小节。'
      ],
      { label: '全曲终拍 1弦22品 全音推弦 (D6 → E6)', note: 'E6', hz: 1318.51 },
      '目标：开去吉他原声伴奏，0.9x → 1.0x 从头到尾一镜到底录完整首！'
    )
  );
})();
