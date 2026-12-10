import type { BookEntry } from '../types.js';

/**
 * Curated L-Scale Book Map spanning emergent picture books to advanced literature & nonfiction.
 * Supports [Reader - 100L, Reader + 50L] matching and Lexile Calculator demonstrations.
 */
export const LSCALE_BOOK_MAP: BookEntry[] = [
  {
    id: 'bk_01',
    title: 'Brown Bear, Brown Bear, What Do You See?',
    author: 'Bill Martin Jr.',
    genre: 'literature',
    lexile: 110,
    band: 'B1_EMERGENT',
    descriptionZh: '经典重复句型与高辨识插图绘本，适合刚建立基础视觉词感的启蒙读者。',
    sampleExcerpt:
      'Brown bear, brown bear, what do you see? I see a red bird looking at me. Red bird, red bird, what do you see? I see a yellow duck looking at me.',
  },
  {
    id: 'bk_02',
    title: 'Biscuit Finds a Friend',
    author: 'Alyssa Satin Capucilli',
    genre: 'literature',
    lexile: 180,
    band: 'B1_EMERGENT',
    descriptionZh: 'I Can Read 启蒙级小狗故事，句式简短、高频复现日常动词。',
    sampleExcerpt:
      'Here is Biscuit. Biscuit wants to play. Look at the little duck in the pond. Come here, little duck! Biscuit wags his tail.',
  },
  {
    id: 'bk_03',
    title: 'From Seed to Pumpkin',
    author: 'Wendy Pfeffer',
    genre: 'expository',
    lexile: 240,
    band: 'B2_EARLY',
    descriptionZh: '科普启蒙绘本，通过清晰时序讲述种子如何发芽、开花并结出南瓜。',
    sampleExcerpt:
      'When spring winds blow and warm the earth, a gardener plants tiny pumpkin seeds in soft soil. Soon cool rain helps the roots reach down.',
  },
  {
    id: 'bk_04',
    title: 'Frog and Toad Are Friends',
    author: 'Arnold Lobel',
    genre: 'literature',
    lexile: 400,
    band: 'B2_EARLY',
    descriptionZh: '温暖幽默的经典桥梁书，短篇章结构非常适合从绘本过渡到自主阅读。',
    sampleExcerpt:
      'Frog ran up the path to Toad’s house. He knocked on the front door. There was no answer. Toad shouted from inside that he was still asleep in his warm bed.',
  },
  {
    id: 'bk_05',
    title: 'Mercy Watson to the Rescue',
    author: 'Kate DiCamillo',
    genre: 'literature',
    lexile: 450,
    band: 'B2_EARLY',
    descriptionZh: '纽伯瑞得主创作的初级章节书，情节生动且词汇复现率友好。',
    sampleExcerpt:
      'Mr. Watson and Mrs. Watson have a pig named Mercy. Every evening they sing a bright song to her before she climbs onto their soft bed.',
  },
  {
    id: 'bk_06',
    title: 'National Geographic Kids: Sharks',
    author: 'Anne Schreiber',
    genre: 'expository',
    lexile: 510,
    band: 'B3_INTERMEDIATE',
    descriptionZh: '国家地理儿童分级科普，以清晰定义和事实短段介绍海洋生态。',
    sampleExcerpt:
      'Sharks have lived in Earth’s oceans for millions of years. Unlike bony fish, a shark’s skeleton is made of flexible cartilage, which helps it turn swiftly.',
  },
  {
    id: 'bk_07',
    title: 'Magic Tree House: Dinosaurs Before Dark',
    author: 'Mary Pope Osborne',
    genre: 'literature',
    lexile: 540,
    band: 'B3_INTERMEDIATE',
    descriptionZh: '广受欢迎的冒险桥梁系列，兼顾悬念推进与流畅基础句型。',
    sampleExcerpt:
      'Jack pushed his glasses into place and peered out the tree house window. Below the oak branches, a giant creature with leathery wings glided silently over the ferns.',
  },
  {
    id: 'bk_08',
    title: 'Charlotte’s Web',
    author: 'E.B. White',
    genre: 'literature',
    lexile: 680,
    band: 'B3_INTERMEDIATE',
    descriptionZh: '语言优美纯净的经典童话，适合训练跨段落情感共鸣与细节推理。',
    sampleExcerpt:
      'Every morning after breakfast, Wilbur walked out to the road with Fern and waited for the yellow school bus. He stood quietly under the apple tree while the mist lifted over the barn.',
  },
  {
    id: 'bk_09',
    title: 'Who Was Albert Einstein?',
    author: 'Jess Brallier',
    genre: 'expository',
    lexile: 780,
    band: 'B3_INTERMEDIATE',
    descriptionZh: '少年传记类非虚构读物，帮助读者熟悉时间线索与因果阐释句式。',
    sampleExcerpt:
      'Even as a young boy in Germany, Albert loved puzzling over invisible forces. When his father showed him a pocket compass, Albert marveled that an unseen magnetic field pulled the needle north.',
  },
  {
    id: 'bk_10',
    title: "Harry Potter and the Sorcerer's Stone",
    author: 'J.K. Rowling',
    genre: 'literature',
    lexile: 880,
    band: 'B4_ADVANCED',
    descriptionZh: '白皮书 Table 1 经典基准书目（880L），适合检验中长篇奇幻文学独立阅读能力。',
    sampleExcerpt:
      'Harry had never even heard of Hogwarts when the letters started dropping onto the doormat. Written in emerald-green ink on heavy parchment, each envelope bore his exact cupboard address.',
  },
  {
    id: 'bk_11',
    title: 'The Giver',
    author: 'Lois Lowry',
    genre: 'literature',
    lexile: 920,
    band: 'B4_ADVANCED',
    descriptionZh: '反乌托邦青少年经典，用克制而精准的散文探讨记忆与选择。',
    sampleExcerpt:
      'Jonas searched his memory for a moment when he had felt genuine fear rather than mild apprehension. Outside the orderly dwelling, evening announcements echoed calmly across the plaza.',
  },
  {
    id: 'bk_12',
    title: 'Hidden Figures (Young Readers’ Edition)',
    author: 'Margot Lee Shetterly',
    genre: 'expository',
    lexile: 980,
    band: 'B4_ADVANCED',
    descriptionZh: '航天史非虚构佳作，包含历史背景叙述与数学工程术语语境理解。',
    sampleExcerpt:
      'Before electronic computers filled government laboratories, teams of skilled mathematicians calculated orbital trajectories using slide rules and mechanical desk calculators.',
  },
  {
    id: 'bk_13',
    title: 'The Call of the Wild',
    author: 'Jack London',
    genre: 'literature',
    lexile: 1080,
    band: 'B4_ADVANCED',
    descriptionZh: '十九世纪末经典自然冒险小说，句式紧凑且富含动作与心理描写词汇。',
    sampleExcerpt:
      'Buck did not read the newspapers, or he would have known that trouble was brewing along the Puget Sound. Men who groped in the Arctic darkness had discovered yellow metal in frozen creeks.',
  },
  {
    id: 'bk_14',
    title: 'Sapiens (Adapted / Core Excerpts)',
    author: 'Yuval Noah Harari',
    genre: 'expository',
    lexile: 1220,
    band: 'B5_ACADEMIC',
    descriptionZh: '人类学与历史宏观论述，适合挑战抽象论证与长从句结构。',
    sampleExcerpt:
      'Unlike bees or ants, whose rigid social hierarchies are encoded almost entirely within genetic instincts, large human societies coordinate strangers through shared conceptual narratives and legal institutions.',
  },
  {
    id: 'bk_15',
    title: 'The Lexile Framework Whitepaper (Reference)',
    author: 'Colleen Lennon & Hal Burdick',
    genre: 'expository',
    lexile: 1350,
    band: 'B5_ACADEMIC',
    descriptionZh: '本次方案依据的 MetaMetrics 原版白皮书（封面标注 1350L），属于学术专业文本量级。',
    sampleExcerpt:
      'The Lexile Framework for Reading is a scientific, proven approach to reading and text measurement that places both student ability and text difficulty on the same developmental scale.',
  },
];
