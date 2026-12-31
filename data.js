window.SENTENCE_DATA = [
  {
    id: 0,
    chapter: 'Ch.1 Intro',
    sentence: "The world shares things with me that I couldn't possibly experience by myself. Things that are far beyond what's right in front of me.",
    chunks: [
      { en: 'The world shares things with me', zh: '世界和我分享东西', role: '主干' },
      { en: "that I couldn't possibly experience by myself.", zh: '那些我靠自己根本不可能体验到的。', role: '定语从句' },
      { en: 'Things that are far beyond', zh: '那些远远超出……的东西', role: '同位语' },
      { en: "what's right in front of me.", zh: '就在我眼前的事物。', role: '宾语从句' }
    ],
    recall: {
      before: 'Things that are ',
      answer: "far beyond what's right in front of me",
      after: '.',
      hintZh: '远远超出 + 就在我眼前的事物'
    },
    paraphrase: {
      promptZh: '不用背原词，用你自己的英文表达：“外面的世界能让我接触到平时自己碰不到的东西”。',
      starters: ['Outside my daily routine, I get to...', 'There is so much more out there than...'],
      sample: 'The outside world introduces me to experiences I could never reach on my own, well past my immediate surroundings.'
    }
  },
  {
    id: 1,
    chapter: 'Ch.1 Intro',
    sentence: 'In addition, he grew up surrounded by the looming mountains of Hita. Mountains like huge walls caging him in and stripping him of his freedom.',
    chunks: [
      { en: 'In addition, he grew up surrounded by', zh: '此外，他长大时四周被……环绕', role: '主干' },
      { en: 'the looming mountains of Hita.', zh: '日田市高耸压迫的群山。', role: '名词短语' },
      { en: 'Mountains like huge walls', zh: '像巨大高墙一样的山', role: '比喻' },
      { en: 'caging him in and stripping him of his freedom.', zh: '把他关在里面，并剥夺他的自由。', role: '分词伴随' }
    ],
    recall: {
      before: 'Mountains like huge walls ',
      answer: 'caging him in and stripping him of his freedom',
      after: '.',
      hintZh: '把他关进笼里 + 剥夺他的自由'
    },
    paraphrase: {
      promptZh: '用你自己的话转述：“小时候周围的高山让他觉得像被关在里面、没有自由”。',
      starters: ['Growing up with tall mountains all around made him feel...', 'The mountains around his town felt like a prison because...'],
      sample: 'Living surrounded by tall mountains made him feel trapped, as if the landscape was blocking his freedom.'
    }
  },
  {
    id: 2,
    chapter: 'Ch.1 Intro',
    sentence: "There's an argument that there's a connection between a child's immersion in nature and their creativity.",
    chunks: [
      { en: "There's an argument that", zh: '有一种观点认为', role: '引出观点' },
      { en: "there's a connection between", zh: '在……之间存在联系', role: '主干' },
      { en: "a child's immersion in nature", zh: '孩子对自然的沉浸', role: '对象 A' },
      { en: 'and their creativity.', zh: '和他们的创造力。', role: '对象 B' }
    ],
    recall: {
      before: "There's an argument that there's a connection between ",
      answer: "a child's immersion in nature",
      after: ' and their creativity.',
      hintZh: '孩子对自然的沉浸（immersion）'
    },
    paraphrase: {
      promptZh: '用自己的话转述：“有人认为小孩多待在大自然里会更有创造力”。',
      starters: ['Some researchers argue that spending a lot of time in nature...', 'Kids tend to be more creative when...'],
      sample: 'Many people argue that spending plenty of time outdoors helps children develop stronger creativity.'
    }
  },
  {
    id: 3,
    chapter: 'Ch.2 Stand By Me',
    sentence: "In a lot of the shots, the kids are truly dwarfed by nature. And you get the sense that they're just a part of the whole.",
    chunks: [
      { en: 'In a lot of the shots,', zh: '在很多镜头里，', role: '场景' },
      { en: 'the kids are truly dwarfed by nature.', zh: '孩子们真的被自然衬托得极其渺小。', role: '被动主干' },
      { en: 'And you get the sense that', zh: '而且你会感觉到', role: '衔接' },
      { en: "they're just a part of the whole.", zh: '他们只是整个大环境的一部分。', role: '表语从句' }
    ],
    recall: {
      before: 'In a lot of the shots, the kids are ',
      answer: 'truly dwarfed by nature',
      after: '.',
      hintZh: '真的被自然衬托得很渺小（dwarf）'
    },
    paraphrase: {
      promptZh: '用自己的话转述：“画面里这几个小孩在巨大的森林面前显得非常小，就像自然的一部分”。',
      starters: ['The camera makes the kids look tiny next to...', 'Surrounded by the huge forest, the boys feel like...'],
      sample: 'Many scenes frame the boys as tiny figures inside a massive landscape, blending naturally into it.'
    }
  },
  {
    id: 4,
    chapter: 'Ch.2 Stand By Me',
    sentence: 'Over the course of the journey, the boys share a creeping realization that there is something very melancholic about this journey.',
    chunks: [
      { en: 'Over the course of the journey,', zh: '在这趟旅程的过程中，', role: '时间' },
      { en: 'the boys share a creeping realization', zh: '男孩们共同有了一种慢慢爬上心头的察觉', role: '主干' },
      { en: 'that there is something very melancholic', zh: '这里面有某种非常忧伤的东西', role: '同位语从句' },
      { en: 'about this journey.', zh: '关于这趟旅程的。', role: '修饰' }
    ],
    recall: {
      before: 'Over the course of the journey, the boys share ',
      answer: 'a creeping realization',
      after: ' that there is something very melancholic about this journey.',
      hintZh: '一种慢慢爬上来的察觉/领悟'
    },
    paraphrase: {
      promptZh: '用自己的话转述：“走着走着，他们慢慢意识到这趟冒险其实挺让人难过的”。',
      starters: ['As the trip goes on, they slowly notice...', 'Little by little, the boys realize...'],
      sample: 'As they keep walking, the boys gradually realize there is a quiet sadness underneath their adventure.'
    }
  },
  {
    id: 5,
    chapter: 'Ch.2 Stand By Me',
    sentence: 'A nature that, while sustaining and shaping them, is wholly indifferent to their lives.',
    chunks: [
      { en: 'A nature that,', zh: '一种这样的自然，它', role: '先行词' },
      { en: 'while sustaining and shaping them,', zh: '在维持并塑造他们的同时，', role: '让步插入语' },
      { en: 'is wholly indifferent to their lives.', zh: '对他们的生命是完全冷漠（不在乎）的。', role: '主干谓语' }
    ],
    recall: {
      before: 'A nature that, while sustaining and shaping them, ',
      answer: 'is wholly indifferent to their lives',
      after: '.',
      hintZh: '对他们的生命完全冷漠/不在乎'
    },
    paraphrase: {
      promptZh: '用自己的话转述：“大自然一方面养育了他们，另一方面根本不在乎他们会怎样”。',
      starters: ['Even though nature supports and shapes them, it...', 'Nature helps them grow, yet it...'],
      sample: 'Even though the natural world feeds and shapes the kids, it does not care whether they live or die.'
    }
  },
  {
    id: 6,
    chapter: "Ch.3 Scavenger's Reign",
    sentence: 'Therefore, our characters are constantly at the mercy of this giant almost magical ecosystem that has no regard for their species.',
    chunks: [
      { en: 'Therefore, our characters are constantly', zh: '因此，我们的角色一直处于', role: '主干' },
      { en: 'at the mercy of this giant almost magical ecosystem', zh: '任凭这个巨大、几乎像魔法一样的生态系统摆布', role: '介词短语' },
      { en: 'that has no regard for their species.', zh: '（它）完全不顾及人类这个物种。', role: '定语从句' }
    ],
    recall: {
      before: 'Therefore, our characters are constantly ',
      answer: 'at the mercy of',
      after: ' this giant almost magical ecosystem that has no regard for their species.',
      hintZh: '固定短语：任凭……摆布'
    },
    paraphrase: {
      promptZh: '用自己的话转述：“主角们完全无法控制这个庞大的外星环境，它也根本不管人类的死活”。',
      starters: ['The survivors have zero control over...', 'They are completely helpless against...'],
      sample: 'The crew has no control over this huge alien environment, which pays no attention to human survival.'
    }
  },
  {
    id: 7,
    chapter: "Ch.3 Scavenger's Reign",
    sentence: "The philosophy permeating through Scavenger's Reign is that the hurt and the benefit we get out of nature are mutually inclusive and one doesn't exist without the other.",
    chunks: [
      { en: "The philosophy permeating through Scavenger's Reign is", zh: '贯穿《拾荒者统治》的理念是', role: '主干' },
      { en: 'that the hurt and the benefit we get out of nature', zh: '我们从自然中得到的伤害和好处', role: '从句主语' },
      { en: 'are mutually inclusive', zh: '是互相包含（共存）的', role: '表语' },
      { en: "and one doesn't exist without the other.", zh: '没有其中一个就不存在另一个。', role: '并列解释' }
    ],
    recall: {
      before: 'the hurt and the benefit we get out of nature are ',
      answer: "mutually inclusive and one doesn't exist without the other",
      after: '.',
      hintZh: '互相包含 + 没有其中一个就不存在另一个'
    },
    paraphrase: {
      promptZh: '用自己的话转述：“大自然带来的伤害和好处是捆在一起的，少了哪一边都不成立”。',
      starters: ['In this show, harm and reward from nature always...', 'You cannot separate the danger of nature from...'],
      sample: 'The show argues that nature’s dangers and benefits are inseparable—you cannot have one without the other.'
    }
  },
  {
    id: 8,
    chapter: "Ch.3 Scavenger's Reign",
    sentence: 'You could say the show oxymoronically equates danger to healing, further emphasizing the importance of our interaction with nature.',
    chunks: [
      { en: 'You could say the show', zh: '你可以说这部剧', role: '引出' },
      { en: 'oxymoronically equates danger to healing,', zh: '矛盾修辞般地把“危险”等同于“治愈”，', role: '核心动词' },
      { en: 'further emphasizing the importance', zh: '进一步强调了……的重要性', role: '伴随' },
      { en: 'of our interaction with nature.', zh: '我们与自然互动。', role: '介词短语' }
    ],
    recall: {
      before: 'You could say the show ',
      answer: 'oxymoronically equates danger to healing',
      after: ', further emphasizing the importance of our interaction with nature.',
      hintZh: '矛盾修辞般地把危险等同于治愈'
    },
    paraphrase: {
      promptZh: '用自己的话转述：“这部剧把‘危险’和‘治愈’这两个相反的概念放到了一起”。',
      starters: ['Paradoxically, the series treats danger as...', 'It links two opposite ideas—risk and healing—by...'],
      sample: 'The series deliberately pairs two opposites, showing how the very thing that threatens you can also heal you.'
    }
  },
  {
    id: 9,
    chapter: 'Ch.4 Studio Ghibli',
    sentence: "But then when Kiki lands at her town, you're slapped in the face with the crushing reality of urbanization. This isn't a magical world.",
    chunks: [
      { en: 'But then when Kiki lands at her town,', zh: '但随后当琪琪降落在她的小镇时，', role: '时间状语' },
      { en: "you're slapped in the face with", zh: '你被……迎面扇了一巴掌', role: '被动主干' },
      { en: 'the crushing reality of urbanization.', zh: '城市化这个压垮人的现实。', role: '介词宾语' },
      { en: "This isn't a magical world.", zh: '这不是一个魔法世界。', role: '短句定调' }
    ],
    recall: {
      before: "when Kiki lands at her town, you're ",
      answer: 'slapped in the face with the crushing reality of urbanization',
      after: '.',
      hintZh: '被城市化的残酷现实迎面扇了一巴掌'
    },
    paraphrase: {
      promptZh: '用自己的话转述：“琪琪一飞进城市，观众立刻被冰冷的现实生活撞醒了”。',
      starters: ['The moment Kiki arrives in the city, the audience runs straight into...', 'Instead of magic, the town immediately confronts her with...'],
      sample: 'As soon as Kiki reaches the town, you are hit hard by how cold and modern the city actually is.'
    }
  },
  {
    id: 10,
    chapter: 'Ch.4 Studio Ghibli',
    sentence: "Kiki is just an echo of a more magical time. There's no place for magic in this city.",
    chunks: [
      { en: 'Kiki is just', zh: '琪琪仅仅是', role: '主干' },
      { en: 'an echo of a more magical time.', zh: '一个更充满魔法的时代的回声（残留）。', role: '表语' },
      { en: "There's no place for magic in this city.", zh: '这座城市里没有魔法的容身之地。', role: '存在句' }
    ],
    recall: {
      before: 'Kiki is just ',
      answer: 'an echo of a more magical time',
      after: ". There's no place for magic in this city.",
      hintZh: '一个更充满魔法的时代的回声'
    },
    paraphrase: {
      promptZh: '用自己的话转述：“琪琪像是从过去魔法时代留下来的一点影子，城市里已经不需要魔法了”。',
      starters: ['Kiki feels like a leftover trace from...', 'Modern city life leaves no room for...'],
      sample: 'Kiki seems like a faint reminder of an older era, because this modern city has no room left for magic.'
    }
  },
  {
    id: 11,
    chapter: 'Ch.4 Studio Ghibli',
    sentence: "She's stuck in this structural framework telling her how to live, what to do, what to enjoy, what to long for.",
    chunks: [
      { en: "She's stuck in this structural framework", zh: '她被卡在这个结构化的框架里', role: '主干' },
      { en: 'telling her how to live, what to do,', zh: '它告诉她怎么活、做什么、', role: '排比前两项' },
      { en: 'what to enjoy, what to long for.', zh: '享受什么、渴望什么。', role: '排比后两项' }
    ],
    recall: {
      before: "She's stuck in this structural framework telling her ",
      answer: 'how to live, what to do, what to enjoy, what to long for',
      after: '.',
      hintZh: '四连排比：怎么活、做什么、享受什么、渴望什么'
    },
    paraphrase: {
      promptZh: '用自己的话转述：“她被困在一套社会规则里，连喜欢什么、想要什么都被规定好了”。',
      starters: ['Society boxes her into a rigid system that dictates...', 'Every part of her life—even what she wants—is...'],
      sample: 'She is trapped inside rigid social rules that dictate not only her actions, but even her personal desires.'
    }
  },
  {
    id: 12,
    chapter: 'Ch.5 Lord of the Rings',
    sentence: 'Unrecognizable ruins of once great buildings. Coveted magical habitations standing on their last fragile legs.',
    chunks: [
      { en: 'Unrecognizable ruins of once great buildings.', zh: '曾经宏伟建筑面目全非的废墟。', role: '碎片短语' },
      { en: 'Coveted magical habitations', zh: '令人向往的魔法居所', role: '中心名词' },
      { en: 'standing on their last fragile legs.', zh: '依靠最后几条脆弱的腿勉强站立（摇摇欲坠）。', role: '习语修饰' }
    ],
    recall: {
      before: 'Coveted magical habitations ',
      answer: 'standing on their last fragile legs',
      after: '.',
      hintZh: '依靠最后几条脆弱的腿站立（快垮了）'
    },
    paraphrase: {
      promptZh: '用自己的话转述：“那些曾经了不起的魔法建筑如今都破败了，勉强撑着最后一口气”。',
      starters: ['These once-grand magical places are barely...', 'What used to be treasured sanctuaries are now...'],
      sample: 'The once-admired magical homes are worn down and barely holding together.'
    }
  },
  {
    id: 13,
    chapter: 'Ch.5 Lord of the Rings',
    sentence: "Making the world more dark and soulless. It's the complete opposite of our contemporary belief of progress.",
    chunks: [
      { en: 'Making the world more dark and soulless.', zh: '让世界变得更加阴暗、没有灵魂。', role: '结果' },
      { en: "It's the complete opposite of", zh: '这与……完全相反', role: '主干' },
      { en: 'our contemporary belief of progress.', zh: '我们当代对“进步”的信念。', role: '名词短语' }
    ],
    recall: {
      before: "It's ",
      answer: 'the complete opposite of our contemporary belief of progress',
      after: '.',
      hintZh: '与我们当代的进步观完全相反'
    },
    paraphrase: {
      promptZh: '用自己的话转述：“现代人觉得工业发展是进步，但在这里恰恰相反，它让世界变暗了”。',
      starters: ['Whereas people today see industry as moving forward, this...', 'It flips the modern idea of progress upside down by...'],
      sample: 'Today we equate technology with progress, yet Tolkien frames it as the exact opposite—a loss of spirit.'
    }
  },
  {
    id: 14,
    chapter: 'Ch.5 Lord of the Rings',
    sentence: 'Almost like Tolkien is making the argument that by straying away from the purity of nature, we are straying away from our own humanity, from our roots.',
    chunks: [
      { en: 'Almost like Tolkien is making the argument that', zh: '几乎就像托尔金在提出这个论点：', role: '引出' },
      { en: 'by straying away from the purity of nature,', zh: '通过偏离自然的纯净，', role: '方式状语' },
      { en: 'we are straying away from our own humanity, from our roots.', zh: '我们正在偏离我们自己的人性、偏离我们的根。', role: '主干' }
    ],
    recall: {
      before: 'by straying away from the purity of nature, ',
      answer: 'we are straying away from our own humanity, from our roots',
      after: '.',
      hintZh: '我们正在偏离我们自己的人性、偏离我们的根'
    },
    paraphrase: {
      promptZh: '用自己的话转述：“托尔金的意思好像是：人离开自然越远，就越丢失自己本来的样子”。',
      starters: ['Tolkien seems to suggest that losing touch with nature means...', 'When we drift away from the natural world, we...'],
      sample: 'Tolkien implies that disconnecting from pure nature also disconnects us from what makes us human.'
    }
  },
  {
    id: 15,
    chapter: 'Ch.6 OMORI',
    sentence: 'This massive, vibrant, colorful playground with all these different little critters and fun characters in Headspace is actually just a pretty underwhelming, trash-littered playground where homeless people reside in the real world.',
    chunks: [
      { en: 'This massive, vibrant, colorful playground', zh: '这个巨大、生机勃勃、五彩斑斓的游乐场', role: '主语' },
      { en: 'with all these different little critters and fun characters in Headspace', zh: '带有各种不同小生物和有趣角色的脑海世界里', role: '修饰' },
      { en: 'is actually just', zh: '实际上仅仅是', role: '系动词' },
      { en: 'a pretty underwhelming, trash-littered playground', zh: '一个相当令人失望、遍地垃圾的游乐场', role: '表语' },
      { en: 'where homeless people reside in the real world.', zh: '现实世界里无家可归者栖身的地方。', role: '定语从句' }
    ],
    recall: {
      before: 'is actually just ',
      answer: 'a pretty underwhelming, trash-littered playground',
      after: ' where homeless people reside in the real world.',
      hintZh: '一个相当令人失望、遍地垃圾的游乐场'
    },
    paraphrase: {
      promptZh: '用自己的话转述：“梦里那个超热闹漂亮的游乐场，现实里其实又破又脏，还是流浪者栖身的地方”。',
      starters: ['What looks bright and exciting in his head turns out to be...', 'In reality, the colorful dream park is just...'],
      sample: 'The vivid playground from his imagination is, in real life, a dull, trash-strewn park where unhoused people live.'
    }
  },
  {
    id: 16,
    chapter: 'Ch.6 OMORI',
    sentence: "And I think that's what magic really is. It's an unstructured view of the world. It's not fully understanding the world yet, and being able to fill in your own meaning where none has already been filled in for you.",
    chunks: [
      { en: "And I think that's what magic really is.", zh: '而且我认为这就是魔法真正的样子。', role: '引出' },
      { en: "It's an unstructured view of the world.", zh: '它是对世界的一种非结构化看法。', role: '定义' },
      { en: "It's not fully understanding the world yet,", zh: '是还没有完全理解这个世界，', role: '补充' },
      { en: 'and being able to fill in your own meaning', zh: '并且能够自己往里填补意义', role: '动名词解释' },
      { en: 'where none has already been filled in for you.', zh: '在还没有人替你填好意义的地方。', role: '地点状语' }
    ],
    recall: {
      before: 'and being able to ',
      answer: 'fill in your own meaning',
      after: ' where none has already been filled in for you.',
      hintZh: '自己往里填补意义'
    },
    paraphrase: {
      promptZh: '用自己的话转述：“所谓魔法，就是世界还没被规则写死之前，你可以自己给它编故事、加意义”。',
      starters: ['Magic means seeing the world without fixed labels, so you can...', 'When nothing is pre-defined for you, you get to...'],
      sample: 'Magic is looking at an open world without preset rules and inventing your own meaning for what you see.'
    }
  },
  {
    id: 17,
    chapter: 'Ch.6 OMORI',
    sentence: "It's the blending of imagination and reality, fixating on parts of the world that spark your joy and wonder and omitting what limits or spoils it.",
    chunks: [
      { en: "It's the blending of imagination and reality,", zh: '它是想象与现实的混合，', role: '主干' },
      { en: 'fixating on parts of the world that spark your joy and wonder', zh: '紧盯着世界上那些点燃你喜悦和惊奇的部分', role: '分词 1' },
      { en: 'and omitting what limits or spoils it.', zh: '并省去（忽略）那些限制或破坏它的东西。', role: '分词 2' }
    ],
    recall: {
      before: 'fixating on parts of the world that spark your joy and wonder and ',
      answer: 'omitting what limits or spoils it',
      after: '.',
      hintZh: '省去/忽略掉限制或破坏它的部分'
    },
    paraphrase: {
      promptZh: '用自己的话转述：“把注意力全放在开心神奇的地方，把扫兴和限制自动屏蔽掉”。',
      starters: ['Kids focus tightly on what excites them while...', 'It mixes fantasy with real life by keeping the fun parts and...'],
      sample: 'You blend fantasy with reality by zooming in on what excites you and leaving out whatever ruins the mood.'
    }
  },
  {
    id: 18,
    chapter: 'Ch.7 Minecraft',
    sentence: "You're not out in the woods earning scratches from the branches you pick off the ground or carefully watching your footing as you're climbing a tree.",
    chunks: [
      { en: "You're not out in the woods", zh: '你并不是真的在树林外面', role: '主干' },
      { en: 'earning scratches from the branches you pick off the ground', zh: '因为捡地上的树枝而（在身上）挣来划痕', role: '分词 1' },
      { en: "or carefully watching your footing as you're climbing a tree.", zh: '或者爬树时小心看着脚下的落脚点。', role: '分词 2' }
    ],
    recall: {
      before: "You're not out in the woods ",
      answer: 'earning scratches from the branches you pick off the ground',
      after: " or carefully watching your footing as you're climbing a tree.",
      hintZh: '从地上捡树枝而留下（挣来）划痕'
    },
    paraphrase: {
      promptZh: '用自己的话转述：“你并没有真的在野外玩到被树枝划伤，也没有真在爬树看脚下”。',
      starters: ['Unlike playing outdoors, you are not actually risking...', 'Sitting indoors means you never actually get...'],
      sample: 'You are not really outside getting scraped by fallen branches or watching your step while climbing a tree.'
    }
  },
  {
    id: 19,
    chapter: 'Ch.7 Minecraft',
    sentence: 'Where the stick challenges my own personal metaphorical and creative thinking, the sword has already done the imagination part for me.',
    chunks: [
      { en: 'Where the stick challenges', zh: '在木棍挑战（激发）……的地方，', role: '对比从句' },
      { en: 'my own personal metaphorical and creative thinking,', zh: '我个人的隐喻思维和创造性思考，', role: '宾语' },
      { en: 'the sword has already done the imagination part for me.', zh: '那把剑已经替我把“想象”的那部分做完了。', role: '主句' }
    ],
    recall: {
      before: 'Where the stick challenges my own personal metaphorical and creative thinking, ',
      answer: 'the sword has already done the imagination part for me',
      after: '.',
      hintZh: '那把剑已经替我把想象的部分做完了'
    },
    paraphrase: {
      promptZh: '用自己的话转述：“普通木棍逼着我自己去想象它是什么，但游戏里的宝剑已经被设计死了，不用我想”。',
      starters: ['A plain stick forces me to invent what it is, whereas a designed sword...', 'With a pre-made sword, the designer has already...'],
      sample: 'A plain stick pushes me to imagine what it could be, while a pre-made sword takes away the need to imagine.'
    }
  },
  {
    id: 20,
    chapter: 'Ch.7 Minecraft',
    sentence: "It's not a matter of a stick and a sword. It's a matter of the world and a mere projection of it. It's a matter of freedom.",
    chunks: [
      { en: "It's not a matter of a stick and a sword.", zh: '这不是一根木棍和一把剑的问题。', role: '否定铺垫' },
      { en: "It's a matter of the world and a mere projection of it.", zh: '这是真实世界和它区区一个投影的问题。', role: '层进' },
      { en: "It's a matter of freedom.", zh: '这是自由的问题。', role: '收束' }
    ],
    recall: {
      before: "It's not a matter of a stick and a sword. ",
      answer: "It's a matter of the world and a mere projection of it",
      after: ". It's a matter of freedom.",
      hintZh: '这是世界和它区区一个投影的问题'
    },
    paraphrase: {
      promptZh: '用自己的话转述：“重点根本不是木棍和宝剑的区别，而是真实世界和屏幕投影的区别，是自由的区别”。',
      starters: ['The real issue is not toys or weapons, it is...', 'Ultimately, this comes down to reality versus a simulation—and...'],
      sample: 'This isn’t really about a stick versus a sword; it’s about real life versus a screen copy, and about being free.'
    }
  }
];

// 意群精确时间戳（Whisper 词级对齐，供 Step 2 逐块听/循环/跟读使用）
(function attachChunkTimings() {
  const TIMINGS = {
    0: [[0.0, 1.89], [1.77, 4.19], [4.57, 5.99], [5.87, 7.3]],
    1: [[0.0, 2.23], [2.11, 3.61], [4.29, 5.67], [5.55, 8.66]],
    2: [[0.0, 1.15], [1.03, 2.25], [2.13, 3.87], [3.75, 5.56]],
    3: [[0.0, 0.93], [1.09, 3.43], [3.89, 5.11], [4.99, 7.62]],
    4: [[0.0, 1.15], [1.43, 3.17], [3.05, 5.37], [5.25, 6.65]],
    5: [[0.0, 0.95], [0.83, 2.69], [2.57, 5.3]],
    6: [[0.0, 2.25], [2.13, 5.99], [5.87, 8.53]],
    7: [[0.0, 2.89], [2.77, 4.99], [4.87, 6.39], [6.85, 8.78]],
    8: [[0.0, 1.13], [1.01, 3.79], [4.29, 5.83], [5.71, 8.04]],
    9: [[0.0, 2.43], [2.67, 4.05], [3.93, 6.29], [6.79, 8.42]],
    10: [[0.0, 1.03], [0.91, 3.07], [3.75, 6.1]],
    11: [[0.0, 2.15], [2.03, 4.63], [4.91, 6.94]],
    12: [[0.0, 2.69], [2.97, 4.61], [4.49, 6.78]],
    13: [[0.0, 2.17], [2.77, 4.07], [3.95, 6.35]],
    14: [[0.0, 2.53], [2.41, 4.65], [5.23, 8.8]],
    15: [[0.0, 2.35], [2.23, 6.19], [6.07, 7.41], [7.29, 10.15], [10.05, 13.11]],
    16: [[0.0, 2.43], [3.01, 5.47], [5.97, 8.79], [9.13, 11.89], [11.77, 15.12]],
    17: [[0.0, 2.67], [3.39, 6.65], [7.09, 9.32]],
    18: [[0.0, 1.55], [1.43, 4.79], [5.35, 8.76]],
    19: [[0.0, 1.67], [1.55, 4.89], [5.35, 8.7]],
    20: [[0.0, 2.39], [2.71, 5.39], [5.17, 7.5]]
  };
  const DURS = {
    0: 7.3, 1: 8.66, 2: 5.56, 3: 7.62, 4: 6.65, 5: 5.3, 6: 8.53,
    7: 8.78, 8: 8.04, 9: 8.42, 10: 6.1, 11: 6.94, 12: 6.78, 13: 6.35,
    14: 8.8, 15: 13.11, 16: 15.12, 17: 9.32, 18: 8.76, 19: 8.7, 20: 7.5
  };
  window.SENTENCE_DATA.slice(0, 21).forEach((item) => {
    const ts = TIMINGS[item.id] || [];
    item.dur = DURS[item.id] || 0;
    item.chunks.forEach((c, ci) => {
      if (ts[ci]) { c.start = ts[ci][0]; c.end = ts[ci][1]; }
    });
  });
})();

// 追加 7 个整章连听/连读 + 1 个全篇 21 句通听（单一数据源合并）
(function appendEnglishSections() {
  const base = window.SENTENCE_DATA.slice(0, 21);
  const groups = [
    { ch: 'Ch.1 Intro', audio: 'audio/ch-0.mp3', ids: [0, 1, 2], label: '整章 1 · Ch.1 Intro（3句连听）' },
    { ch: 'Ch.2 Stand By Me', audio: 'audio/ch-1.mp3', ids: [3, 4, 5], label: '整章 2 · Ch.2 Stand By Me（3句连听）' },
    { ch: "Ch.3 Scavenger's Reign", audio: 'audio/ch-2.mp3', ids: [6, 7, 8], label: "整章 3 · Ch.3 Scavenger's Reign（3句连听）" },
    { ch: 'Ch.4 Studio Ghibli', audio: 'audio/ch-3.mp3', ids: [9, 10, 11], label: '整章 4 · Ch.4 Studio Ghibli（3句连听）' },
    { ch: 'Ch.5 Lord of the Rings', audio: 'audio/ch-4.mp3', ids: [12, 13, 14], label: '整章 5 · Ch.5 Lord of the Rings（3句连听）' },
    { ch: 'Ch.6 OMORI', audio: 'audio/ch-5.mp3', ids: [15, 16, 17], label: '整章 6 · Ch.6 OMORI（3句连听）' },
    { ch: 'Ch.7 Minecraft', audio: 'audio/ch-6.mp3', ids: [18, 19, 20], label: '整章 7 · Ch.7 Minecraft（3句连听）' },
    { ch: '全篇通听', audio: 'audio/ch-all.mp3', ids: base.map((_, i) => i), label: '全篇通听 · 完整 21 句连听/跟读' }
  ];

  const MACRO_BLUEPRINTS = {
    0: {
      anchors: [
        { en: 'beyond myself', zh: '突破自身视野' },
        { en: 'mountains like walls', zh: '群山如高墙困住自由' },
        { en: 'immersion in nature', zh: '沉浸自然' },
        { en: 'creativity', zh: '激发创造力' }
      ],
      compressionRounds: [
        { sec: 30, label: '第1档 · 30s 展开讲顺', tip: '顺着 4 个锚点把“为什么需要外部世界 + 群山隐喻 + 自然与创造力”讲成连贯 2–3 句。' },
        { sec: 12, label: '第2档 · 12s 一句话抓神', tip: '砍掉细节，1 句话说清本章核心判断。' }
      ],
      oneLiner: 'Stepping outside our cramped routines into raw nature unlocks creativity we could never reach inside our own walls.',
      frames: [
        {
          role: '突破局限',
          pattern: "far beyond what's right in front of me",
          starter: "It opens up ideas far beyond what's right in front of me,",
          matchKeys: ['far beyond', 'in front of'],
          zh: '用空间感代替干巴巴的 “more than I know”，画面立刻拉开纵深。',
          example: "Learning a tough solo pushes my ears far beyond what's right in front of me."
        },
        {
          role: '具象比喻',
          pattern: 'like [X] caging someone in and stripping them of [Y]',
          starter: 'It feels like huge walls caging me in and stripping me of',
          matchKeys: ['caging', 'stripping'],
          zh: '两个分词并列（关住 + 剥夺），把抽象的“压抑感”写得极具身体压迫感。',
          example: 'Scrolling endlessly feels like an invisible wall caging me in and stripping me of real focus.'
        }
      ],
      transfer: {
        promptZh: '聊聊你练琴、学习或日常工作：什么时候你会觉得被习惯“困住了”？又是什么让你接触到平时碰不到的视野？（请嵌入上方至少 1 个模具）',
        starters: [
          "Doomscrolling every night feels like a wall caging me in and stripping me of...",
          "Trying a song outside my comfort zone takes me far beyond what's right in front of me..."
        ],
        sample: "Endless scrolling feels like a quiet wall caging me in and stripping me of curiosity, while tackling new music pushes me far beyond what's right in front of me."
      }
    },
    1: {
      anchors: [
        { en: 'dwarfed by nature', zh: '被自然衬托得渺小' },
        { en: 'part of the whole', zh: '只是整体一部分' },
        { en: 'creeping realization', zh: '渐生的忧伤察觉' },
        { en: 'sustaining yet indifferent', zh: '养育却冷漠' }
      ],
      compressionRounds: [
        { sec: 30, label: '第1档 · 30s 展开讲顺', tip: '把“渺小感 → 旅程中的忧伤 → 自然冷漠”这条情绪弧线串顺。' },
        { sec: 12, label: '第2档 · 12s 一句话抓神', tip: '压成一句话，点出“滋养”与“冷漠”的反差。' }
      ],
      oneLiner: 'The boys slowly realize that the vast nature shaping their childhood stays wholly indifferent to their lives.',
      frames: [
        {
          role: '心理推进',
          pattern: 'share a creeping realization that...',
          starter: 'Over time, you get a creeping realization that',
          matchKeys: ['creeping realization'],
          zh: 'creeping 写出“慢慢爬上心头、挡不住”的觉察过程，比 suddenly realize 更细腻。',
          example: 'After months of practice, I had a creeping realization that raw speed never hides sloppy timing.'
        },
        {
          role: '张力对比',
          pattern: 'A [X] that, while [doing A], is wholly indifferent to [B]',
          starter: "It's a world that, while shaping me, is wholly indifferent to",
          matchKeys: ['while', 'indifferent to'],
          zh: '用 while 插入语把“好处”和“冷漠”硬焊在一句话里，张力拉满。',
          example: 'A metronome is a tool that, while sharpening your groove, is wholly indifferent to your excuses.'
        }
      ],
      transfer: {
        promptZh: '想想某个“既塑造你、却又完全不迁就你”的事物（如节拍器、时间、市场、英语语速）：它怎么让你产生一种慢慢清醒的认识？（请嵌入上方至少 1 个模具）',
        starters: [
          'Listening back to my raw takes gave me a creeping realization that...',
          'The metronome is a teacher that, while shaping my rhythm, is wholly indifferent to...'
        ],
        sample: 'Recording against a click gave me a creeping realization that time is a force that, while shaping my playing, is wholly indifferent to how confident I feel.'
      }
    },
    2: {
      anchors: [
        { en: 'at the mercy of', zh: '任凭生态摆布' },
        { en: 'no regard for humans', zh: '不顾及人类' },
        { en: 'mutually inclusive', zh: '伤害与益处共生' },
        { en: 'danger = healing', zh: '危险等同治愈' }
      ],
      compressionRounds: [
        { sec: 30, label: '第1档 · 30s 展开讲顺', tip: '讲清角色的无力感，再引出“伤害与治愈缺一不可”的核心哲学。' },
        { sec: 12, label: '第2档 · 12s 一句话抓神', tip: '一句话收束“风险”和“收获”绑定共生的道理。' }
      ],
      oneLiner: 'In an untamed world that ignores human safety, danger and healing are mutually inclusive halves of the same experience.',
      frames: [
        {
          role: '辩证绑定',
          pattern: '[A] and [B] are mutually inclusive — one doesn’t exist without the other',
          starter: 'In real growth, frustration and progress are mutually inclusive and',
          matchKeys: ['mutually inclusive', 'without the other'],
          zh: '说理神器：用来反驳“只要好处不要代价”的幼稚想法，逻辑极稳。',
          example: 'Mistakes and mastery are mutually inclusive, and one doesn’t exist without the other.'
        },
        {
          role: '反差定调',
          pattern: 'paradoxically equates [A] to [B]',
          starter: 'In a weird way, deliberate practice paradoxically equates',
          matchKeys: ['equates', 'paradoxically', 'oxymoronically'],
          zh: '把两个看似对立的词强行画等号，制造让人停下来细想的评论感。',
          example: 'Good ear training paradoxically equates awkward failure to real progress.'
        }
      ],
      transfer: {
        promptZh: '聊聊练琴或学英语里哪两件“相反的东西”其实是捆在一起的？（如挫败与突破、慢与快、枯燥与自由。请嵌入上方至少 1 个模具）',
        starters: [
          'For anyone learning guitar, discomfort and growth are mutually inclusive because...',
          'In hindsight, that tough week paradoxically equated...'
        ],
        sample: 'In language learning, embarrassment and fluency are mutually inclusive and one doesn’t exist without the other; real speaking paradoxically equates awkward mistakes to faster growth.'
      }
    },
    3: {
      anchors: [
        { en: 'slapped by reality', zh: '被城市现实撞醒' },
        { en: 'echo of magic', zh: '旧时代的残留' },
        { en: 'no place in the city', zh: '城市容不下魔法' },
        { en: 'structural framework', zh: '规则框架规定一切' }
      ],
      compressionRounds: [
        { sec: 30, label: '第1档 · 30s 展开讲顺', tip: '对比魔法与冷酷都市，落脚到社会框架如何束缚个体渴望。' },
        { sec: 12, label: '第2档 · 12s 一句话抓神', tip: '1 句话点出“现代结构挤掉了魔法与自由”。' }
      ],
      oneLiner: 'Modern urban life slaps Kiki with a rigid framework that leaves no room for magic and dictates even what she desires.',
      frames: [
        {
          role: '强烈冲击',
          pattern: 'be slapped in the face with the crushing reality of [X]',
          starter: 'The moment I heard my recording, I was slapped in the face with the crushing reality of',
          matchKeys: ['slapped in the face'],
          zh: '画面感炸裂的动词短语，用来描述“幻想破灭、突然面对真相”的瞬间。',
          example: 'The first time I played without backing guitar, I was slapped in the face with the crushing reality of my own timing.'
        },
        {
          role: '排比控诉',
          pattern: 'stuck in a framework telling us how to [A], what to [B], what to [C]',
          starter: "It's easy to get stuck in a framework telling us how to",
          matchKeys: ['stuck in', 'framework', 'telling'],
          zh: '连用三个疑问词排比，节奏越读越紧，控诉“被规则安排得明明白白”。',
          example: 'Social feeds trap us in a framework telling us what to watch, what to enjoy, what to chase.'
        }
      ],
      transfer: {
        promptZh: '描述一次“被现实迎面撞醒”的体验（比如回听自己干声录音/第一次脱稿说英语），或者吐槽算法如何替我们决定喜欢什么。（请嵌入上方至少 1 个模具）',
        starters: [
          'Hearing my dry guitar track left me slapped in the face with the crushing reality of...',
          'Recommendation algorithms keep us stuck in a framework telling us...'
        ],
        sample: 'Listening to my raw voice slapped me in the face with the crushing reality of my habits, yet it shook me out of a framework telling me what to sound like and what to enjoy.'
      }
    },
    4: {
      anchors: [
        { en: 'ruins on fragile legs', zh: '魔法居所摇摇欲坠' },
        { en: 'dark and soulless', zh: '阴暗失去灵魂' },
        { en: 'opposite of progress', zh: '颠覆进步观' },
        { en: 'straying from roots', zh: '远离自然即失人性' }
      ],
      compressionRounds: [
        { sec: 30, label: '第1档 · 30s 展开讲顺', tip: '从废墟画面切入，推进到“托尔金反转了现代进步观”。' },
        { sec: 12, label: '第2档 · 12s 一句话抓神', tip: '用因果对比一句话压出“离根越远，失人越多”。' }
      ],
      oneLiner: 'Tolkien flips modern progress upside down, warning that straying from pure nature pulls us away from our own humanity.',
      frames: [
        {
          role: '翻转常识',
          pattern: "It's the complete opposite of our contemporary belief of [X]",
          starter: "It's the complete opposite of our contemporary belief of",
          matchKeys: ['complete opposite'],
          zh: '先立起大家习以为常的观念，再一刀反转，评论写作最抓人的起手式。',
          example: "Slowing down to 50% speed feels like the complete opposite of our contemporary belief of fast results."
        },
        {
          role: '层进警示',
          pattern: 'by straying away from [A], we are straying away from [B]',
          starter: 'By straying away from basic fundamentals, we are straying away from',
          matchKeys: ['straying away'],
          zh: '同一动词复现，形成镜像回响，把表层行为直接拉升到本质损失。',
          example: 'By straying away from active listening, we are straying away from owning the language.'
        }
      ],
      transfer: {
        promptZh: '选一个你反感“盲目追求效率/捷径”的领域（如慢练基本功、手写思考、深度阅读），翻转大家的流行认知。（请嵌入上方至少 1 个模具）',
        starters: [
          "Patient repetition is the complete opposite of our contemporary belief of...",
          'By straying away from real hands-on practice, we are straying away from...'
        ],
        sample: "Practicing slowly is the complete opposite of our contemporary belief of instant progress, because by straying away from patience, we are straying away from real craftsmanship."
      }
    },
    5: {
      anchors: [
        { en: 'vibrant dream park', zh: '梦境游乐场鲜活绚丽' },
        { en: 'trash-littered reality', zh: '现实破败冷清' },
        { en: 'unstructured world', zh: '非结构化的世界' },
        { en: 'fill in own meaning', zh: '自己填补意义' },
        { en: 'omitting what limits', zh: '屏蔽扫兴与限制' }
      ],
      compressionRounds: [
        { sec: 40, label: '第1档 · 40s 展开讲顺', tip: '这章原声最长，先讲清梦境 vs 现实反差，再给出“魔法 = 自己填意义”的定义。' },
        { sec: 15, label: '第2档 · 15s 一句话抓神', tip: '浓缩成一句关于“想象力与留白”的定义金句。' }
      ],
      oneLiner: 'Real magic is looking at an unstructured world and filling in joy and meaning before reality boxes it in.',
      frames: [
        {
          role: '虚实剥离',
          pattern: 'What looks [A] in... is actually just [B] in...',
          starter: 'What looks effortless on stage is actually just',
          matchKeys: ['actually just'],
          zh: '先铺华丽形容词再突然摔回冷酷真相，反差感越狠越让人印象深刻。',
          example: 'What looks like sudden genius in a video is actually just hours of quiet, repetitive drilling.'
        },
        {
          role: '重新定义',
          pattern: "And I think that's what [X] really is — being able to fill in your own meaning where none has been filled in for you",
          starter: "And I think that's what real learning really is — being able to fill in your own meaning",
          matchKeys: ['fill in', 'meaning'],
          zh: '“给概念下新定义”的绝佳模板，特别适合观点收尾。',
          example: "That's what improvisation really is: filling in your own meaning where no tab has been written for you."
        }
      ],
      transfer: {
        promptZh: '揭开一件“表面光鲜、背后朴素”的事，或者用自己的话重新定义“什么是真正的学习 / 真正的创作 / 真正的酷”。（请嵌入上方至少 1 个模具）',
        starters: [
          'What looks glamorous in a five-minute clip is actually just...',
          "And I think that's what fluency really is — being able to fill in your own meaning..."
        ],
        sample: "What looks effortless on camera is actually just quiet daily repetition; to me, real artistry is being able to fill in your own meaning where no script exists."
      }
    },
    6: {
      anchors: [
        { en: 'real woods scratches', zh: '真实林间的划痕' },
        { en: 'stick demands thinking', zh: '木棍逼你去想象' },
        { en: 'sword already designed', zh: '宝剑替你设计完了' },
        { en: 'world vs projection', zh: '真实世界 vs 投影' },
        { en: 'matter of freedom', zh: '归根结底是自由' }
      ],
      compressionRounds: [
        { sec: 30, label: '第1档 · 30s 展开讲顺', tip: '把“真实划痕 → 木棍 vs 宝剑 → 真实世界与自由”三步推演完整讲出来。' },
        { sec: 12, label: '第2档 · 12s 一句话抓神', tip: '用一句排比直接亮出整章乃至全篇的终极底牌。' }
      ],
      oneLiner: "It's not about a stick versus a sword; a pre-made world steals the imagination that keeps us free.",
      frames: [
        {
          role: '高下立判',
          pattern: 'Where [A] challenges my own [X], [B] has already done the [Y] part for me',
          starter: 'Where figuring it out myself challenges my own ear, a ready-made answer has already done the',
          matchKeys: ['challenges', 'already done'],
          zh: '全篇最值钱的对比模具！用 Where 领起，干净利落地说明“现成工具偷走了什么能力”。',
          example: 'Where transcribing by ear challenges my musical instinct, downloading a tab has already done the listening part for me.'
        },
        {
          role: '拔高收束',
          pattern: "It's not a matter of [A] and [B]. It's a matter of [C].",
          starter: "It's not a matter of speed and shortcuts. It's a matter of",
          matchKeys: ['not a matter of', "isn't a matter of", 'matter of'],
          zh: '三连击金句结尾：否定表象 → 升级对比 → 砸出单一核心词，气场直接拉满。',
          example: "It's not a matter of hard work and talent. It's a matter of attention. It's a matter of honesty."
        }
      ],
      transfer: {
        promptZh: '对比“亲手折腾”（如自己扒谱、自己造句、自己写笔记）和“现成代劳”（如抄谱、让 AI 全写），并用 It’s not a matter of... 拔高收尾。（请嵌入上方至少 1 个模具）',
        starters: [
          'Where writing my own sentence challenges my thinking, letting AI finish it has already done...',
          "It's not a matter of tools and templates. It's a matter of..."
        ],
        sample: "Where writing my own line challenges my brain, letting AI rewrite everything has already done the thinking part for me. It's not a matter of convenience and speed. It's a matter of ownership."
      }
    },
    7: {
      anchors: [
        { en: 'nature sparks creativity', zh: '自然滋养创造力' },
        { en: 'indifferent yet healing', zh: '冷漠危险却治愈' },
        { en: 'cities cage magic', zh: '现代框架抹杀魔法' },
        { en: 'fill in own meaning', zh: '留白让人自造意义' },
        { en: 'freedom vs projection', zh: '真实自由 vs 屏幕投影' }
      ],
      compressionRounds: [
        { sec: 90, label: '第1轮 · 90s 完整脉络', tip: '标准 4-3-2 压缩：用 90 秒按 5 个锚点串起整篇逻辑，不追求原词，把故事讲通。' },
        { sec: 60, label: '第2轮 · 60s 削枝留干', tip: '同一份内容砍掉三分之一时间！删掉废话和停顿，只留主干判断与例子。' },
        { sec: 30, label: '第3轮 · 30s 电梯演讲', tip: '极限压缩！像在电梯里向朋友安利这个视频，30 秒讲透它的灵魂。' }
      ],
      oneLiner: 'Raw nature stays indifferent to us yet leaves room to invent our own meaning—something pre-packaged digital worlds quietly take away.',
      frames: [
        {
          role: '辩证绑定',
          pattern: '[A] and [B] are mutually inclusive',
          starter: 'Freedom and friction are mutually inclusive —',
          matchKeys: ['mutually inclusive', 'without the other'],
          zh: '全篇哲学底座：好与坏、危险与治愈、摩擦与自由无法拆开。',
          example: 'Risk and discovery are mutually inclusive; one doesn’t exist without the other.'
        },
        {
          role: '重新定义',
          pattern: 'fill in your own meaning where none has been filled in for you',
          starter: 'We grow most when we can fill in our own meaning',
          matchKeys: ['fill in', 'meaning'],
          zh: '全篇精神内核：未被写死的地方，才有想象力落脚。',
          example: 'Great stories leave empty space so readers can fill in their own meaning.'
        },
        {
          role: '拔高收束',
          pattern: "It's not a matter of [A]. It's a matter of [B].",
          starter: "Ultimately, it's not a matter of nostalgia. It's a matter of",
          matchKeys: ['not a matter of', "isn't a matter of", 'matter of'],
          zh: '终局金句模具：一句话穿透表象，直接定性整篇主旨。',
          example: "It's not a matter of old toys versus new screens. It's a matter of agency and freedom."
        }
      ],
      transfer: {
        promptZh: '终极迁移：在 AI 与高度预制的时代，为什么我们依然需要保留“亲手折腾、自己犯错”的空间？试着用 2–4 句话把你的判断压紧、讲出分量。（请嵌入上方至少 1 个模具）',
        starters: [
          'In an AI-packaged world, effort and understanding are still mutually inclusive because...',
          "Ultimately, it's not a matter of efficiency. It's a matter of..."
        ],
        sample: "In an AI-packaged world, friction and real mastery remain mutually inclusive. We grow only when we fill in our own meaning—so it's not a matter of faster output, it's a matter of staying genuinely free."
      }
    }
  };

  groups.forEach((g, gi) => {
    const picked = g.ids.map((i) => base[i]);
    const mergedSentence = picked.map((p, k) => `${k + 1}. ${p.sentence}`).join('\n');
    const mergedChunks = [];
    let offsetSec = 0;
    picked.forEach((p, k) => {
      if (k > 0) offsetSec += 0.45;
      p.chunks.forEach((c) => mergedChunks.push({
        en: c.en,
        zh: c.zh,
        role: `#${k + 1} ${c.role}`,
        start: typeof c.start === 'number' ? Number((offsetSec + c.start).toFixed(3)) : undefined,
        end: typeof c.end === 'number' ? Number((offsetSec + c.end).toFixed(3)) : undefined
      }));
      offsetSec += (p.dur || 0);
    });
    const fullSample = gi === 7
      ? 'Across films and games from Stand By Me and Ghibli to OMORI and Minecraft, the speaker argues that raw, indifferent nature—even with its scrapes and dangers—gives children an unstructured space to invent their own meaning. Modern cities and pre-packaged digital worlds strip away that friction, doing the imagination work for us and quietly trading away our creative freedom.'
      : picked.map((p) => p.paraphrase.sample).join(' ');
    const macro = MACRO_BLUEPRINTS[gi];
    window.SENTENCE_DATA.push({
      id: 21 + gi,
      isSection: true,
      sourceIds: g.ids,
      sectionLabel: g.label,
      chapter: g.ch,
      audio: g.audio,
      sentence: mergedSentence,
      chunks: mergedChunks,
      recall: { before: '', answer: '', after: '', hintZh: '' },
      paraphrase: {
        promptZh: gi === 7
          ? '听完全篇 21 句后，盯着上方逻辑锚点链，用你自己的英文把整篇核心主旨压缩讲出来（建议先录 90s → 60s → 30s）。'
          : `听完整段「${g.ch}」后，不看原文，只看锚点词用你自己的英文抓住这段的核心意思与逻辑。`,
        starters: ['In this section, the speaker argues that...', 'The main point here is that...'],
        sample: fullSample
      },
      macro
    });
  });
})();
