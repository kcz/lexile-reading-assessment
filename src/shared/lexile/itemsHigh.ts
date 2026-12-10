import type { RawClozeItemSeed } from './itemsLow.js';

/**
 * Band 3 (500L-845L), Band 4 (850L-1145L), and Band 5 (1150L+) Cloze items.
 */
export const HIGH_BAND_ITEM_SEEDS: RawClozeItemSeed[] = [
  // ================= BAND 3: INTERMEDIATE (500L-845L) - LITERATURE =================
  {
    id: 'b3_lit_01',
    band: 'B3_INTERMEDIATE',
    genre: 'literature',
    title: 'The Lighthouse Keeper’s Lantern',
    passage:
      'Thick fog rolled across the harbor as night fell. Captain Brooks looked toward the rocky point for the bright beam. Usually the lighthouse lamp swept over the dark water every ten seconds. Tonight the tower stayed dark because the storm had broken its power cable.',
    promptSentence: 'Without the lighthouse beam, the sailors faced greater danger from the _____.',
    options: [
      { id: 'A', text: 'rocky shore' },
      { id: 'B', text: 'warm harbor' },
      { id: 'C', text: 'morning tide' },
      { id: 'D', text: 'fishing nets' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b3_lit_02',
    band: 'B3_INTERMEDIATE',
    genre: 'literature',
    title: 'Clara’s Violin Audition',
    passage:
      'For three months, Clara practiced her violin piece every evening. When she stepped onto the bright school stage, her knees began to shake. Soon she drew the bow across the strings. The familiar music calmed her nerves until the final note.',
    promptSentence: 'Playing the practiced music helped Clara feel less _____.',
    options: [
      { id: 'A', text: 'bored' },
      { id: 'B', text: 'nervous' },
      { id: 'C', text: 'sleepy' },
      { id: 'D', text: 'hungry' },
    ],
    correctOption: 'B',
  },
  {
    id: 'b3_lit_03',
    band: 'B3_INTERMEDIATE',
    genre: 'literature',
    title: 'The Secret Attic Trunk',
    passage:
      'While clearing dusty boxes from the attic, Julian found an old leather trunk. Inside lay dozens of faded postcards from coastal towns. Every card had a small drawing of a sailboat at the bottom. Those drawings showed his grandfather’s deep love for the ocean.',
    promptSentence: 'The old postcards showed how much Julian’s grandfather loved _____.',
    options: [
      { id: 'A', text: 'gardening' },
      { id: 'B', text: 'cooking' },
      { id: 'C', text: 'sailing' },
      { id: 'D', text: 'painting houses' },
    ],
    correctOption: 'C',
  },
  {
    id: 'b3_lit_04',
    band: 'B3_INTERMEDIATE',
    genre: 'literature',
    title: 'The Bridge Repair',
    passage:
      'Spring rain swelled the creek behind Oakridge Farm and washed away the footbridge. Instead of waiting for outside workers, neighbors came at dawn with saws and nails. They carried sturdy cedar boards down to the water. By late afternoon, children could walk safely across the new bridge.',
    promptSentence: 'Working together allowed the neighbors to _____ the bridge in a single day.',
    options: [
      { id: 'A', text: 'paint' },
      { id: 'B', text: 'cross' },
      { id: 'C', text: 'flood' },
      { id: 'D', text: 'rebuild' },
    ],
    correctOption: 'D',
  },
  {
    id: 'b3_lit_05',
    band: 'B3_INTERMEDIATE',
    genre: 'literature',
    title: 'Trading Lunches',
    passage:
      'Every Tuesday, Nadia brought warm lentil soup in her lunchbox. Her friend Hannah always brought peanut butter sandwiches. At first, neither girl asked about the other’s meal. One day Nadia shared a spoonful, and soon both girls enjoyed trying new dishes.',
    promptSentence: 'Sharing their lunches helped the girls try _____ foods.',
    options: [
      { id: 'A', text: 'unfamiliar' },
      { id: 'B', text: 'frozen' },
      { id: 'C', text: 'expensive' },
      { id: 'D', text: 'spoiled' },
    ],
    correctOption: 'A',
  },

  // ================= BAND 3: INTERMEDIATE (500L-845L) - EXPOSITORY =================
  {
    id: 'b3_exp_01',
    band: 'B3_INTERMEDIATE',
    genre: 'expository',
    title: 'How Bats Navigate in the Dark',
    passage:
      'Bats have working eyes, yet many species hunt insects inside dark caves. To find food, a bat sends out quick high-pitched clicks. Those sounds bounce off nearby bugs and return as soft echoes. The bat’s brain uses each echo to picture the room around it.',
    promptSentence: 'Bats rely on _____ echoes to find insects in complete darkness.',
    options: [
      { id: 'A', text: 'light' },
      { id: 'B', text: 'sound' },
      { id: 'C', text: 'heat' },
      { id: 'D', text: 'wind' },
    ],
    correctOption: 'B',
  },
  {
    id: 'b3_exp_02',
    band: 'B3_INTERMEDIATE',
    genre: 'expository',
    title: 'Why Leaves Change Color',
    passage:
      'In sunny summer weather, leaves make green pigment to turn light into food. When autumn brings shorter days, trees stop making that green color. Slowly the bright green fades out of the leaves. Hidden yellow and orange colors can then be seen across the woods.',
    promptSentence: 'Autumn leaves look yellow or orange because the green color _____.',
    options: [
      { id: 'A', text: 'freezes' },
      { id: 'B', text: 'doubles' },
      { id: 'C', text: 'disappears' },
      { id: 'D', text: 'darkens' },
    ],
    correctOption: 'C',
  },
  {
    id: 'b3_exp_03',
    band: 'B3_INTERMEDIATE',
    genre: 'expository',
    title: 'Ancient Roman Aqueducts',
    passage:
      'Growing cities in ancient Rome needed clean water every day. Nearby rivers often got muddy, so Roman builders made long stone channels. These channels carried fresh mountain water across many miles. Gentle downward slopes let gravity move the water without pumps.',
    promptSentence: 'Water flowed through Roman stone channels primarily because of _____.',
    options: [
      { id: 'A', text: 'windmills' },
      { id: 'B', text: 'steam engines' },
      { id: 'C', text: 'ocean tides' },
      { id: 'D', text: 'gravity' },
    ],
    correctOption: 'D',
  },
  {
    id: 'b3_exp_04',
    band: 'B3_INTERMEDIATE',
    genre: 'expository',
    title: 'Floating Icebergs',
    passage:
      'When liquid water freezes into ice, it spreads out and takes up more room. That makes solid ice lighter than cold ocean water. Because of this, huge icebergs float near the top of the sea. Nearly ninety percent of an iceberg still stays hidden under the waves.',
    promptSentence: 'Most of a floating iceberg stays _____ the ocean surface.',
    options: [
      { id: 'A', text: 'below' },
      { id: 'B', text: 'above' },
      { id: 'C', text: 'far from' },
      { id: 'D', text: 'melted on' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b3_exp_05',
    band: 'B3_INTERMEDIATE',
    genre: 'expository',
    title: 'The Invention of Braille',
    passage:
      'Long ago, blind readers had few books they could read on their own. Raised metal letters were slow and hard to trace by hand. Young Louis Braille created a neat pattern of six raised dots for each letter. His touch alphabet helped blind students read and write much faster.',
    promptSentence: 'Braille’s raised-dot system gave blind readers greater _____.',
    options: [
      { id: 'A', text: 'eyesight' },
      { id: 'B', text: 'independence' },
      { id: 'C', text: 'hearing' },
      { id: 'D', text: 'wealth' },
    ],
    correctOption: 'B',
  },

  // ================= BAND 4: ADVANCED (850L-1145L) - LITERATURE =================
  {
    id: 'b4_lit_01',
    band: 'B4_ADVANCED',
    genre: 'literature',
    title: 'The Ridge Trail Mistake',
    passage:
      'Although the mountaineering team had spent months studying topographic maps of the northern ridge, an unexpected afternoon squall erased every landmark within minutes. Realizing that pushing higher toward the exposed summit risked severe hypothermia, the expedition leader ordered an immediate descent to the timberline shelter, despite the crew’s disappointment at turning back so close to their goal.',
    promptSentence: 'The leader chose to descend early in order to prioritize the crew’s _____.',
    options: [
      { id: 'A', text: 'safety' },
      { id: 'B', text: 'schedule' },
      { id: 'C', text: 'ambition' },
      { id: 'D', text: 'reputation' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b4_lit_02',
    band: 'B4_ADVANCED',
    genre: 'literature',
    title: 'An Unlikely Apprenticeship',
    passage:
      'When Elena first entered the cramped clockmaker’s workshop, she expected tedious hours sweeping wooden shavings off the workbench. Instead, Master Sato placed a broken nineteenth-century pocket watch under a magnifying lamp and asked her to sketch every interlocking gear before touching a single screwdriver. Through patient observation, she soon recognized how tiny imperfections disrupted an entire mechanism.',
    promptSentence: 'Master Sato wanted Elena to _____ the watch before attempting any repairs.',
    options: [
      { id: 'A', text: 'polish' },
      { id: 'B', text: 'understand' },
      { id: 'C', text: 'replace' },
      { id: 'D', text: 'sell' },
    ],
    correctOption: 'B',
  },
  {
    id: 'b4_lit_03',
    band: 'B4_ADVANCED',
    genre: 'literature',
    title: 'Silence in the Courtroom',
    passage:
      'Throughout the town council meeting, merchants argued fiercely that widening the cobblestone street would double weekend tourism revenue. Yet when elderly resident Miriam Vance unfolded a century-old ledger listing every chestnut tree planted along the boulevard, the noisy chamber fell completely silent. Even the strongest supporters of paving suddenly realized what irreversible heritage would vanish beneath asphalt.',
    promptSentence: 'Miriam’s evidence made council members reconsider the _____ of widening the road.',
    options: [
      { id: 'A', text: 'speed' },
      { id: 'B', text: 'profit' },
      { id: 'C', text: 'cost' },
      { id: 'D', text: 'noise' },
    ],
    correctOption: 'C',
  },
  {
    id: 'b4_lit_04',
    band: 'B4_ADVANCED',
    genre: 'literature',
    title: 'The Missed Ferry',
    passage:
      'Standing on the rain-slicked pier as the evening ferry pulled away into the mist, Marcus cursed his decision to stop at the station bookstore. Having no hotel reservations on the mainland and only thin jacket pockets against the coastal wind, he reluctantly approached a flickering harbor diner where fishermen gathered. Within an hour, a retired boat captain offered him both hot chowder and a spare cabin.',
    promptSentence: 'Missing the ferry unexpectedly led Marcus to experience local _____.',
    options: [
      { id: 'A', text: 'jealousy' },
      { id: 'B', text: 'isolation' },
      { id: 'C', text: 'exhaustion' },
      { id: 'D', text: 'hospitality' },
    ],
    correctOption: 'D',
  },
  {
    id: 'b4_lit_05',
    band: 'B4_ADVANCED',
    genre: 'literature',
    title: 'The Unfinished Canvas',
    passage:
      'Visitors to the gallery often wondered why celebrated painter Henrik Lind left the lower corner of his final harbor portrait rough and unpainted. Art historians who examined X-rays of the canvas discovered dozens of careful charcoal revisions hidden beneath the oil layers, suggesting not carelessness, but an artist endlessly searching for truer light.',
    promptSentence: 'X-ray scans showed that Henrik’s unfinished corner reflected his _____ rather than neglect.',
    options: [
      { id: 'A', text: 'perfectionism' },
      { id: 'B', text: 'impatience' },
      { id: 'C', text: 'forgetfulness' },
      { id: 'D', text: 'poverty' },
    ],
    correctOption: 'A',
  },

  // ================= BAND 4: ADVANCED (850L-1145L) - EXPOSITORY =================
  {
    id: 'b4_exp_01',
    band: 'B4_ADVANCED',
    genre: 'expository',
    title: 'Deep-Sea Hydrothermal Vents',
    passage:
      'For decades, marine biologists assumed that virtually all oceanic ecosystems ultimately depended upon sunlight driving photosynthesis near the surface. The discovery of thriving animal colonies clustered around volcanic hydrothermal vents miles beneath the waves overturned that assumption. Specialized bacteria oxidize dissolved sulfur compounds gushing from the seabed, generating chemical energy that sustains tube worms and blind shrimp in perpetual darkness.',
    promptSentence: 'Hydrothermal vent communities prove that ocean life can thrive without _____.',
    options: [
      { id: 'A', text: 'minerals' },
      { id: 'B', text: 'sunlight' },
      { id: 'C', text: 'bacteria' },
      { id: 'D', text: 'water' },
    ],
    correctOption: 'B',
  },
  {
    id: 'b4_exp_02',
    band: 'B4_ADVANCED',
    genre: 'expository',
    title: 'Urban Heat Islands',
    passage:
      'Satellite thermal surveys consistently demonstrate that dense metropolitan districts record noticeably higher afternoon temperatures than surrounding rural farmland. Dark asphalt roadways and concrete rooftops absorb intense solar radiation throughout the day and release stored warmth slowly after sunset. City planners increasingly plant street canopies and install reflective roofs to counteract this warming effect.',
    promptSentence: 'Reflective roofs and street trees help _____ urban heat island temperatures.',
    options: [
      { id: 'A', text: 'measure' },
      { id: 'B', text: 'intensify' },
      { id: 'C', text: 'reduce' },
      { id: 'D', text: 'ignore' },
    ],
    correctOption: 'C',
  },
  {
    id: 'b4_exp_03',
    band: 'B4_ADVANCED',
    genre: 'expository',
    title: 'Tree Rings as Climate Archives',
    passage:
      'Every growing season, temperate trees add a distinct concentric layer of wood beneath their bark, recording environmental conditions from that year. Abundant rainfall and mild temperatures produce wide, generous rings, whereas prolonged droughts leave behind tightly compressed bands. By cross-dating overlapping samples from living trunks and ancient timber beams, climatologists reconstruct regional weather histories spanning millennia.',
    promptSentence: 'Narrow tree rings typically indicate periods of environmental _____.',
    options: [
      { id: 'A', text: 'flooding' },
      { id: 'B', text: 'abundance' },
      { id: 'C', text: 'stability' },
      { id: 'D', text: 'stress' },
    ],
    correctOption: 'D',
  },
  {
    id: 'b4_exp_04',
    band: 'B4_ADVANCED',
    genre: 'expository',
    title: 'The Printing Press Revolution',
    passage:
      'Prior to Johannes Gutenberg’s movable metal type in fifteenth-century Europe, duplicating a single scholarly manuscript required months of painstaking hand copying by trained scribes. Consequently, books remained luxury possessions locked inside monastery libraries and royal courts. Rapid mechanical printing dramatically lowered production costs, allowing scientific diagrams and competing ideas to circulate among ordinary citizens.',
    promptSentence: 'Movable type accelerated the spread of knowledge by making books more _____.',
    options: [
      { id: 'A', text: 'affordable' },
      { id: 'B', text: 'decorative' },
      { id: 'C', text: 'secretive' },
      { id: 'D', text: 'fragile' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b4_exp_05',
    band: 'B4_ADVANCED',
    genre: 'expository',
    title: 'Mycorrhizal Forest Networks',
    passage:
      'Beneath the forest floor, microscopic fungal threads intertwine with tree roots to form vast underground networks linking neighboring pines and birches. Because fungi cannot manufacture sugars from sunlight, they absorb carbon compounds from mature canopy trees while supplying scarce phosphorus and nitrogen absorbed from mineral soil. Ecologists have even observed shaded seedlings receiving nutrients funneled through these shared fungal pathways.',
    promptSentence: 'Trees and underground fungi maintain a relationship that is mutually _____.',
    options: [
      { id: 'A', text: 'destructive' },
      { id: 'B', text: 'beneficial' },
      { id: 'C', text: 'accidental' },
      { id: 'D', text: 'temporary' },
    ],
    correctOption: 'B',
  },

  // ================= BAND 5: ACADEMIC (1150L+) - LITERATURE =================
  {
    id: 'b5_lit_01',
    band: 'B5_ACADEMIC',
    genre: 'literature',
    title: 'The Cartographer’s Hesitation',
    passage:
      'In his memoir of the coastal survey, the senior cartographer confessed that drawing an unwavering boundary line across shifting tidal marshes always troubled his scientific conscience. Every map, he observed, persuades its readers to mistake temporary human convenience for geological permanence, even as winter storms silently redraw the very shoreline committed to copperplate engraving.',
    promptSentence: 'The cartographer believed that printed maps often create an illusion of _____.',
    options: [
      { id: 'A', text: 'permanence' },
      { id: 'B', text: 'confusion' },
      { id: 'C', text: 'depth' },
      { id: 'D', text: 'velocity' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b5_lit_02',
    band: 'B5_ACADEMIC',
    genre: 'literature',
    title: 'Letters Never Dispatched',
    passage:
      'Among the diplomat’s private papers, biographers uncovered three thick volumes of drafts composed during the tense negotiations of 1919 yet conspicuously absent from official state archives. Unlike his polished public dispatches, which projected serene confidence in multilateral compromise, these unsent drafts betray profound skepticism regarding whether exhausted parliaments possessed the political will to ratify durable treaties.',
    promptSentence: 'Comparing the unsent drafts with official dispatches reveals a stark _____ in the diplomat’s outlook.',
    options: [
      { id: 'A', text: 'continuity' },
      { id: 'B', text: 'contrast' },
      { id: 'C', text: 'agreement' },
      { id: 'D', text: 'indifference' },
    ],
    correctOption: 'B',
  },
  {
    id: 'b5_lit_03',
    band: 'B5_ACADEMIC',
    genre: 'literature',
    title: 'Restoring the Fresco',
    passage:
      'Critics fiercely condemned the museum’s decision to remove centuries of darkened varnish from the Renaissance chapel ceiling, insisting that subdued tones preserved the solemnity intended by the master. Once conservators dissolved the grime, however, luminous ultramarine robes and crisp architectural shadows emerged, demonstrating that what skeptics revered as subtle melancholy was merely accumulated candle soot.',
    promptSentence: 'Cleaning the fresco proved that its famously muted palette was actually an _____ effect of age.',
    options: [
      { id: 'A', text: 'intentional' },
      { id: 'B', text: 'essential' },
      { id: 'C', text: 'accidental' },
      { id: 'D', text: 'artistic' },
    ],
    correctOption: 'C',
  },
  {
    id: 'b5_lit_04',
    band: 'B5_ACADEMIC',
    genre: 'literature',
    title: 'The Quiet Observatory',
    passage:
      'Although the desert observatory lacked the monumental glass mirrors financed by metropolitan universities, its isolated altitude afforded cloudless skies virtually free from artificial glare. Working patiently with modest photographic plates, the resident astronomer cataloged subtle orbital deviations among faint asteroids that wealthier institutions routinely overlooked amid brighter celestial targets.',
    promptSentence: 'The astronomer compensated for smaller instruments by exploiting favorable viewing _____.',
    options: [
      { id: 'A', text: 'budgets' },
      { id: 'B', text: 'optics' },
      { id: 'C', text: 'crowds' },
      { id: 'D', text: 'conditions' },
    ],
    correctOption: 'D',
  },
  {
    id: 'b5_lit_05',
    band: 'B5_ACADEMIC',
    genre: 'literature',
    title: 'The Paradox of Translation',
    passage:
      'Every literary translator confronts an inescapable dilemma when rendering idiomatic nineteenth-century prose into contemporary English: strict fidelity to archaic syntax preserves historical strangeness at the expense of natural cadence, whereas fluent modernization risks erasing the cultural distance that originally made the novel compelling.',
    promptSentence: 'According to the passage, achieving natural modern phrasing can inadvertently obscure a text’s historical _____.',
    options: [
      { id: 'A', text: 'distinctiveness' },
      { id: 'B', text: 'popularity' },
      { id: 'C', text: 'length' },
      { id: 'D', text: 'grammar' },
    ],
    correctOption: 'A',
  },

  // ================= BAND 5: ACADEMIC (1150L+) - EXPOSITORY =================
  {
    id: 'b5_exp_01',
    band: 'B5_ACADEMIC',
    genre: 'expository',
    title: 'Replication in Behavioral Science',
    passage:
      'Over the past decade, empirical psychologists have increasingly emphasized independent replication studies to distinguish robust cognitive phenomena from statistical flukes produced by small sample sizes. When subsequent laboratories fail to reproduce an acclaimed finding under identical experimental protocols, researchers must reevaluate whether subtle contextual moderators or selective reporting originally inflated the apparent effect.',
    promptSentence: 'Independent replication primarily serves to verify the _____ of published scientific findings.',
    options: [
      { id: 'A', text: 'novelty' },
      { id: 'B', text: 'reliability' },
      { id: 'C', text: 'popularity' },
      { id: 'D', text: 'simplicity' },
    ],
    correctOption: 'B',
  },
  {
    id: 'b5_exp_02',
    band: 'B5_ACADEMIC',
    genre: 'expository',
    title: 'Algorithmic Credit Scoring',
    passage:
      'Proponents of machine-learning credit models contend that automated underwriting evaluates thousands of behavioral signals objectively, extending financial access to applicants lacking traditional banking histories. Nevertheless, legal scholars caution that predictive algorithms trained on skewed historical lending records risk encoding systemic disparities beneath an appearance of mathematical neutrality unless subjected to rigorous external auditing.',
    promptSentence: 'Without external oversight, automated models may inadvertently perpetuate existing _____.',
    options: [
      { id: 'A', text: 'interest rates' },
      { id: 'B', text: 'computations' },
      { id: 'C', text: 'biases' },
      { id: 'D', text: 'profits' },
    ],
    correctOption: 'C',
  },
  {
    id: 'b5_exp_03',
    band: 'B5_ACADEMIC',
    genre: 'expository',
    title: 'Antibiotic Resistance Dynamics',
    passage:
      'Widespread administration of broad-spectrum antibiotics exerts intense selective pressure across bacterial populations, eliminating susceptible strains while leaving behind rare mutants carrying protective efflux pumps or altered target enzymes. Once competing microbes are cleared from the host environment, these resistant variants proliferate rapidly and can even transfer resistance genes horizontally via mobile plasmids.',
    promptSentence: 'Overusing antibiotics accelerates resistance by favoring the survival of _____ bacterial strains.',
    options: [
      { id: 'A', text: 'fragile' },
      { id: 'B', text: 'dormant' },
      { id: 'C', text: 'identical' },
      { id: 'D', text: 'mutated' },
    ],
    correctOption: 'D',
  },
  {
    id: 'b5_exp_04',
    band: 'B5_ACADEMIC',
    genre: 'expository',
    title: 'Carbon Sequestration in Peatlands',
    passage:
      'Although northern peatlands occupy barely three percent of Earth’s terrestrial surface, waterlogged and oxygen-poor conditions slow microbial decomposition so severely that partially decayed moss accumulates over millennia into vast organic carbon reservoirs. When drainage ditches lower the water table for agriculture or forestry, exposed peat oxidizes rapidly, transforming a long-term carbon sink into a potent greenhouse emission source.',
    promptSentence: 'Draining peatlands reverses their climatic role by accelerating organic _____.',
    options: [
      { id: 'A', text: 'decomposition' },
      { id: 'B', text: 'freezing' },
      { id: 'C', text: 'precipitation' },
      { id: 'D', text: 'photosynthesis' },
    ],
    correctOption: 'A',
  },
  {
    id: 'b5_exp_05',
    band: 'B5_ACADEMIC',
    genre: 'expository',
    title: 'Conjoint Psychometric Scaling',
    passage:
      'Unlike normative percentile rankings that merely situate an examinee relative to a reference cohort without specifying which prose structures remain accessible, conjoint measurement models calibrate person proficiency and text complexity along a single interval continuum. Consequently, educators can forecast anticipated comprehension levels directly from the arithmetic difference between reader ability and passage demand.',
    promptSentence: 'Conjoint scaling enables direct comprehension predictions because reader ability and text difficulty share a common _____.',
    options: [
      { id: 'A', text: 'publisher' },
      { id: 'B', text: 'metric' },
      { id: 'C', text: 'classroom' },
      { id: 'D', text: 'alphabet' },
    ],
    correctOption: 'B',
  },
];
