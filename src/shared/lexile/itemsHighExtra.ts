import type { RawClozeItemSeed } from './itemsLow.js';

/**
 * 60 additional Band 3 (500L-845L), Band 4 (850L-1145L), and Band 5 (1150L+) Cloze items
 * expanding total Band 3-5 bank from 30 to 90 items (total item bank = 150 items).
 */
export const HIGH_BAND_EXTRA_SEEDS: RawClozeItemSeed[] = [
  // ================= BAND 3 EXTRA: LITERATURE (10) =================
  {
    id: 'b3_lit_06',
    band: 'B3_INTERMEDIATE',
    genre: 'literature',
    title: 'The Map in the Jar',
    passage:
      'While wading along the sandy creek after summer rain, Owen spotted a glass jar wedged between two smooth stones. Inside was a folded note drawn by neighborhood kids ten summers earlier. The faded ink showed paths leading to a crooked oak tree behind the old barn.',
    promptSentence: 'Owen found an old neighborhood _____ inside the glass jar.',
    options: [
      { id: 'A', text: 'map' },
      { id: 'B', text: 'coin' },
      { id: 'C', text: 'shell' },
      { id: 'D', text: 'key' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b3_lit_07',
    band: 'B3_INTERMEDIATE',
    genre: 'literature',
    title: 'A Stray Dog at the Station',
    passage:
      'Cold drizzle fell across the train platform while commuters hurried toward the exit gates. Near a wooden bench, a muddy terrier shivered beside an empty paper cup. Elena bought a warm meat bun from the kiosk and placed half of it gently on a napkin for the dog.',
    promptSentence: 'Elena shared part of her snack because the dog looked _____.',
    options: [
      { id: 'A', text: 'angry' },
      { id: 'B', text: 'hungry' },
      { id: 'C', text: 'dangerous' },
      { id: 'D', text: 'noisy' },
    ],
    correctOption: 'B',
  },
  {
    id: 'b3_lit_08',
    band: 'B3_INTERMEDIATE',
    genre: 'literature',
    title: 'The Late Science Model',
    passage:
      'Two days before the school science fair, Daniel’s cardboard volcano tore down the middle when his cat jumped onto the table. Instead of giving up, he asked his older sister to help tape the frame and mix fresh paste. By midnight, the volcano stood taller and sturdier than before.',
    promptSentence: 'With his sister’s help, Daniel managed to _____ his science project in time.',
    options: [
      { id: 'A', text: 'hide' },
      { id: 'B', text: 'cancel' },
      { id: 'C', text: 'repair' },
      { id: 'D', text: 'paint' },
    ],
    correctOption: 'C',
  },
  {
    id: 'b3_lit_09',
    band: 'B3_INTERMEDIATE',
    genre: 'literature',
    title: 'The Power Outage Evening',
    passage:
      'When thunder shook the roof, every lamp and television screen in the apartment flickered off at once. Rather than sitting bored in the dark, Grandma lit three tall candles and placed them on a tray. She began telling lively stories about traveling by steamboat when she was twelve.',
    promptSentence: 'Grandma’s stories turned a dark evening into a _____ time for the family.',
    options: [
      { id: 'A', text: 'lonely' },
      { id: 'B', text: 'scary' },
      { id: 'C', text: 'tiring' },
      { id: 'D', text: 'memorable' },
    ],
    correctOption: 'D',
  },
  {
    id: 'b3_lit_10',
    band: 'B3_INTERMEDIATE',
    genre: 'literature',
    title: 'Learning to Swim',
    passage:
      'Every Saturday at the community pool, Lucas clung tightly to the metal ladder while other kids dove across the deep lane. His coach never rushed him into deep water. Instead, they practiced blowing bubbles and kicking slowly in the shallow corner until Lucas finally floated on his own.',
    promptSentence: 'The coach’s patient lessons helped Lucas overcome his _____ of water.',
    options: [
      { id: 'A', text: 'fear' },
      { id: 'B', text: 'memory' },
      { id: 'C', text: 'plan' },
      { id: 'D', text: 'habit' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b3_lit_11',
    band: 'B3_INTERMEDIATE',
    genre: 'literature',
    title: 'The Community Garden',
    passage:
      'For years, the corner lot beside the bakery held nothing but weeds and cracked concrete. One spring, twelve families cleared away the stones and built six raised wooden flowerbeds. By July, neighbors were picking bright peppers, beans, and sunflowers from the shared plot.',
    promptSentence: 'Working together turned an empty lot into a _____ garden.',
    options: [
      { id: 'A', text: 'forgotten' },
      { id: 'B', text: 'thriving' },
      { id: 'C', text: 'crowded' },
      { id: 'D', text: 'frozen' },
    ],
    correctOption: 'B',
  },
  {
    id: 'b3_lit_12',
    band: 'B3_INTERMEDIATE',
    genre: 'literature',
    title: 'The Wrong Train',
    passage:
      'Busy reading her mystery novel, Chloe stepped onto the commuter train without checking the illuminated sign above the doors. Ten minutes later, the train crossed a river she had never seen before. Chloe calmly got off at the next platform and caught the return train back downtown.',
    promptSentence: 'Chloe rode past her usual stop because she was _____ her book.',
    options: [
      { id: 'A', text: 'looking for' },
      { id: 'B', text: 'tired of' },
      { id: 'C', text: 'absorbed in' },
      { id: 'D', text: 'worried about' },
    ],
    correctOption: 'C',
  },
  {
    id: 'b3_lit_13',
    band: 'B3_INTERMEDIATE',
    genre: 'literature',
    title: 'Winter Bird Feeder',
    passage:
      'After January frost covered the pine branches in ice, small sparrows hopped along the porch railing looking for crumbs. Maya hung a wooden feeder filled with sunflower seeds outside her bedroom window. Within an hour, bright red cardinals and sparrows arrived every morning for breakfast.',
    promptSentence: 'Maya hung the seed feeder to help winter birds find _____.',
    options: [
      { id: 'A', text: 'shade' },
      { id: 'B', text: 'music' },
      { id: 'C', text: 'branches' },
      { id: 'D', text: 'food' },
    ],
    correctOption: 'D',
  },
  {
    id: 'b3_lit_14',
    band: 'B3_INTERMEDIATE',
    genre: 'literature',
    title: 'The Two-Wheel Ride',
    passage:
      'For weeks, Sam rode his bicycle with training wheels clattering along the driveway. On Sunday afternoon, Dad unbolted both side wheels and held the back of the seat as Sam pedaled forward. When Sam glanced over his shoulder at the mailbox, he saw Dad standing ten yards behind him clapping.',
    promptSentence: 'Sam realized he had been balancing on two wheels all by _____.',
    options: [
      { id: 'A', text: 'himself' },
      { id: 'B', text: 'accident' },
      { id: 'C', text: 'night' },
      { id: 'D', text: 'force' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b3_lit_15',
    band: 'B3_INTERMEDIATE',
    genre: 'literature',
    title: 'Grandpa’s Pocket Compass',
    passage:
      'Before hiking up Cedar Hill, Grandpa handed Ethan a brass pocket compass with a glass face. Thick oak trees soon blocked their view of the valley below. Whenever the trail split into two paths, Ethan watched the red needle point north so they would not lose their way.',
    promptSentence: 'Ethan checked the compass needle to stay on the right _____.',
    options: [
      { id: 'A', text: 'bridge' },
      { id: 'B', text: 'direction' },
      { id: 'C', text: 'weather' },
      { id: 'D', text: 'schedule' },
    ],
    correctOption: 'B',
  },

  // ================= BAND 3 EXTRA: EXPOSITORY (10) =================
  {
    id: 'b3_exp_06',
    band: 'B3_INTERMEDIATE',
    genre: 'expository',
    title: 'How Sea Otters Sleep',
    passage:
      'Sea otters spend nearly their entire lives floating in cool coastal waters along the Pacific Ocean. When an otter falls asleep on its back, ocean currents could easily carry it far out to sea. To stay in one safe spot, otters wrap long strips of seaweed around their bodies like anchors.',
    promptSentence: 'Seaweed acts like an anchor to keep sleeping otters from _____ away.',
    options: [
      { id: 'A', text: 'drifting' },
      { id: 'B', text: 'diving' },
      { id: 'C', text: 'jumping' },
      { id: 'D', text: 'melting' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b3_exp_07',
    band: 'B3_INTERMEDIATE',
    genre: 'expository',
    title: 'Why the Sky Looks Blue',
    passage:
      'Sunlight looks white to our eyes, yet it actually contains every color of the rainbow mixed together. When sunlight enters Earth’s atmosphere, tiny air molecules scatter short blue light waves in every direction. Because blue light spreads out across the whole sky, we see blue overhead during clear days.',
    promptSentence: 'Clear skies appear blue because air molecules _____ blue light waves.',
    options: [
      { id: 'A', text: 'block' },
      { id: 'B', text: 'scatter' },
      { id: 'C', text: 'freeze' },
      { id: 'D', text: 'absorb' },
    ],
    correctOption: 'B',
  },
  {
    id: 'b3_exp_08',
    band: 'B3_INTERMEDIATE',
    genre: 'expository',
    title: 'Camel Humps',
    passage:
      'Many people think a camel stores liquid water inside the big humps on its back. In truth, a camel’s hump is filled with rich body fat. When a camel crosses dry deserts without finding grass for days, its body slowly turns that stored fat into energy.',
    promptSentence: 'A camel’s hump actually stores _____ for long desert journeys.',
    options: [
      { id: 'A', text: 'water' },
      { id: 'B', text: 'sand' },
      { id: 'C', text: 'fat' },
      { id: 'D', text: 'salt' },
    ],
    correctOption: 'C',
  },
  {
    id: 'b3_exp_09',
    band: 'B3_INTERMEDIATE',
    genre: 'expository',
    title: 'How Volcanoes Build Islands',
    passage:
      'Deep beneath the ocean floor, melted rock called magma pushes upward through cracks in Earth’s crust. When hot lava pours into icy seawater, it cools quickly into solid black stone. Over thousands of eruptions, stacked layers of cooled lava rise above the waves to form brand-new islands.',
    promptSentence: 'Volcanic islands form when underwater lava cools and piles up into _____.',
    options: [
      { id: 'A', text: 'clouds' },
      { id: 'B', text: 'caves' },
      { id: 'C', text: 'waves' },
      { id: 'D', text: 'rock' },
    ],
    correctOption: 'D',
  },
  {
    id: 'b3_exp_10',
    band: 'B3_INTERMEDIATE',
    genre: 'expository',
    title: 'Why Onions Make You Cry',
    passage:
      'Slice into a fresh raw onion and tiny sharp droplets float upward into the air. When those invisible gases touch the moist surface of your eyes, your eyes sting slightly. Right away, tear glands release extra water to wash the sharp gas away.',
    promptSentence: 'Your eyes produce tears to _____ away the gas from sliced onions.',
    options: [
      { id: 'A', text: 'wash' },
      { id: 'B', text: 'taste' },
      { id: 'C', text: 'freeze' },
      { id: 'D', text: 'warm' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b3_exp_11',
    band: 'B3_INTERMEDIATE',
    genre: 'expository',
    title: 'Wind Turbines',
    passage:
      'Tall white wind turbines stand on open hills and shallow ocean ridges around the world. When steady wind blows past their long curved blades, the blades spin smoothly around a central shaft. Inside the top box, a spinning generator turns that motion into clean electricity for nearby homes.',
    promptSentence: 'Wind turbines turn moving air into useful _____.',
    options: [
      { id: 'A', text: 'rainwater' },
      { id: 'B', text: 'electricity' },
      { id: 'C', text: 'sunlight' },
      { id: 'D', text: 'soil' },
    ],
    correctOption: 'B',
  },
  {
    id: 'b3_exp_12',
    band: 'B3_INTERMEDIATE',
    genre: 'expository',
    title: 'How Kangaroos Carry Babies',
    passage:
      'When a baby kangaroo is born, it is no larger than a small jellybean and cannot walk on its own. Right away, it crawls slowly up into a warm fur pouch on its mother’s belly. Safely tucked inside that pouch, the tiny joey drinks milk and grows strong for several months.',
    promptSentence: 'A mother kangaroo’s pouch gives her baby warmth and _____.',
    options: [
      { id: 'A', text: 'wings' },
      { id: 'B', text: 'speed' },
      { id: 'C', text: 'safety' },
      { id: 'D', text: 'sunlight' },
    ],
    correctOption: 'C',
  },
  {
    id: 'b3_exp_13',
    band: 'B3_INTERMEDIATE',
    genre: 'expository',
    title: 'Why Salt Melts Ice',
    passage:
      'On freezing winter mornings, trucks spread coarse salt across slippery highways and bridges. Plain water turns to solid ice at zero degrees Celsius. When salt mixes with thin ice, it lowers the freezing temperature so the ice melts back into liquid slush.',
    promptSentence: 'Salt helps clear icy roads because it makes ice _____ at colder temperatures.',
    options: [
      { id: 'A', text: 'harden' },
      { id: 'B', text: 'pile' },
      { id: 'C', text: 'shine' },
      { id: 'D', text: 'melt' },
    ],
    correctOption: 'D',
  },
  {
    id: 'b3_exp_14',
    band: 'B3_INTERMEDIATE',
    genre: 'expository',
    title: 'How Honey Lasts So Long',
    passage:
      'Explorers opening ancient jars inside Egyptian tombs have found honey that is still safe to eat after thousands of years. Honey contains very little moisture, so common bacteria cannot grow inside it. Natural acids in honey also stop germs from spoiling the sweet liquid.',
    promptSentence: 'Honey rarely spoils because bacteria cannot survive without enough _____.',
    options: [
      { id: 'A', text: 'water' },
      { id: 'B', text: 'sunlight' },
      { id: 'C', text: 'sugar' },
      { id: 'D', text: 'air' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b3_exp_15',
    band: 'B3_INTERMEDIATE',
    genre: 'expository',
    title: 'The Compass Needle',
    passage:
      'For centuries, sailors crossed vast oceans far out of sight of land using a simple magnetic compass. Earth itself acts like an enormous magnet with invisible force lines running between its poles. Because the lightweight metal needle inside a compass lines up with Earth’s magnetic field, it always points north.',
    promptSentence: 'A compass needle points north because it responds to Earth’s _____ field.',
    options: [
      { id: 'A', text: 'electric' },
      { id: 'B', text: 'magnetic' },
      { id: 'C', text: 'oceanic' },
      { id: 'D', text: 'solar' },
    ],
    correctOption: 'B',
  },

  // ================= BAND 4 EXTRA: LITERATURE (10) =================
  {
    id: 'b4_lit_06',
    band: 'B4_ADVANCED',
    genre: 'literature',
    title: 'The Librarian’s Ledger',
    passage:
      'Sorting through forgotten donations stacked behind the town library basement, Claire noticed an unassuming clothbound notebook stamped with dates from 1938. Every page recorded not book titles, but the names of factory workers who borrowed technical manuals by lantern light after twelve-hour shifts. Holding the fragile pages, Claire realized the quiet ledger documented an entire generation’s determination to educate themselves.',
    promptSentence: 'The 1938 notebook revealed the factory workers’ strong desire for _____.',
    options: [
      { id: 'A', text: 'learning' },
      { id: 'B', text: 'leisure' },
      { id: 'C', text: 'travel' },
      { id: 'D', text: 'wealth' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b4_lit_07',
    band: 'B4_ADVANCED',
    genre: 'literature',
    title: 'Crossing the Tidal Flats',
    passage:
      'Having grown up inland, Julian assumed the exposed sandbars stretching toward the lighthouse island offered an effortless twenty-minute walk. Only when cold seawater suddenly swirled around his ankles did he notice the distant channel rising rapidly behind him. Remembering the ferryman’s warning about swift Atlantic tides, Julian sprinted back toward the seawall before the causeway vanished.',
    promptSentence: 'Julian turned back hurriedly because the incoming tide threatened to _____ his return path.',
    options: [
      { id: 'A', text: 'freeze' },
      { id: 'B', text: 'flood' },
      { id: 'C', text: 'widen' },
      { id: 'D', text: 'darken' },
    ],
    correctOption: 'B',
  },
  {
    id: 'b4_lit_08',
    band: 'B4_ADVANCED',
    genre: 'literature',
    title: 'The Cedar Boatbuilder',
    passage:
      'Customers who visited Mr. Lindqvist’s coastal shed often wondered why he refused to rush a wooden skiff to meet summer tourist demand. Running his calloused palm along a steaming cedar rib, he explained that forcing unseasoned timber into tight curves guaranteed split planks within three winters. For him, lasting craftsmanship mattered far more than quick seasonal profit.',
    promptSentence: 'Mr. Lindqvist worked slowly because he prioritized long-term _____ over fast sales.',
    options: [
      { id: 'A', text: 'fame' },
      { id: 'B', text: 'convenience' },
      { id: 'C', text: 'durability' },
      { id: 'D', text: 'decoration' },
    ],
    correctOption: 'C',
  },
  {
    id: 'b4_lit_09',
    band: 'B4_ADVANCED',
    genre: 'literature',
    title: 'Opening Night Glitch',
    passage:
      'Minutes before the curtain rose on the youth theater’s winter play, the stage spotlight rig failed completely, plunging the backdrop into dim blue emergency lighting. Rather than halting the performance, the lead actors carried battery lanterns onto the stage and wove the sudden darkness seamlessly into their opening dialogue. The audience applauded twice as loudly, believing the dramatic shadow effect had been rehearsed for weeks.',
    promptSentence: 'Quick improvisation allowed the cast to turn a technical failure into a theatrical _____.',
    options: [
      { id: 'A', text: 'delay' },
      { id: 'B', text: 'mistake' },
      { id: 'C', text: 'mystery' },
      { id: 'D', text: 'triumph' },
    ],
    correctOption: 'D',
  },
  {
    id: 'b4_lit_10',
    band: 'B4_ADVANCED',
    genre: 'literature',
    title: 'The Botanist’s Sketchbook',
    passage:
      'Although digital cameras captured crisp photographs within fractions of a second, Professor Vance still insisted that field students draw every alpine wildflower by hand. Only by carefully measuring petal symmetry and shading leaf veins on paper, she argued, did observers truly notice subtle structural differences between closely related species.',
    promptSentence: 'Professor Vance believed hand drawing sharpened students’ powers of scientific _____.',
    options: [
      { id: 'A', text: 'observation' },
      { id: 'B', text: 'photography' },
      { id: 'C', text: 'speed' },
      { id: 'D', text: 'memory' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b4_lit_11',
    band: 'B4_ADVANCED',
    genre: 'literature',
    title: 'Returning the Heirloom',
    passage:
      'After purchasing an antique oak desk at an estate auction, Nora discovered a velvet jewelry pouch taped tightly underneath the lowest drawer. Inside rested an engraved silver locket bearing initials that matched the previous homeowner’s late grandmother. Without hesitation, Nora drove across town that evening to return the keepsake to the surprised family.',
    promptSentence: 'Nora returned the hidden locket out of respect for its _____ value to the family.',
    options: [
      { id: 'A', text: 'financial' },
      { id: 'B', text: 'sentimental' },
      { id: 'C', text: 'commercial' },
      { id: 'D', text: 'decorative' },
    ],
    correctOption: 'B',
  },
  {
    id: 'b4_lit_12',
    band: 'B4_ADVANCED',
    genre: 'literature',
    title: 'The Quiet Greenhouse',
    passage:
      'During the harshest February blizzards, when wind rattled the dormitory windows, David escaped to the campus botanical greenhouse. Stepping past the steamed glass doors into humid air fragrant with rosemary and damp earth immediately steadied his racing thoughts before midterm exams. Amid rows of thriving ferns, the frantic pace of college deadlines felt momentarily manageable.',
    promptSentence: 'Visiting the greenhouse offered David welcome _____ from exam stress.',
    options: [
      { id: 'A', text: 'distraction' },
      { id: 'B', text: 'exhaustion' },
      { id: 'C', text: 'relief' },
      { id: 'D', text: 'pressure' },
    ],
    correctOption: 'C',
  },
  {
    id: 'b4_lit_13',
    band: 'B4_ADVANCED',
    genre: 'literature',
    title: 'A Misread Letter',
    passage:
      'For nearly five years, two former orchestra friends avoided speaking after a terse postcard arrived following their final concert tour. Only when they happened to meet at a mentor’s retirement dinner did they discover that a smeared postmark had altered the tone of a hurried apology. Within minutes, years of unnecessary resentment melted into relieved laughter.',
    promptSentence: 'Their long estrangement had resulted from an unfortunate _____.',
    options: [
      { id: 'A', text: 'rivalry' },
      { id: 'B', text: 'argument' },
      { id: 'C', text: 'betrayal' },
      { id: 'D', text: 'misunderstanding' },
    ],
    correctOption: 'D',
  },
  {
    id: 'b4_lit_14',
    band: 'B4_ADVANCED',
    genre: 'literature',
    title: 'The Mountain Weather Station',
    passage:
      'Every six hours throughout the winter season, technician Maya strapped on crampons to inspect the frost-encrusted wind sensors perched along the summit ridge. Although automated radio transmitters beamed measurements down to the valley forecast office, freezing mist frequently jammed the spinning cups. Without her steady maintenance climbs, regional avalanche warnings would quickly grow unreliable.',
    promptSentence: 'Maya’s regular climbs kept the mountain weather instruments _____.',
    options: [
      { id: 'A', text: 'accurate' },
      { id: 'B', text: 'hidden' },
      { id: 'C', text: 'silent' },
      { id: 'D', text: 'frozen' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b4_lit_15',
    band: 'B4_ADVANCED',
    genre: 'literature',
    title: 'Choosing the Longer Route',
    passage:
      'Heading home before dusk, cyclist Hannah faced a choice between the steep highway shortcut packed with delivery trucks or the winding riverside gravel path. Though the riverside trail added twenty minutes to her ride, its shaded bends offered clean pine air and unobstructed views of herons wading in the reeds. She turned onto the gravel without second thoughts.',
    promptSentence: 'Hannah picked the longer path because she valued a _____ ride over speed.',
    options: [
      { id: 'A', text: 'faster' },
      { id: 'B', text: 'pleasant' },
      { id: 'C', text: 'crowded' },
      { id: 'D', text: 'steep' },
    ],
    correctOption: 'B',
  },

  // ================= BAND 4 EXTRA: EXPOSITORY (10) =================
  {
    id: 'b4_exp_06',
    band: 'B4_ADVANCED',
    genre: 'expository',
    title: 'How Coral Bleaching Occurs',
    passage:
      'Healthy coral reefs owe both their vibrant colors and much of their nutrition to microscopic algae living inside coral tissues. When unusually warm ocean currents persist for weeks, stressed corals expel those helpful algae, exposing pale white calcium skeletons beneath. Unless water temperatures return to normal swiftly, starved reefs face widespread die-offs.',
    promptSentence: 'Coral bleaching happens when warming seas cause corals to lose their internal _____.',
    options: [
      { id: 'A', text: 'algae' },
      { id: 'B', text: 'skeletons' },
      { id: 'C', text: 'currents' },
      { id: 'D', text: 'minerals' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b4_exp_07',
    band: 'B4_ADVANCED',
    genre: 'expository',
    title: 'Polynesian Wayfinding',
    passage:
      'Long before magnetic compasses reached the Pacific, Polynesian navigators guided double-hulled canoes across thousands of miles of open ocean without modern charts. Memorizing star paths rising along the horizon and reading subtle rhythmic ocean swells bouncing off distant islands, wayfinders maintained accurate headings even beneath overcast skies.',
    promptSentence: 'Polynesian navigators crossed vast oceans using natural celestial and wave _____.',
    options: [
      { id: 'A', text: 'compasses' },
      { id: 'B', text: 'cues' },
      { id: 'C', text: 'engines' },
      { id: 'D', text: 'anchors' },
    ],
    correctOption: 'B',
  },
  {
    id: 'b4_exp_08',
    band: 'B4_ADVANCED',
    genre: 'expository',
    title: 'Concrete Versus Roman Mortar',
    passage:
      'Modern steel-reinforced concrete bridges often show cracking after several decades of salt-water exposure, yet ancient Roman harbor piers have withstood Mediterranean waves for nearly two millennia. Materials scientists discovered that Roman builders mixed volcanic ash with lime and seawater, triggering a slow chemical reaction that seals tiny fractures over time.',
    promptSentence: 'Volcanic ash allowed ancient Roman marine concrete to resist water _____.',
    options: [
      { id: 'A', text: 'color' },
      { id: 'B', text: 'weight' },
      { id: 'C', text: 'erosion' },
      { id: 'D', text: 'heat' },
    ],
    correctOption: 'C',
  },
  {
    id: 'b4_exp_09',
    band: 'B4_ADVANCED',
    genre: 'expository',
    title: 'Why Bridges Have Expansion Joints',
    passage:
      'Drivers crossing long highway bridges often hear a steady rhythmic thump every few seconds as tires pass over narrow metal teeth set into the pavement. Steel beams expand noticeably under blistering July sunlight and shrink during subzero January nights. Without those flexible gaps, seasonal temperature swings would buckle and fracture the roadway.',
    promptSentence: 'Expansion joints allow bridge structures to adjust safely to seasonal changes in _____.',
    options: [
      { id: 'A', text: 'traffic' },
      { id: 'B', text: 'moisture' },
      { id: 'C', text: 'wind' },
      { id: 'D', text: 'temperature' },
    ],
    correctOption: 'D',
  },
  {
    id: 'b4_exp_10',
    band: 'B4_ADVANCED',
    genre: 'expository',
    title: 'Bioluminescent Fireflies',
    passage:
      'Unlike glowing household light bulbs that waste most electrical energy as unwanted heat, a firefly’s lantern produces almost pure cold light inside specialized abdominal cells. When oxygen mixes with a compound called luciferin in the presence of an enzyme, nearly one hundred percent of the released chemical energy emerges as visible flashes used to attract mates.',
    promptSentence: 'Fireflies produce light with remarkable efficiency because very little energy is lost as _____.',
    options: [
      { id: 'A', text: 'heat' },
      { id: 'B', text: 'oxygen' },
      { id: 'C', text: 'sound' },
      { id: 'D', text: 'motion' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b4_exp_11',
    band: 'B4_ADVANCED',
    genre: 'expository',
    title: 'Wetlands as Natural Sponges',
    passage:
      'Coastal marshes and riverside wetlands are frequently drained for real estate development because shallow muddy reeds appear unproductive on surface maps. Yet during severe hurricanes and spring floods, intact wetlands absorb massive surges of storm water while trapping polluted runoff before it reaches drinking reservoirs.',
    promptSentence: 'Preserving natural wetlands helps communities lower the risk of severe _____.',
    options: [
      { id: 'A', text: 'droughts' },
      { id: 'B', text: 'flooding' },
      { id: 'C', text: 'earthquakes' },
      { id: 'D', text: 'wildfires' },
    ],
    correctOption: 'B',
  },
  {
    id: 'b4_exp_12',
    band: 'B4_ADVANCED',
    genre: 'expository',
    title: 'The Discovery of Penicillin',
    passage:
      'In 1928, bacteriologist Alexander Fleming returned from holiday to find a forgotten petri dish contaminated by a fuzzy blue-green mold. Rather than discarding the ruined dish immediately, Fleming noticed a clear halo surrounding the mold where dangerous bacteria colonies had completely dissolved. His curiosity transformed an accidental lab mishap into the first life-saving antibiotic.',
    promptSentence: 'Fleming discovered penicillin because he closely investigated an unexpected laboratory _____.',
    options: [
      { id: 'A', text: 'schedule' },
      { id: 'B', text: 'formula' },
      { id: 'C', text: 'accident' },
      { id: 'D', text: 'budget' },
    ],
    correctOption: 'C',
  },
  {
    id: 'b4_exp_13',
    band: 'B4_ADVANCED',
    genre: 'expository',
    title: 'How Vaccines Train Immunity',
    passage:
      'When an unfamiliar virus enters the bloodstream, the human immune system often needs several days to manufacture matching antibodies, leaving time for serious illness to develop. Vaccines introduce harmless viral fragments or weakened particles so specialized white blood cells can practice recognizing the invader safely in advance. If the real pathogen later appears, memory cells neutralize it rapidly.',
    promptSentence: 'Vaccination prepares the immune system to respond _____ if a real pathogen arrives.',
    options: [
      { id: 'A', text: 'silently' },
      { id: 'B', text: 'slowly' },
      { id: 'C', text: 'blindly' },
      { id: 'D', text: 'swiftly' },
    ],
    correctOption: 'D',
  },
  {
    id: 'b4_exp_14',
    band: 'B4_ADVANCED',
    genre: 'expository',
    title: 'Urban Wildlife Corridors',
    passage:
      'Multi-lane expressways slicing across national forests frequently trap deer, bears, and turtles inside isolated habitat fragments too small to sustain healthy populations. Conservation engineers increasingly construct vegetated overpasses and wide underground culverts planted with native shrubs, allowing animals to cross busy highways safely in search of food and mates.',
    promptSentence: 'Wildlife crossings reconnect fragmented habitats while reducing dangerous road _____.',
    options: [
      { id: 'A', text: 'collisions' },
      { id: 'B', text: 'construction' },
      { id: 'C', text: 'shadows' },
      { id: 'D', text: 'tolls' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b4_exp_15',
    band: 'B4_ADVANCED',
    genre: 'expository',
    title: 'Reading Ice Cores',
    passage:
      'Deep inside Antarctic glaciers, annual snowfalls compress into dense blue ice without melting, sealing microscopic bubbles of ancient atmosphere inside each frozen layer. By drilling cylindrical ice cores more than two miles beneath the surface, climate researchers directly sample carbon dioxide levels and volcanic dust deposited hundreds of thousands of years ago.',
    promptSentence: 'Ancient air bubbles trapped in glacial ice provide direct evidence of past _____ conditions.',
    options: [
      { id: 'A', text: 'oceanic' },
      { id: 'B', text: 'atmospheric' },
      { id: 'C', text: 'underground' },
      { id: 'D', text: 'urban' },
    ],
    correctOption: 'B',
  },

  // ================= BAND 5 EXTRA: LITERATURE (10) =================
  {
    id: 'b5_lit_06',
    band: 'B5_ACADEMIC',
    genre: 'literature',
    title: 'The Architecture of Memory',
    passage:
      'Returning after thirty years to the narrow riverfront alley where he had spent his childhood, the novelist discovered that nearly every brick storefront had been demolished to make room for glass office towers. Yet the moment a baker’s exhaust fan released the familiar scent of toasted sesame into the humid dusk, vivid sensory fragments of long-forgotten summer evenings returned with startling clarity, proving how stubbornly private memory outlasts physical monuments.',
    promptSentence: 'The passage suggests that sensory experiences can revive personal memories even when physical landmarks have _____.',
    options: [
      { id: 'A', text: 'vanished' },
      { id: 'B', text: 'expanded' },
      { id: 'C', text: 'multiplied' },
      { id: 'D', text: 'hardened' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b5_lit_07',
    band: 'B5_ACADEMIC',
    genre: 'literature',
    title: 'The Reluctant Biographer',
    passage:
      'Although invited to compose an authorized tribute commemorating the industrialist’s centenary, the historian insisted upon unrestricted access to factory payroll ledgers and municipal court transcripts rather than relying solely on laudatory family memoirs. Without examining unvarnished primary records alongside polished speeches, she argued, any biography degenerates into ceremonial flattery rather than credible historical inquiry.',
    promptSentence: 'The historian demanded access to primary archives in order to ensure the biography remained _____.',
    options: [
      { id: 'A', text: 'brief' },
      { id: 'B', text: 'objective' },
      { id: 'C', text: 'profitable' },
      { id: 'D', text: 'poetic' },
    ],
    correctOption: 'B',
  },
  {
    id: 'b5_lit_08',
    band: 'B5_ACADEMIC',
    genre: 'literature',
    title: 'The Chamber Ensemble',
    passage:
      'During the quartet’s inaugural rehearsals, each conservatory soloist projected phrases with formidable technical brilliance yet inadvertently drowned out the subtle harmonic countermelodies passing between cello and viola. Only after relinquishing individual prominence and listening intently across every rest did their disparate interpretations coalesce into a genuinely unified performance.',
    promptSentence: 'The quartet achieved musical cohesion once individual players prioritized mutual _____ over solo display.',
    options: [
      { id: 'A', text: 'volume' },
      { id: 'B', text: 'speed' },
      { id: 'C', text: 'responsiveness' },
      { id: 'D', text: 'competition' },
    ],
    correctOption: 'C',
  },
  {
    id: 'b5_lit_09',
    band: 'B5_ACADEMIC',
    genre: 'literature',
    title: 'Marginalia in Old Books',
    passage:
      'Book collectors customarily prize spotless, uncut pages untouched by previous owners, yet the university archivist deliberately sought volumes dense with penciled disagreements and exclamation marks scribbled in faded ink. Those candid annotations, she maintained, transform solitary printed monographs into lively dialogues spanning centuries between skeptical readers and long-departed authors.',
    promptSentence: 'Unlike traditional collectors, the archivist valued handwritten marginalia because it preserves readers’ intellectual _____.',
    options: [
      { id: 'A', text: 'wealth' },
      { id: 'B', text: 'handwriting' },
      { id: 'C', text: 'silence' },
      { id: 'D', text: 'engagement' },
    ],
    correctOption: 'D',
  },
  {
    id: 'b5_lit_10',
    band: 'B5_ACADEMIC',
    genre: 'literature',
    title: 'Winter Crossing',
    passage:
      'To passengers glancing briefly from heated train windows across the frozen plains, the desolate landscape appeared monotonous and entirely devoid of human endeavor. Yet a closer observer following parallel sleigh ruts winding between snow-buried hedgerows would recognize an intricate network of winter errands binding isolated farmsteads together long before spring thaws reopened mud-bound roads.',
    promptSentence: 'Beneath an appearance of winter emptiness, the plains sustained quiet patterns of rural _____.',
    options: [
      { id: 'A', text: 'connection' },
      { id: 'B', text: 'industry' },
      { id: 'C', text: 'abandonment' },
      { id: 'D', text: 'conflict' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b5_lit_11',
    band: 'B5_ACADEMIC',
    genre: 'literature',
    title: 'The Architect’s Revision',
    passage:
      'Midway through drafting blueprints for the civic conservatory, the senior architect discarded an ornate marble atrium that had won immediate praise from municipal donors. Studying pedestrian flow models, she concluded that monumental grandeur intimidated casual neighborhood visitors, whereas a sunlit timber courtyard open directly onto the street would invite everyday gathering.',
    promptSentence: 'The architect replaced the grand marble atrium with timber to make the building more _____.',
    options: [
      { id: 'A', text: 'expensive' },
      { id: 'B', text: 'welcoming' },
      { id: 'C', text: 'imposing' },
      { id: 'D', text: 'private' },
    ],
    correctOption: 'B',
  },
  {
    id: 'b5_lit_12',
    band: 'B5_ACADEMIC',
    genre: 'literature',
    title: 'Elegy for a Dialect',
    passage:
      'As regional highways connected mountain hamlets to coastal manufacturing centers, younger residents rapidly adopted standardized national idioms suitable for commercial trade and broadcast television. Within two generations, nuanced agricultural expressions rooted in terraced orchard cultivation survived principally in lullabies hummed softly by elders who remembered seasons before paved roads arrived.',
    promptSentence: 'Modern economic integration gradually pushed traditional mountain expressions toward _____.',
    options: [
      { id: 'A', text: 'standardization' },
      { id: 'B', text: 'popularity' },
      { id: 'C', text: 'obscurity' },
      { id: 'D', text: 'translation' },
    ],
    correctOption: 'C',
  },
  {
    id: 'b5_lit_13',
    band: 'B5_ACADEMIC',
    genre: 'literature',
    title: 'The Unsent Critic’s Column',
    passage:
      'Having drafted a blistering review ridiculing an ambitious young playwright’s debut production for clumsy structural pacing, the veteran critic paused before submitting his manuscript at midnight. Recalling his own awkward early essays rescued by generous mentorship, he rewrote the column to acknowledge genuine imaginative daring alongside candid technical critique.',
    promptSentence: 'Reflecting on his own early struggles led the critic to adopt a more _____ tone.',
    options: [
      { id: 'A', text: 'dismissive' },
      { id: 'B', text: 'impatient' },
      { id: 'C', text: 'detached' },
      { id: 'D', text: 'constructive' },
    ],
    correctOption: 'D',
  },
  {
    id: 'b5_lit_14',
    band: 'B5_ACADEMIC',
    genre: 'literature',
    title: 'Portraits Without Flattery',
    passage:
      'While fashionable court painters routinely softened weathered skin and arranged heroic drapery to gratify aristocratic patrons, the Dutch master insisted on rendering furrowed brows and frayed wool collars under unforgiving northern skylight. Paradoxically, it was precisely this refusal to idealize transient vanity that endowed his canvases with enduring psychological vitality.',
    promptSentence: 'The painter’s realism endured because he avoided artificial _____ in favor of authentic character.',
    options: [
      { id: 'A', text: 'flattery' },
      { id: 'B', text: 'lighting' },
      { id: 'C', text: 'color' },
      { id: 'D', text: 'posture' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b5_lit_15',
    band: 'B5_ACADEMIC',
    genre: 'literature',
    title: 'The Shipwright’s Journal',
    passage:
      'Interleaved among mundane cargo inventories and timber invoices in the nineteenth-century captain’s logbook, scholars noticed terse meteorological sketches capturing sudden barometric drops ahead of Pacific typhoons. What initially appeared to be dry commercial bookkeeping actually served as an empirical survival manual passed quietly down through generations of coastal mariners.',
    promptSentence: 'Beyond commercial accounting, the captain’s logbook functioned as a practical guide to maritime _____.',
    options: [
      { id: 'A', text: 'profit' },
      { id: 'B', text: 'navigation' },
      { id: 'C', text: 'law' },
      { id: 'D', text: 'trade' },
    ],
    correctOption: 'B',
  },

  // ================= BAND 5 EXTRA: EXPOSITORY (10) =================
  {
    id: 'b5_exp_06',
    band: 'B5_ACADEMIC',
    genre: 'expository',
    title: 'Goodhart’s Law in Metrics',
    passage:
      'Economists and organizational theorists frequently invoke Goodhart’s Law, which warns that once a quantitative indicator becomes an explicit administrative target, it rapidly ceases to function as an accurate measurement of underlying performance. When institutions tie funding strictly to narrow numerical quotas, participants predictably optimize superficial indicators at the expense of broader qualitative goals.',
    promptSentence: 'When metrics become high-stakes targets, people often manipulate outcomes in ways that undermine genuine _____.',
    options: [
      { id: 'A', text: 'quality' },
      { id: 'B', text: 'calculation' },
      { id: 'C', text: 'counting' },
      { id: 'D', text: 'reporting' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b5_exp_07',
    band: 'B5_ACADEMIC',
    genre: 'expository',
    title: 'Circadian Misalignment',
    passage:
      'Human physiological systems evolved under tightly coupled cycles of solar illumination and nocturnal darkness, with specialized retinal photoreceptors signaling the brain’s master clock when to release sleep-promoting melatonin. Chronic nighttime exposure to short-wavelength light emitted by portable screens suppresses this hormonal signal, shifting internal circadian rhythms out of alignment with early morning occupational schedules.',
    promptSentence: 'Viewing bright screens late at night disrupts sleep primarily by suppressing melatonin _____.',
    options: [
      { id: 'A', text: 'digestion' },
      { id: 'B', text: 'secretion' },
      { id: 'C', text: 'vision' },
      { id: 'D', text: 'exercise' },
    ],
    correctOption: 'B',
  },
  {
    id: 'b5_exp_08',
    band: 'B5_ACADEMIC',
    genre: 'expository',
    title: 'Jevons Paradox in Energy Efficiency',
    passage:
      'Nineteenth-century economist William Stanley Jevons observed a counterintuitive phenomenon when steam engines grew substantially more fuel-efficient: instead of lowering national coal consumption, falling operating costs made steam power economically viable across dozens of previously unprofitable industries. Consequently, technological efficiency gains frequently stimulate higher aggregate resource demand unless paired with explicit conservation policies.',
    promptSentence: 'According to Jevons Paradox, making a resource cheaper to use per unit can unexpectedly _____ total consumption.',
    options: [
      { id: 'A', text: 'eliminate' },
      { id: 'B', text: 'stabilize' },
      { id: 'C', text: 'increase' },
      { id: 'D', text: 'simplify' },
    ],
    correctOption: 'C',
  },
  {
    id: 'b5_exp_09',
    band: 'B5_ACADEMIC',
    genre: 'expository',
    title: 'Semantic Versus Syntactic Readability',
    passage:
      'Classical readability formulas frequently assume that shortening sentences mechanically guarantees accessible prose, overlooking how unfamiliar technical terminology imposes severe cognitive strain even within brief declarative clauses. Conversely, well-structured explanatory sentences using high-frequency everyday vocabulary can convey intricate causal relationships smoothly because readers recognize individual words effortlessly without pausing to decode lexicon gaps.',
    promptSentence: 'Even short sentences become difficult to comprehend when they rely heavily on _____ vocabulary.',
    options: [
      { id: 'A', text: 'repetitive' },
      { id: 'B', text: 'spoken' },
      { id: 'C', text: 'narrative' },
      { id: 'D', text: 'unfamiliar' },
    ],
    correctOption: 'D',
  },
  {
    id: 'b5_exp_10',
    band: 'B5_ACADEMIC',
    genre: 'expository',
    title: 'Trophic Cascades in Ecology',
    passage:
      'When conservationists reintroduced gray wolves into Yellowstone National Park after a seventy-year absence, ecological impacts extended far beyond simple reductions in elk populations. Because browsing elk avoided exposed riverbanks where predation risk increased, willow and aspen saplings regenerated vigorously along streams, stabilizing eroding banks and restoring habitats required by songbirds and beavers.',
    promptSentence: 'Restoring an apex predator triggered widespread downstream ecosystem recovery through behavioral and population _____.',
    options: [
      { id: 'A', text: 'cascades' },
      { id: 'B', text: 'extinctions' },
      { id: 'C', text: 'migrations' },
      { id: 'D', text: 'droughts' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b5_exp_11',
    band: 'B5_ACADEMIC',
    genre: 'expository',
    title: 'Survivorship Bias in Engineering',
    passage:
      'During World War II, statistician Abraham Wald examined returning bombers riddled with bullet holes concentrated heavily across wings and fuselages, while engines and cockpits showed remarkably few scars. Rejecting intuitive calls to reinforce the most visibly damaged panels, Wald recognized that planes struck in vital engines rarely returned home to be inspected, making unblemished zones on surviving aircraft the highest priority for armor.',
    promptSentence: 'Wald avoided survivorship bias by accounting for the aircraft that _____ to return from missions.',
    options: [
      { id: 'A', text: 'managed' },
      { id: 'B', text: 'failed' },
      { id: 'C', text: 'chose' },
      { id: 'D', text: 'waited' },
    ],
    correctOption: 'B',
  },
  {
    id: 'b5_exp_12',
    band: 'B5_ACADEMIC',
    genre: 'expository',
    title: 'Microplastics in Marine Food Webs',
    passage:
      'Synthetic polymer fibers shed during domestic laundering and degraded packaging debris persist across marine currents for decades rather than biodegrading harmlessly. Resembling suspended plankton in size and buoyancy, microplastic particles are ingested by filter-feeding shellfish and larval fish, introducing persistent chemical additives and surface-bound pollutants that accumulate at successively higher trophic levels.',
    promptSentence: 'Microplastics enter ocean food webs easily because small marine organisms mistake them for natural _____.',
    options: [
      { id: 'A', text: 'sediment' },
      { id: 'B', text: 'currents' },
      { id: 'C', text: 'nutrients' },
      { id: 'D', text: 'shells' },
    ],
    correctOption: 'C',
  },
  {
    id: 'b5_exp_13',
    band: 'B5_ACADEMIC',
    genre: 'expository',
    title: 'Distributed Ledger Consensus',
    passage:
      'Unlike centralized banking databases where a single institutional clearinghouse verifies account balances and settles transfers, decentralized ledger networks require mutually untrusted nodes to agree on transaction ordering across unreliable connections. Consensus protocols resolve conflicting updates through cryptographic proofs and fault-tolerant voting rules, trading raw throughput efficiency for resilience against single points of failure.',
    promptSentence: 'Decentralized consensus protocols prioritize systemic _____ over centralized processing speed.',
    options: [
      { id: 'A', text: 'secrecy' },
      { id: 'B', text: 'simplicity' },
      { id: 'C', text: 'profitability' },
      { id: 'D', text: 'resilience' },
    ],
    correctOption: 'D',
  },
  {
    id: 'b5_exp_14',
    band: 'B5_ACADEMIC',
    genre: 'expository',
    title: 'The Spacing Effect in Memory',
    passage:
      'Cognitive studies spanning more than a century demonstrate that distributing study sessions across several days produces substantially stronger long-term retention than cramming identical hours into a single evening. Allowing modest forgetting between spaced repetitions forces the brain to perform effortful memory retrieval, which strengthens synaptic consolidation far more effectively than effortless immediate review.',
    promptSentence: 'Spaced practice improves long-term recall because moderate retrieval difficulty deepens memory _____.',
    options: [
      { id: 'A', text: 'consolidation' },
      { id: 'B', text: 'fatigue' },
      { id: 'C', text: 'distraction' },
      { id: 'D', text: 'speed' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b5_exp_15',
    band: 'B5_ACADEMIC',
    genre: 'expository',
    title: 'Adaptive Testing Efficiency',
    passage:
      'Conventional fixed-form reading examinations obligate advanced students to spend tedious minutes answering trivial elementary passages while forcing struggling readers through frustratingly dense essays that yield minimal diagnostic precision. By selecting subsequent items dynamically near an examinee’s current posterior ability estimate, computerized adaptive tests achieve comparable measurement reliability with roughly half the item burden.',
    promptSentence: 'Computerized adaptive assessments reduce test length without sacrificing precision by tailoring item _____ to each examinee.',
    options: [
      { id: 'A', text: 'length' },
      { id: 'B', text: 'difficulty' },
      { id: 'C', text: 'formatting' },
      { id: 'D', text: 'topics' },
    ],
    correctOption: 'B',
  },
];
