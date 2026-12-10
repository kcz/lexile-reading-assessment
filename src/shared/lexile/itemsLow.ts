import type { ClozeOption, DifficultyBand, Genre, OptionKey } from '../types.js';

export interface RawClozeItemSeed {
  id: string;
  band: DifficultyBand;
  genre: Genre;
  title: string;
  passage: string;
  promptSentence: string;
  options: ClozeOption[];
  correctOption: OptionKey;
  isPictureScaffold?: boolean;
  pictureHintZh?: string;
  isNonfictionUnder500?: boolean;
}

/**
 * Band 1 (<200L) and Band 2 (200L-495L) Response-Illustrated Cloze items.
 * Band 1 includes picture-book scaffolding or <500w nonfiction cues (-120L rule).
 */
export const LOW_BAND_ITEM_SEEDS: RawClozeItemSeed[] = [
  // ================= BAND 1: EMERGENT (<200L) - LITERATURE =================
  {
    id: 'b1_lit_01',
    band: 'B1_EMERGENT',
    genre: 'literature',
    title: 'The Red Ball',
    passage:
      'Sam has a red ball. He gives it to his dog. The dog runs fast. Sam is happy.',
    promptSentence: 'Sam and his dog are having _____.',
    options: [
      { id: 'A', text: 'fun' },
      { id: 'B', text: 'snow' },
      { id: 'C', text: 'soup' },
      { id: 'D', text: 'homework' },
    ],
    correctOption: 'A',
    isPictureScaffold: true,
    pictureHintZh: '插图提示：小男孩和小狗在草地上开心地玩红色皮球。',
  },
  {
    id: 'b1_lit_02',
    band: 'B1_EMERGENT',
    genre: 'literature',
    title: 'A Nap in the Sun',
    passage:
      'The cat is tired. She finds a warm rug. She lies down in the sun. Now she is asleep.',
    promptSentence: 'The cat is taking a _____.',
    options: [
      { id: 'A', text: 'bath' },
      { id: 'B', text: 'nap' },
      { id: 'C', text: 'bus' },
      { id: 'D', text: 'cake' },
    ],
    correctOption: 'B',
    isPictureScaffold: true,
    pictureHintZh: '插图提示：阳光照在窗边的地毯上，小猫闭上眼睛睡觉。',
  },
  {
    id: 'b1_lit_03',
    band: 'B1_EMERGENT',
    genre: 'literature',
    title: 'Rain on the Hat',
    passage:
      'Water falls from the sky. Mia puts on her hat. She steps out the door. She plays in the water.',
    promptSentence: 'Outside Mia’s house, it is _____.',
    options: [
      { id: 'A', text: 'raining' },
      { id: 'B', text: 'snowing' },
      { id: 'C', text: 'night' },
      { id: 'D', text: 'dry' },
    ],
    correctOption: 'A',
    isPictureScaffold: true,
    pictureHintZh: '插图提示：女孩戴着黄色雨帽踩水坑。',
  },
  {
    id: 'b1_lit_04',
    band: 'B1_EMERGENT',
    genre: 'literature',
    title: 'Ten Apples',
    passage:
      'Mom has a big bag. Dad puts four apples in it. Ben puts six apples in it. Now the bag is full.',
    promptSentence: 'There are _____ apples in the bag.',
    options: [
      { id: 'A', text: 'two' },
      { id: 'B', text: 'four' },
      { id: 'C', text: 'six' },
      { id: 'D', text: 'ten' },
    ],
    correctOption: 'D',
    isPictureScaffold: true,
    pictureHintZh: '插图提示：袋子里装了红苹果和青苹果。',
  },
  {
    id: 'b1_lit_05',
    band: 'B1_EMERGENT',
    genre: 'literature',
    title: 'Lost Toy Duck',
    passage:
      'Leo lost his toy duck. He looks under the bed. No duck. He looks in the box. No duck. He sees it in the tub.',
    promptSentence: 'The toy duck was inside the _____.',
    options: [
      { id: 'A', text: 'bed' },
      { id: 'B', text: 'box' },
      { id: 'C', text: 'tub' },
      { id: 'D', text: 'car' },
    ],
    correctOption: 'C',
    isPictureScaffold: true,
    pictureHintZh: '插图提示：男孩在浴缸里找到了黄色小鸭子。',
  },

  // ================= BAND 1: EMERGENT (<200L) - EXPOSITORY =================
  {
    id: 'b1_exp_01',
    band: 'B1_EMERGENT',
    genre: 'expository',
    title: 'What Frogs Do',
    passage:
      'A frog is small and green. A frog can jump on land. A frog can swim in water. Frogs live by the water.',
    promptSentence: 'Frogs can both jump and _____.',
    options: [
      { id: 'A', text: 'fly' },
      { id: 'B', text: 'swim' },
      { id: 'C', text: 'sing' },
      { id: 'D', text: 'drive' },
    ],
    correctOption: 'B',
    isNonfictionUnder500: true,
  },
  {
    id: 'b1_exp_02',
    band: 'B1_EMERGENT',
    genre: 'expository',
    title: 'How Plants Grow',
    passage:
      'A seed sits in the ground. Rain gives it water. The sun keeps it warm. Soon a green plant comes up.',
    promptSentence: 'A seed needs water and _____ to grow.',
    options: [
      { id: 'A', text: 'sun' },
      { id: 'B', text: 'ice' },
      { id: 'C', text: 'wind' },
      { id: 'D', text: 'rocks' },
    ],
    correctOption: 'A',
    isNonfictionUnder500: true,
  },
  {
    id: 'b1_exp_03',
    band: 'B1_EMERGENT',
    genre: 'expository',
    title: 'Wheels on the Road',
    passage:
      'A bike has two wheels. A car has four wheels. A big truck has six wheels. Wheels help cars go fast.',
    promptSentence: 'Wheels help cars and bikes _____.',
    options: [
      { id: 'A', text: 'sleep' },
      { id: 'B', text: 'float' },
      { id: 'C', text: 'move' },
      { id: 'D', text: 'hide' },
    ],
    correctOption: 'C',
    isNonfictionUnder500: true,
  },
  {
    id: 'b1_exp_04',
    band: 'B1_EMERGENT',
    genre: 'expository',
    title: 'Hot and Cold',
    passage:
      'Soup is very hot. We wait to eat it. Ice cream is very cold. It turns to water in the sun.',
    promptSentence: 'If ice cream gets warm, it will _____.',
    options: [
      { id: 'A', text: 'freeze' },
      { id: 'B', text: 'melt' },
      { id: 'C', text: 'boil' },
      { id: 'D', text: 'grow' },
    ],
    correctOption: 'B',
    isNonfictionUnder500: true,
  },
  {
    id: 'b1_exp_05',
    band: 'B1_EMERGENT',
    genre: 'expository',
    title: 'Day and Night',
    passage:
      'The sun comes up in the day. The sky is light and blue. At night the sky is dark. We can see the moon.',
    promptSentence: 'We usually see the moon at _____.',
    options: [
      { id: 'A', text: 'noon' },
      { id: 'B', text: 'breakfast' },
      { id: 'C', text: 'school' },
      { id: 'D', text: 'night' },
    ],
    correctOption: 'D',
    isNonfictionUnder500: true,
  },

  // ================= BAND 2: EARLY (200L-495L) - LITERATURE =================
  {
    id: 'b2_lit_01',
    band: 'B2_EARLY',
    genre: 'literature',
    title: 'The Picnic Basket',
    passage:
      'Emma packed sandwiches and sweet fruit in a basket. She walked to a big tree by the lake. A little gray squirrel ran onto her blanket. It looked right at the food.',
    promptSentence: 'The squirrel came close because it wanted _____.',
    options: [
      { id: 'A', text: 'food' },
      { id: 'B', text: 'water' },
      { id: 'C', text: 'shade' },
      { id: 'D', text: 'sleep' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b2_lit_02',
    band: 'B2_EARLY',
    genre: 'literature',
    title: 'Forgot the Key',
    passage:
      'Noah ran home from soccer practice before the rain started. He checked his pocket for the key. The key was not there. Then he saw his sister open the front window.',
    promptSentence: 'Noah felt relieved because his sister could _____.',
    options: [
      { id: 'A', text: 'find his soccer ball' },
      { id: 'B', text: 'open the front door' },
      { id: 'C', text: 'stop the dark rain' },
      { id: 'D', text: 'cook his dinner' },
    ],
    correctOption: 'B',
  },
  {
    id: 'b2_lit_03',
    band: 'B2_EARLY',
    genre: 'literature',
    title: 'Paper Boat Race',
    passage:
      'After the rain, water ran down the street. Maya made a blue paper boat. Her cousin made a white boat. Maya’s boat hit a leaf and stopped moving.',
    promptSentence: 'Maya’s boat stopped because it hit a _____.',
    options: [
      { id: 'A', text: 'stone' },
      { id: 'B', text: 'bridge' },
      { id: 'C', text: 'leaf' },
      { id: 'D', text: 'frog' },
    ],
    correctOption: 'C',
  },
  {
    id: 'b2_lit_04',
    band: 'B2_EARLY',
    genre: 'literature',
    title: 'A New Library Card',
    passage:
      'On Saturday morning, Oliver went to the library. He wrote his name on a new card. It was his first card. Now he could take three dinosaur books home.',
    promptSentence: 'The new card allowed Oliver to _____ books.',
    options: [
      { id: 'A', text: 'write' },
      { id: 'B', text: 'sell' },
      { id: 'C', text: 'paint' },
      { id: 'D', text: 'borrow' },
    ],
    correctOption: 'D',
  },
  {
    id: 'b2_lit_05',
    band: 'B2_EARLY',
    genre: 'literature',
    title: 'Sharing Warm Cakes',
    passage:
      'Mrs. Chen made warm cakes in her kitchen. Her neighbor Mr. Davis just got back from the doctor. She put four cakes on a plate and walked to his door.',
    promptSentence: 'Mrs. Chen brought cakes to Mr. Davis to be _____.',
    options: [
      { id: 'A', text: 'kind' },
      { id: 'B', text: 'noisy' },
      { id: 'C', text: 'famous' },
      { id: 'D', text: 'busy' },
    ],
    correctOption: 'A',
  },

  // ================= BAND 2: EARLY (200L-495L) - EXPOSITORY =================
  {
    id: 'b2_exp_01',
    band: 'B2_EARLY',
    genre: 'expository',
    title: 'Why Bees Dance',
    passage:
      'Honey bees live together in a busy home. One bee flies out to find bright flowers. When she comes back, she does a little dance. The dance tells other bees where to go.',
    promptSentence: 'A bee’s dance gives the group _____ about flowers.',
    options: [
      { id: 'A', text: 'honey' },
      { id: 'B', text: 'directions' },
      { id: 'C', text: 'music' },
      { id: 'D', text: 'seeds' },
    ],
    correctOption: 'B',
  },
  {
    id: 'b2_exp_02',
    band: 'B2_EARLY',
    genre: 'expository',
    title: 'How Turtles Stay Safe',
    passage:
      'A turtle walks very slowly on the trail. It cannot run away from a hungry fox. Instead, the turtle has a hard shell on its back. It hides inside when danger is near.',
    promptSentence: 'A turtle’s hard shell keeps it safe from _____.',
    options: [
      { id: 'A', text: 'sunlight' },
      { id: 'B', text: 'raindrops' },
      { id: 'C', text: 'predators' },
      { id: 'D', text: 'trees' },
    ],
    correctOption: 'C',
  },
  {
    id: 'b2_exp_03',
    band: 'B2_EARLY',
    genre: 'expository',
    title: 'Shadows Through the Day',
    passage:
      'When you stand in the sun, your body makes a dark shadow. In the early morning, the sun sits low in the sky. Your shadow looks very long. At noon, the sun is high and your shadow gets short.',
    promptSentence: 'Shadows change size as the sun’s _____ changes.',
    options: [
      { id: 'A', text: 'color' },
      { id: 'B', text: 'weight' },
      { id: 'C', text: 'sound' },
      { id: 'D', text: 'position' },
    ],
    correctOption: 'D',
  },
  {
    id: 'b2_exp_04',
    band: 'B2_EARLY',
    genre: 'expository',
    title: 'Using Glass Again',
    passage:
      'Old glass bottles take up lots of space in the trash. Clean glass can be melted in a hot factory. Workers shape the hot glass into new jars. That saves energy every day.',
    promptSentence: 'Old glass jars can be melted and made into _____.',
    options: [
      { id: 'A', text: 'new jars' },
      { id: 'B', text: 'food scraps' },
      { id: 'C', text: 'wooden boxes' },
      { id: 'D', text: 'paper bags' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b2_exp_05',
    band: 'B2_EARLY',
    genre: 'expository',
    title: 'Plants in the Desert',
    passage:
      'Very little rain falls in hot sandy places. Most green plants dry out in the heat. A desert plant keeps water inside its thick stem. Sharp needles keep thirsty animals away.',
    promptSentence: 'A desert plant survives because it _____ water.',
    options: [
      { id: 'A', text: 'wastes' },
      { id: 'B', text: 'stores' },
      { id: 'C', text: 'freezes' },
      { id: 'D', text: 'avoids' },
    ],
    correctOption: 'B',
  },
];
