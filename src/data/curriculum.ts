import type { Question, SeedCardInput, Subject, SyllabusEntry, Topic } from "../types";
import { JUNIOR_ENTRIES } from "./ontario-junior";
import { SENIOR_ENTRIES } from "./ontario-senior";
import { PATHWAY_ENTRIES } from "./ontario-pathways";
import { MATH_JUNIOR_ENTRIES } from "./math-junior";
import { MATH_SENIOR_ENTRIES } from "./math-senior";

export const SUBJECTS: Subject[] = [
  {
    id: "mathematics",
    name: "Mathematics",
    color: "#0E6B5E",
    tint: "#DDEEE8",
    topics: ["math-fractions-ratios-percentages", "math-algebra-foundations", "math-linear-functions-graphs", "math-geometry-pythagoras"],
  },
  {
    id: "science",
    name: "Science",
    color: "#3E5C76",
    tint: "#DCE6EF",
    topics: ["science-cells-photosynthesis", "science-forces-energy", "science-atoms-reactions", "science-electricity-waves"],
  },
  {
    id: "english",
    name: "English",
    color: "#7A4A5E",
    tint: "#EFDFE6",
    topics: ["english-grammar-sentences", "english-reading-comprehension", "english-vocabulary-context", "english-essay-writing"],
  },
  {
    id: "history",
    name: "History",
    color: "#A64B2A",
    tint: "#F6E2D5",
    topics: ["history-ancient-civilisations", "history-revolutions-causes", "history-world-wars", "history-colonialism-independence"],
  },
  {
    id: "geography",
    name: "Geography",
    color: "#8C5A08",
    tint: "#F5EAD0",
    topics: ["geography-climate-biomes", "geography-maps-scale", "geography-population-urbanisation", "geography-resources-sustainability"],
  },
  {
    id: "computer-science",
    name: "Computer Science",
    color: "#565A8C",
    tint: "#E1E2F2",
    topics: ["cs-computational-thinking", "cs-python-fundamentals", "cs-internet-security", "cs-how-ai-works"],
  },
];

const LEGACY_TOPICS: Topic[] = [
  {
    id: "math-fractions-ratios-percentages",
    subjectId: "mathematics",
    title: "Fractions, Ratios & Percentages",
    level: "Foundation",
    blurb: "Compare parts of a whole and move between fractions, ratios and percentages.",
    definition: "A fraction names equal parts of a whole, such as 3/4. A ratio compares two quantities, and a percentage is a ratio out of 100. Converting between these forms makes comparisons and calculations easier.",
    eli5: "Think of a pizza cut into equal slices: the fraction tells you how many slices you got. A ratio is like sharing sweets fairly between friends, and a percentage is a score out of 100.",
    steps: ["Find a common denominator before adding or subtracting fractions.", "Simplify by dividing the top and bottom by the same number.", "Turn a fraction into a percentage: divide, then multiply by 100.", "For a ratio a:b, divide the total by a+b to find one share."],
    example: "What is 25% of 80? 25% is 25/100 = 1/4, and 80 divided by 4 is 20, so the answer is 20.",
    practice: { q: "What is 50% of 36?", a: "18" },
    aliases: ["what is a fraction", "how do percentages work", "ratio help", "fractions help", "percentages of amounts", "sharing in a ratio"],
    keywords: ["fraction", "ratio", "percentage", "percent", "numerator", "denominator", "equivalent", "simplify", "share", "proportion"],
  },
  {
    id: "math-algebra-foundations",
    subjectId: "mathematics",
    title: "Algebra Foundations",
    level: "Foundation",
    blurb: "Use letters for unknown numbers and solve equations step by step.",
    definition: "Algebra uses letters to stand for unknown numbers so rules can be written generally. An expression combines numbers, letters and operations, while an equation says two expressions are equal. Solving an equation means finding the value that makes it true.",
    eli5: "Algebra is like a mystery number hidden in a box. You do the same undoing steps to both sides until the box is alone and you can see what is inside.",
    steps: ["Keep equations balanced by doing the same operation to both sides.", "Undo addition or subtraction before multiplication or division.", "Collect like terms, such as 3x + 2x = 5x.", "Substitute a value into an expression to check it."],
    example: "Solve 3x + 5 = 20. Subtract 5 to get 3x = 15, then divide by 3, so x = 5.",
    practice: { q: "Solve x + 7 = 12.", a: "x = 5" },
    aliases: ["what is algebra", "solve for x", "algebra basics", "linear equations help", "finding the unknown number", "algebra equations"],
    keywords: ["algebra", "variable", "expression", "equation", "solve", "substitute", "like terms", "unknown"],
  },
  {
    id: "math-linear-functions-graphs",
    subjectId: "mathematics",
    title: "Linear Functions & Graphs",
    level: "Core",
    blurb: "Read and draw straight lines of the form y = mx + c.",
    definition: "A linear function forms a straight-line graph and has the form y = mx + c. The number m is the gradient, showing steepness, and c is the y-intercept where the line crosses the vertical axis. Each input x gives exactly one output y.",
    eli5: "A linear graph is like a ramp drawn on paper: it rises by the same amount every step across. The gradient simply says how steep that ramp is.",
    steps: ["Read the gradient m as rise divided by run.", "Find c where the graph crosses the y-axis.", "Substitute x into y = mx + c to find y.", "Use two points to work out the gradient first."],
    example: "For y = 2x + 3, when x = 4, y = 8 + 3 = 11. The gradient is 2 and the intercept is 3.",
    practice: { q: "What is y when y = 3x - 1 and x = 4?", a: "11" },
    aliases: ["linear graphs", "straight line graphs", "y=mx+c", "gradient and intercept", "graphs of functions", "slope graphs"],
    keywords: ["linear", "function", "graph", "gradient", "intercept", "slope", "straight line", "y=mx+c"],
  },
  {
    id: "math-geometry-pythagoras",
    subjectId: "mathematics",
    title: "Geometry & Pythagoras",
    level: "Core",
    blurb: "Use Pythagoras' theorem in right-angled triangles.",
    definition: "Geometry studies shapes, sizes and positions. Pythagoras' theorem says that in a right-angled triangle, the square of the hypotenuse equals the sum of the squares of the other two sides: a^2 + b^2 = c^2. The hypotenuse is the longest side, opposite the right angle.",
    eli5: "Imagine building squares on the two short sides of a right-angled triangle. Pythagoras says those two squares together have exactly the same area as the big square on the long slanted side.",
    steps: ["Check the triangle is right-angled and find the hypotenuse.", "Write a^2 + b^2 = c^2 with the hypotenuse as c.", "Rearrange if you are looking for a short side.", "Take the square root and include units."],
    example: "Legs of 3 and 4: hypotenuse squared = 9 + 16 = 25, so the hypotenuse is 5.",
    practice: { q: "A right-angled triangle has legs 6 and 8. How long is the hypotenuse?", a: "10" },
    aliases: ["pythagoras", "pythagorean theorem", "right triangle help", "hypotenuse", "geometry triangles", "find the missing side"],
    keywords: ["geometry", "pythagoras", "triangle", "hypotenuse", "right-angled", "square", "angle", "theorem"],
  },
  {
    id: "science-cells-photosynthesis",
    subjectId: "science",
    title: "Cells & Photosynthesis",
    level: "Foundation",
    blurb: "How cells work and how plants make food from light.",
    definition: "Cells are the basic units of life, and plant cells contain chloroplasts where photosynthesis happens. Photosynthesis uses light energy to convert carbon dioxide and water into glucose and oxygen. The glucose stores energy for growth and other plant processes.",
    eli5: "A leaf is like a tiny solar-powered kitchen. It catches sunlight, takes in air and water, and cooks them into sugary food (glucose), breathing out oxygen for us.",
    steps: ["Chlorophyll in chloroplasts absorbs sunlight.", "Carbon dioxide enters the leaf through stomata.", "Water is absorbed by roots and travels up to the leaves.", "Light energy converts carbon dioxide and water into glucose and oxygen.", "Glucose is used for energy and growth, or stored as starch."],
    example: "A plant in bright light photosynthesises faster than one in dim light, because more light energy is available to make glucose.",
    practice: { q: "Which gas does photosynthesis take in from the air?", a: "Carbon dioxide" },
    aliases: ["what is photosynthesis", "how plants make food", "plant cells", "chlorophyll and chloroplasts", "cells and photosynthesis", "why do plants need sunlight"],
    keywords: ["photosynthesis", "cell", "chloroplast", "glucose", "oxygen", "carbon dioxide", "chlorophyll", "leaf", "stomata"],
  },
  {
    id: "science-forces-energy",
    subjectId: "science",
    title: "Forces & Energy",
    level: "Core",
    blurb: "Pushes, pulls and the energy they transfer.",
    definition: "Forces are pushes or pulls that can change the motion or shape of an object. Energy is the ability to do work and comes in forms such as kinetic, gravitational potential, elastic and thermal. In a closed system, energy is conserved as it transfers between forms.",
    eli5: "Like teammates pushing a trolley, forces start, stop or turn movement. Energy is their stored go-power: it is passed around and changes form, but never simply vanishes.",
    steps: ["Identify the forces acting, such as gravity, friction and a push.", "Force and acceleration are linked by F = ma.", "Kinetic energy grows with mass and with speed squared.", "Gravitational potential energy increases with height.", "When one form of energy decreases, another usually increases."],
    example: "A 2 kg ball is lifted 3 m. Using g = 10 N/kg, its gravitational potential energy gain is about mgh = 2 x 10 x 3 = 60 J.",
    practice: { q: "In what unit is energy measured?", a: "Joules" },
    aliases: ["what are forces", "energy transfers", "kinetic energy", "friction and gravity", "how forces work", "newton laws"],
    keywords: ["force", "energy", "kinetic", "potential", "friction", "gravity", "mass", "acceleration", "joules"],
  },
  {
    id: "science-atoms-reactions",
    subjectId: "science",
    title: "Atoms & Reactions",
    level: "Core",
    blurb: "Atoms, compounds and balanced chemical equations.",
    definition: "Atoms are tiny particles that make up all matter, with protons, neutrons and electrons. Atoms combine into molecules and compounds in chemical reactions. In a reaction atoms are rearranged, not created or destroyed, so total mass is conserved.",
    eli5: "Atoms are like LEGO bricks. Chemical reactions pull bricks apart and snap them together in new shapes, but no bricks appear or disappear.",
    steps: ["Identify the reactants and the products in a word equation.", "Balance the equation so every atom type matches on both sides.", "Use conservation of mass: reactant mass equals product mass.", "Check that charges balance in ionic equations."],
    example: "Methane burning: CH4 + 2O2 gives CO2 + 2H2O. Each side has 1 carbon, 4 hydrogen and 4 oxygen atoms.",
    practice: { q: "What is conserved in a chemical reaction?", a: "Total mass" },
    aliases: ["what is an atom", "chemical reactions", "balancing equations", "elements and compounds", "chemistry reactions help", "atoms molecules compounds"],
    keywords: ["atom", "element", "compound", "molecule", "reaction", "balance", "proton", "neutron", "electron", "mass"],
  },
  {
    id: "science-electricity-waves",
    subjectId: "science",
    title: "Electricity & Waves",
    level: "Exam",
    blurb: "Circuits, current and how waves carry energy.",
    definition: "Electric current is the flow of charge through a conductor, driven by a voltage. Waves transfer energy without transferring matter from place to place. Waves have amplitude, wavelength and frequency, and light and sound travel at very different speeds.",
    eli5: "Electricity is like water flowing through a hose when you turn on a tap. A wave is like a ripple racing across a pond while the water itself mostly stays put.",
    steps: ["Voltage drives current around a circuit.", "Current equals voltage divided by resistance: V = IR.", "Frequency is waves per second, measured in hertz.", "Wave speed equals frequency times wavelength.", "Sound needs a medium to travel through; light does not."],
    example: "If the voltage is 12 V and the current is 2 A, resistance = V/I = 12/2 = 6 ohms.",
    practice: { q: "Which formula links voltage, current and resistance?", a: "V = IR" },
    aliases: ["how electricity works", "electric circuits", "sound and light waves", "voltage current resistance", "waves explained", "ohms law"],
    keywords: ["electricity", "current", "voltage", "resistance", "wave", "frequency", "wavelength", "circuit", "sound", "light"],
  },
  {
    id: "english-grammar-sentences",
    subjectId: "english",
    title: "Grammar & Sentences",
    level: "Foundation",
    blurb: "Subjects, verbs and punctuation that make sentences work.",
    definition: "Grammar is the set of rules for how words form sentences. A sentence needs a subject and a verb and expresses a complete thought. Punctuation such as capital letters and full stops helps readers follow the meaning accurately.",
    eli5: "Grammar is the recipe that tells words how to line up so someone else can understand you. Without it, a sentence is like a puzzle with the pieces in the wrong places.",
    steps: ["Find the subject (who or what) and the verb (the action).", "A full sentence must make complete sense on its own.", "Start sentences with a capital letter and end with a full stop.", "Use commas to separate lists and clarify meaning.", "Check subject and verb agree, for example 'she goes', not 'she go'."],
    example: "'The dog runs' is a sentence (subject: dog, verb: runs). 'because the dog' is not complete, so it is only a clause.",
    practice: { q: "In 'The cat sleeps', what is the verb?", a: "sleeps" },
    aliases: ["what is a sentence", "grammar help", "subject and verb", "full stops and punctuation", "parts of a sentence", "grammar rules"],
    keywords: ["grammar", "sentence", "subject", "verb", "punctuation", "capital", "full stop", "comma", "noun"],
  },
  {
    id: "english-reading-comprehension",
    subjectId: "english",
    title: "Reading Comprehension",
    level: "Core",
    blurb: "Understand texts, infer meanings and quote evidence.",
    definition: "Reading comprehension is understanding what a text says and implies. Readers identify main ideas, supporting details and the author's purpose, and answer questions using evidence from the text. Inference goes beyond the words on the page, using clues and background knowledge.",
    eli5: "Comprehension is detective work with a book. Some clues are written plainly, and others you must spot from hints the author leaves behind.",
    steps: ["Read the title and skim first to get the overall gist.", "Underline key words and evidence as you read.", "Ask who, what, when, where and why.", "Separate facts stated in the text from inferences you make.", "Answer in your own words and quote evidence."],
    example: "If a text says a character slammed the door and stormed out, you can infer she was angry, even though the word 'angry' is never stated.",
    practice: { q: "What does inference mean?", a: "A conclusion you make from clues and evidence rather than words stated directly" },
    aliases: ["understanding texts", "inference and evidence", "how to answer comprehension questions", "reading help", "main idea of a text", "comprehension skills"],
    keywords: ["reading", "comprehension", "inference", "evidence", "main idea", "detail", "author", "infer", "quote"],
  },
  {
    id: "english-vocabulary-context",
    subjectId: "english",
    title: "Vocabulary in Context",
    level: "Foundation",
    blurb: "Work out word meanings from clues around them.",
    definition: "Vocabulary is the range of words you know and can use. Learning words in context means using surrounding clues to work out a word's meaning and remember how it is used. Word roots, prefixes and suffixes also help unlock unfamiliar words.",
    eli5: "New words are like missing puzzle pieces. The sentences around them hold clues, like a picture on the box, that show what shape the piece must be.",
    steps: ["Read the whole sentence before guessing a word's meaning.", "Look for definition, example or contrast clues.", "Break the word into root, prefix and suffix.", "Check the dictionary to confirm your guess.", "Use the word in your own sentence to remember it."],
    example: "In 'Nocturnal animals hunt at night', the clue 'hunt at night' tells you nocturnal means active at night.",
    practice: { q: "What is the prefix in the word 'unhappy'?", a: "un-" },
    aliases: ["word meanings in context", "unfamiliar words", "context clues", "synonyms and antonyms", "vocabulary help", "learning new words"],
    keywords: ["vocabulary", "context", "meaning", "prefix", "suffix", "root", "synonym", "antonym", "clue"],
  },
  {
    id: "english-essay-writing",
    subjectId: "english",
    title: "Essay Writing",
    level: "Exam",
    blurb: "Plan, paragraph and conclude a clear, argued essay.",
    definition: "An essay is an organised piece of writing that explores a question or argues a viewpoint. Strong essays have a clear introduction, developed paragraphs each with a topic sentence and evidence, and a conclusion. Planning helps the ideas flow logically.",
    eli5: "Writing an essay is like building a house. The introduction is the front door, each paragraph is a room, and the conclusion ties the roof on top.",
    steps: ["Plan your thesis and main points before writing.", "Introduction: give context, then state a clear thesis.", "Each paragraph: point, evidence, explanation, link.", "Use linking words to connect ideas smoothly.", "Conclusion: restate your answer without new points."],
    example: "Paragraph: 'School uniforms reduce distractions. For example, pupils spend less time choosing outfits. This keeps attention on lessons. Therefore, uniforms help learning.'",
    practice: { q: "What should an essay conclusion do?", a: "Restate the thesis and summarise the main points without introducing new ideas" },
    aliases: ["how to write an essay", "essay introduction and conclusion", "topic sentences", "essay help", "planning an essay", "paragraph structure"],
    keywords: ["essay", "thesis", "introduction", "paragraph", "evidence", "conclusion", "topic sentence", "linking", "plan"],
  },
  {
    id: "history-ancient-civilisations",
    subjectId: "history",
    title: "Ancient Civilisations",
    level: "Foundation",
    blurb: "Egypt, Mesopotamia, Greece and Rome: early complex societies.",
    definition: "Ancient civilisations were complex societies that developed farming, writing, cities and governments thousands of years ago. Examples include Egypt, Mesopotamia, Greece and Rome. Studying artefacts and written records helps historians understand daily life and beliefs.",
    eli5: "Long ago people built the first big cities. It is like a giant puzzle: archaeologists piece together pots, temples and carvings to picture how people lived.",
    steps: ["Identify where and when the civilisation flourished.", "Consider geography: rivers such as the Nile aided farming.", "Examine sources such as artefacts, writing and buildings.", "Compare beliefs, trade and government.", "Avoid judging the past only by today's standards."],
    example: "The Nile's annual floods made Egyptian farming possible, which supported cities, trade and pyramid building.",
    practice: { q: "Which river helped ancient Egyptian civilisation grow?", a: "The Nile" },
    aliases: ["ancient egypt rome and greece", "mesopotamia", "the pyramids", "what were ancient civilisations", "ancient history help", "pharaohs"],
    keywords: ["ancient", "civilisation", "Egypt", "Rome", "Greece", "Mesopotamia", "river", "artefact", "writing", "pharaoh"],
  },
  {
    id: "history-revolutions-causes",
    subjectId: "history",
    title: "Revolutions & Causes",
    level: "Core",
    blurb: "Why revolutions happen and how they change society.",
    definition: "A revolution is a rapid, fundamental change in the political or social order, often driven by grievances against those in power. Causes can include unfair taxes, weak rulers, new ideas such as liberty and equality, and economic hardship. Revolutions change who holds power and how society is organised.",
    eli5: "A revolution is like shaking a snow globe. People fed up with unfair rules push for a big reset, and new ideas and leaders take their place.",
    steps: ["Identify grievances against the old regime.", "Look for a triggering event that sparks action.", "Ideas and leaders spread a new vision.", "Economic and social pressures widen support.", "Assess the changes and consequences afterwards."],
    example: "The French Revolution was driven by debt, unfair taxes, food prices and Enlightenment ideas; storming the Bastille became a symbol of revolt against the king.",
    practice: { q: "Name one cause of the French Revolution.", a: "Financial crisis and unfair taxes" },
    aliases: ["why revolutions happen", "french revolution causes", "causes of revolution", "american revolution", "revolution help", "overthrowing a government"],
    keywords: ["revolution", "causes", "taxes", "rights", "government", "enlightenment", "protest", "change", "king"],
  },
  {
    id: "history-world-wars",
    subjectId: "history",
    title: "World Wars",
    level: "Core",
    blurb: "The causes, course and consequences of WW1 and WW2.",
    definition: "The two World Wars were global conflicts involving many nations and new military technology. World War I (1914-18) centred on alliances, empire and nationalism and ended with the Treaty of Versailles. World War II (1939-45) began after Nazi Germany invaded Poland and ended with the defeat of the Axis powers.",
    eli5: "Two giant quarrels pulled in countries from all around the world. Alliances worked like teams, and the effects of both wars shaped the world for decades afterwards.",
    steps: ["WW1 causes: alliances, imperial rivalry, nationalism, militarism, and the assassination trigger.", "Trench warfare caused a stalemate on the Western Front in WW1.", "WW2 causes: resentment over Versailles, the Great Depression and Hitler's expansion.", "The Allies won in 1945; the United Nations was founded and a Cold War began.", "Remember the civilian impact, including the Holocaust, accurately."],
    example: "The assassination of Archduke Franz Ferdinand in 1914 activated the alliance system, turning a regional crisis into a world war.",
    practice: { q: "In which year did World War II end?", a: "1945" },
    aliases: ["ww1 and ww2", "first world war", "second world war", "treaty of versailles", "why did world war happen", "world war help"],
    keywords: ["world war", "ww1", "ww2", "1914", "1939", "alliance", "versailles", "hitler", "trenches", "axis", "allied"],
  },
  {
    id: "history-colonialism-independence",
    subjectId: "history",
    title: "Colonialism & Independence",
    level: "Exam",
    blurb: "How empires ruled colonies and how independence was won.",
    definition: "Colonialism is the control of a territory and its people by another country, often exploiting their resources and labour. Colonial powers drew borders, imposed administrations and disrupted local societies and economies. Independence movements after World War II challenged colonial rule and reshaped the world map.",
    eli5: "Colonialism is like one country taking over another's house and making the rules for its own benefit. Independence is the people winning back the keys and the right to govern themselves.",
    steps: ["Identify the colonising power and its motives: resources, trade and land.", "Understand the effects on colonised people and economies.", "Resistance and nationalist movements challenge colonial rule.", "After WW2, pressure and movements led to independence.", "Legacies such as borders and inequality still cause debate today."],
    example: "India gained independence from Britain in 1947 after the Gandhi-led nonviolent movement and growing pressure after the war.",
    practice: { q: "What does colonialism mean?", a: "One country ruling another territory and its people" },
    aliases: ["what is colonialism", "decolonisation", "independence movements", "british empire and india", "colonies gaining independence", "anti-colonial resistance"],
    keywords: ["colonialism", "independence", "empire", "colony", "decolonisation", "resistance", "resources", "borders", "india"],
  },
  {
    id: "geography-climate-biomes",
    subjectId: "geography",
    title: "Climate & Biomes",
    level: "Foundation",
    blurb: "Weather patterns, climate zones and major biomes.",
    definition: "Climate is the long-term pattern of weather in a region, while a biome is a large area with characteristic plants and animals shaped by that climate. Temperature and rainfall shape biomes such as rainforest, desert, grassland and tundra. Climate change is shifting many biomes and weather patterns.",
    eli5: "Weather is today's outfit, but climate is the clothes a place usually wears through the year. A biome is like a neighbourhood type where the plants and animals are suited to that heat or rain.",
    steps: ["Use temperature and rainfall graphs to identify a climate.", "Rainforest: hot and wet all year. Desert: very little rain.", "Plants and animals adapt to their biome's conditions.", "Latitude, altitude and ocean currents influence climate.", "Climate change alters habitats and rainfall patterns."],
    example: "A tropical rainforest near the equator receives over 2000 mm of rain a year and stays hot, supporting dense evergreen trees.",
    practice: { q: "Which biome is hot and dry with very little rain?", a: "Desert" },
    aliases: ["what is climate", "rainforest desert and tundra", "weather versus climate", "major biomes", "climate zones", "geography climate help"],
    keywords: ["climate", "biome", "rainforest", "desert", "tundra", "rainfall", "temperature", "latitude", "weather"],
  },
  {
    id: "geography-maps-scale",
    subjectId: "geography",
    title: "Maps & Scale",
    level: "Foundation",
    blurb: "Measure real distances using map scale and grid references.",
    definition: "Maps represent real places at a reduced size. Scale relates distance on the map to distance on the ground: for example, 1:50000 means 1 cm on the map equals 50000 cm (0.5 km) on the ground. Symbols, grid references and contour lines add further information.",
    eli5: "A map is like a photograph shrunk down. The scale tells you how much the real world has been squeezed onto the paper.",
    steps: ["Use the scale bar or the representative fraction.", "Measure the map distance, then multiply by the scale.", "Use the legend to decode symbols.", "Grid references: eastings first, then northings (along the corridor, up the stairs).", "Contour lines show height; lines close together mean steep ground."],
    example: "At 1:25000, 4 cm on the map equals 100000 cm on the ground, which is 1 km.",
    practice: { q: "At a scale of 1:10000, what ground distance is 3 cm on the map, in metres?", a: "300 metres" },
    aliases: ["how to use map scale", "measuring map distance", "grid references", "contour lines", "ordnance survey maps", "map skills"],
    keywords: ["map", "scale", "distance", "grid reference", "legend", "contour", "symbol", "direction"],
  },
  {
    id: "geography-population-urbanisation",
    subjectId: "geography",
    title: "Population & Urbanisation",
    level: "Core",
    blurb: "Where people live, why cities grow and the challenges that follow.",
    definition: "Population geography studies how many people live where and why they move. Urbanisation is the growth of cities as people move from rural to urban areas for jobs and services. Rapid urban growth can strain housing, transport and services while also creating economic opportunities.",
    eli5: "Population is about where crowds gather. Migration is moving seats because the city promises jobs and excitement, but it can become very crowded.",
    steps: ["Population density = population divided by area.", "People are drawn by jobs, water, fertile land, transport and safety.", "Urbanisation is driven by rural-to-urban migration and natural increase.", "A megacity has more than 10 million people.", "Challenges include slums, congestion and pollution; planning and services respond."],
    example: "An area of 100 km^2 with 500000 people has a density of 5000 people per km^2.",
    practice: { q: "What is a city with over 10 million people called?", a: "Megacity" },
    aliases: ["why cities grow", "population density", "rural to urban migration", "megacities", "urbanisation explained", "city growth problems"],
    keywords: ["population", "urbanisation", "density", "megacity", "migration", "rural", "urban", "city"],
  },
  {
    id: "geography-resources-sustainability",
    subjectId: "geography",
    title: "Resources & Sustainability",
    level: "Exam",
    blurb: "Natural resources, renewable energy and protecting the future.",
    definition: "Natural resources are materials from Earth that people use, such as water, forests, minerals and fossil fuels. Sustainability means meeting present needs without undermining future generations' ability to meet theirs. Overuse and pollution require careful management and renewable alternatives.",
    eli5: "Earth is like a shared pantry. Sustainability means taking your lunch but leaving enough stocked for dinner, so future people can eat too.",
    steps: ["Classify resources as renewable (replenished) or non-renewable (finite).", "Consider how resources are distributed and consumed unequally.", "Resource use impacts ecosystems and the climate.", "Sustainable management: recycle, protect and use renewable energy.", "Weigh trade-offs between development and conservation."],
    example: "Solar and wind energy are renewable; coal is finite and releases carbon dioxide when burned.",
    practice: { q: "Is timber renewable or non-renewable if it is managed sustainably?", a: "Renewable" },
    aliases: ["renewable and non-renewable resources", "sustainable development", "natural resources geography", "sustainability explained", "fossil fuels versus renewables", "conserving resources"],
    keywords: ["resources", "sustainability", "renewable", "non-renewable", "fossil fuels", "conservation", "recycle", "ecosystem", "sustainable"],
  },
  {
    id: "cs-computational-thinking",
    subjectId: "computer-science",
    title: "Computational Thinking",
    level: "Foundation",
    blurb: "Decomposition, abstraction, patterns and algorithms.",
    definition: "Computational thinking is a problem-solving approach using abstraction, decomposition, algorithms, patterns and data. Decomposition breaks a problem into smaller parts, while abstraction hides irrelevant detail to focus on the essentials. These ideas underpin programming and computing systems.",
    eli5: "Computational thinking is like solving a jigsaw by sorting the pieces first. You break the big picture into smaller bits, spot repeating patterns and make a step-by-step plan.",
    steps: ["Decompose the problem into sub-problems.", "Abstract away irrelevant detail.", "Spot patterns and generalise the solution.", "Design an algorithm: precise steps in order.", "Test, debug and refine the solution."],
    example: "Finding the fastest route: decompose it into legs, abstract away building colours, and use an algorithm that picks the shortest connections.",
    practice: { q: "Breaking a problem into smaller parts is called what?", a: "Decomposition" },
    aliases: ["abstraction and decomposition", "problem solving in computing", "computational thinking help", "algorithms and patterns", "cs thinking skills", "breaking down problems"],
    keywords: ["computational", "thinking", "abstraction", "decomposition", "algorithm", "pattern", "data", "debug", "generalisation"],
  },
  {
    id: "cs-python-fundamentals",
    subjectId: "computer-science",
    title: "Python Fundamentals",
    level: "Core",
    blurb: "Variables, conditions, loops and functions in Python.",
    definition: "Python is a readable programming language using variables, types, conditionals, loops and functions. Programs run instructions in sequence, repeat steps with loops and make decisions with if statements. Print and input let programs communicate with users.",
    eli5: "Python is like giving a computer a recipe in almost plain English. Variables are labelled boxes, loops repeat steps, and if statements choose which fork in the road to take.",
    steps: ["Variables store values; names cannot start with a digit.", "Use numbers, strings and booleans correctly.", "if / elif / else branch based on conditions.", "for repeats a known number of times; while repeats until a condition is false.", "Functions group reusable steps; use print to test output."],
    example: "The code 'for i in range(3): print(i)' prints 0, then 1, then 2.",
    practice: { q: "Which Python keyword repeats code while a condition is true?", a: "while" },
    aliases: ["python for beginners", "learn python basics", "python loops and variables", "coding in python help", "python programming basics", "what is python"],
    keywords: ["python", "variable", "loop", "condition", "function", "print", "string", "integer", "boolean", "range"],
  },
  {
    id: "cs-internet-security",
    subjectId: "computer-science",
    title: "Internet & Security",
    level: "Core",
    blurb: "How the internet works and how to stay safe online.",
    definition: "The internet is a global network of networks exchanging data using shared protocols. Browsers use DNS, IP addresses and HTTP or HTTPS to fetch pages. Security protects data with strong passwords, encryption, updates and awareness of phishing and malware.",
    eli5: "The internet is like a giant road network delivering packets of letters. Security is the locks, passwords and seatbelts that keep thieves out while the letters travel.",
    steps: ["An IP address identifies a device; DNS translates names into addresses.", "HTTP requests fetch webpages; HTTPS encrypts them.", "Use unique, strong passwords and multi-factor authentication.", "Beware phishing: check the sender, links and urgency tactics.", "Keep software updated to patch vulnerabilities."],
    example: "Multi-factor authentication (MFA) adds a code from your phone, so a stolen password alone is not enough to log in.",
    practice: { q: "What does HTTPS add compared with HTTP?", a: "Encryption" },
    aliases: ["how the internet works", "online safety", "phishing and passwords", "dns ip and https", "cyber security basics", "staying safe online"],
    keywords: ["internet", "security", "password", "encryption", "phishing", "malware", "dns", "http", "https", "ip"],
  },
  {
    id: "cs-how-ai-works",
    subjectId: "computer-science",
    title: "How AI Works",
    level: "Exam",
    blurb: "Training data, neural networks and the limits of AI.",
    definition: "Artificial intelligence systems learn patterns from data, especially machine-learning models trained on examples. Neural networks adjust numerical weights during training to improve their predictions. AI can generate text or classify images, but it does not understand like humans and can make errors.",
    eli5: "AI learns like a student practising millions of examples. It spots patterns and guesses an answer, but it can be confidently wrong, so you should check its work.",
    steps: ["Gather training data: many examples with correct answers.", "The model finds patterns and adjusts its weights.", "Test on unseen examples and measure accuracy.", "Deploy the model for a prediction or generation task.", "Watch for bias and errors; humans should check important output."],
    example: "An image classifier trained on labelled cat and dog photos learns features such as ears and fur shape, and may still mistake a cushion for a cat.",
    practice: { q: "What does AI learn patterns from?", a: "Data (training examples)" },
    aliases: ["what is ai", "artificial intelligence explained", "machine learning", "neural networks", "how ai learns", "ai for students"],
    keywords: ["ai", "artificial intelligence", "machine learning", "data", "training", "model", "neural network", "pattern", "prediction"],
  },
];

/** >= 3 questions per topic. MCQ answers are the exact correct option text. */
const LEGACY_QUESTIONS: Question[] = [
  { id: "q-math-fractions-ratios-percentages-1", subjectId: "mathematics", topicId: "math-fractions-ratios-percentages", type: "numeric", prompt: "What is 25% of 80?", answer: "20", explanation: "25% is one quarter, and 80 divided by 4 is 20.", difficulty: 1 },
  { id: "q-math-fractions-ratios-percentages-2", subjectId: "mathematics", topicId: "math-fractions-ratios-percentages", type: "mcq", prompt: "Simplify the fraction 12/18.", options: ["2/3", "3/4", "3/5", "5/6"], answer: "2/3", explanation: "Divide the numerator and denominator by 6: 12/18 = 2/3.", difficulty: 2 },
  { id: "q-math-fractions-ratios-percentages-3", subjectId: "mathematics", topicId: "math-fractions-ratios-percentages", type: "numeric", prompt: "A sum of 40 is shared in the ratio 2:3. How much does the smaller share get?", answer: "16", explanation: "There are 2 + 3 = 5 parts, so each part is 8 and the smaller share is 2 x 8 = 16.", difficulty: 3 },
  { id: "q-math-fractions-ratios-percentages-4", subjectId: "mathematics", topicId: "math-fractions-ratios-percentages", type: "numeric", prompt: "What is 30% of 50? Give the number only.", answer: "15", explanation: "30% is 30/100 = 0.3, and 0.3 x 50 = 15. Answering 30 tempts reporting the percent itself instead of applying it to 50.", difficulty: 1 },
  { id: "q-math-fractions-ratios-percentages-5", subjectId: "mathematics", topicId: "math-fractions-ratios-percentages", type: "mcq", prompt: "In a Kingston store, a sweater costs $80. It is discounted by 25%. What is the sale price?", options: ["$60", "$20", "$64", "$100"], answer: "$60", explanation: "The discount is 25% of 80, which is $20, so the sale price is 80 - 20 = $60 (equivalently, 75% of 80). $20 tempts stopping at the discount amount; $64 tempts applying a 20% discount instead of 25%; $100 tempts increasing 80 by 25% instead of discounting it.", difficulty: 2 },
  { id: "q-math-algebra-foundations-1", subjectId: "mathematics", topicId: "math-algebra-foundations", type: "numeric", prompt: "Solve x + 7 = 12. What is x?", answer: "5", explanation: "Subtract 7 from both sides: x = 12 - 7 = 5.", difficulty: 1 },
  { id: "q-math-algebra-foundations-2", subjectId: "mathematics", topicId: "math-algebra-foundations", type: "numeric", prompt: "Solve 2x + 6 = 14. What is x?", answer: "4", explanation: "Subtract 6 to get 2x = 8, then divide by 2: x = 4.", difficulty: 2 },
  { id: "q-math-algebra-foundations-3", subjectId: "mathematics", topicId: "math-algebra-foundations", type: "mcq", prompt: "Which value makes 5x - 4 = 16 true?", options: ["4", "3", "5", "2"], answer: "4", explanation: "Add 4 to both sides: 5x = 20, so x = 20/5 = 4.", difficulty: 3 },
  { id: "q-math-algebra-foundations-4", subjectId: "mathematics", topicId: "math-algebra-foundations", type: "numeric", prompt: "Evaluate 3x + 4 when x = 5. Give the number only.", answer: "19", explanation: "Substitute 5 for x: 3 x 5 + 4 = 15 + 4 = 19. Adding 3 + 4 + 5 tempts treating substitution as adding every visible number.", difficulty: 1 },
  { id: "q-math-algebra-foundations-5", subjectId: "mathematics", topicId: "math-algebra-foundations", type: "mcq", prompt: "A student solves 2(x + 3) = 16 in steps. Step 1: 2x + 3 = 16. Step 2: 2x = 13. Step 3: x = 6.5. Which step first contains an error?", options: ["Step 1", "Step 2", "Step 3", "No step; x = 6.5 is correct"], answer: "Step 1", explanation: "Step 1 fails to distribute the 2 to the 3: 2(x + 3) expands to 2x + 6, not 2x + 3. Step 2 correctly subtracts 3 from the Step 1 equation it was given, and Step 3 correctly divides by 2, so blaming those steps tempts checking only the later arithmetic; trusting x = 6.5 tempts accepting a result that does not check in the original equation.", difficulty: 2 },
  { id: "q-math-linear-functions-graphs-1", subjectId: "mathematics", topicId: "math-linear-functions-graphs", type: "numeric", prompt: "For y = 2x + 3, what is y when x = 4?", answer: "11", explanation: "Substitute x = 4: y = 2 x 4 + 3 = 11.", difficulty: 1 },
  { id: "q-math-linear-functions-graphs-2", subjectId: "mathematics", topicId: "math-linear-functions-graphs", type: "mcq", prompt: "What is the gradient of the line y = 5x - 2?", options: ["-2", "5", "7", "1/5"], answer: "5", explanation: "In y = mx + c the gradient is m, which here is 5.", difficulty: 2 },
  { id: "q-math-linear-functions-graphs-3", subjectId: "mathematics", topicId: "math-linear-functions-graphs", type: "numeric", prompt: "What is the gradient of the line through (1, 3) and (4, 12)?", answer: "3", explanation: "Gradient = change in y / change in x = (12 - 3) / (4 - 1) = 9/3 = 3.", difficulty: 3 },
  { id: "q-math-linear-functions-graphs-4", subjectId: "mathematics", topicId: "math-linear-functions-graphs", type: "numeric", prompt: "For y = 3x - 4, what is the y-intercept? Give the number only.", answer: "-4", explanation: "In y = mx + c, c is the y-intercept, the value of y where x = 0, so here c = -4. Answering 3 tempts reporting the gradient m instead of the intercept.", difficulty: 1 },
  { id: "q-math-linear-functions-graphs-5", subjectId: "mathematics", topicId: "math-linear-functions-graphs", type: "mcq", prompt: "A line passes through (0, 10) and (3, 25). What is its equation?", options: ["y = 5x + 10", "y = 10x + 5", "y = 5x + 25", "y = (1/5)x + 10"], answer: "y = 5x + 10", explanation: "Gradient = (25 - 10) / (3 - 0) = 15/3 = 5, and the intercept at x = 0 is 10, so the equation is y = 5x + 10. y = 10x + 5 swaps gradient and intercept; y = 5x + 25 uses the y-value of the second point as the intercept; y = (1/5)x + 10 inverts the gradient.", difficulty: 2 },
  { id: "q-math-geometry-pythagoras-1", subjectId: "mathematics", topicId: "math-geometry-pythagoras", type: "mcq", prompt: "A right-angled triangle has legs 3 and 4. What is the hypotenuse?", options: ["5", "7", "25", "12"], answer: "5", explanation: "By Pythagoras: 3^2 + 4^2 = 25, and the square root of 25 is 5.", difficulty: 1 },
  { id: "q-math-geometry-pythagoras-2", subjectId: "mathematics", topicId: "math-geometry-pythagoras", type: "numeric", prompt: "A right-angled triangle has legs 6 and 8. How long is the hypotenuse?", answer: "10", explanation: "6^2 + 8^2 = 36 + 64 = 100, and sqrt(100) = 10.", difficulty: 2 },
  { id: "q-math-geometry-pythagoras-3", subjectId: "mathematics", topicId: "math-geometry-pythagoras", type: "numeric", prompt: "A right-angled triangle has hypotenuse 13 and one leg 5. How long is the other leg?", answer: "12", explanation: "Other leg^2 = 13^2 - 5^2 = 169 - 25 = 144, so the leg is 12.", difficulty: 3 },
  { id: "q-math-geometry-pythagoras-4", subjectId: "mathematics", topicId: "math-geometry-pythagoras", type: "mcq", prompt: "A right-angled triangle has legs 5 and 12. What is the square of its hypotenuse?", options: ["169", "17", "25", "60"], answer: "169", explanation: "By Pythagoras, hypotenuse^2 = 5^2 + 12^2 = 25 + 144 = 169. 17 tempts adding the legs instead of their squares; 25 tempts squaring only one leg; 60 tempts multiplying the legs.", difficulty: 1 },
  { id: "q-math-geometry-pythagoras-5", subjectId: "mathematics", topicId: "math-geometry-pythagoras", type: "numeric", prompt: "A rectangular garden in Halifax has sides 8 m and 15 m. How long, in metres, is the diagonal path from one corner to the opposite corner? Give the number only.", answer: "17", explanation: "The diagonal is the hypotenuse of a right-angled triangle with legs 8 m and 15 m: 8^2 + 15^2 = 64 + 225 = 289, and sqrt(289) = 17, so the diagonal is 17 m. Answering 23 tempts adding the side lengths instead of using Pythagoras.", difficulty: 2 },
  { id: "q-science-cells-photosynthesis-1", subjectId: "science", topicId: "science-cells-photosynthesis", type: "mcq", prompt: "In which part of a plant cell does photosynthesis happen?", options: ["Chloroplasts", "Mitochondria", "Nucleus", "Root hair cell"], answer: "Chloroplasts", explanation: "Chloroplasts contain chlorophyll, which absorbs light for photosynthesis.", difficulty: 1 },
  { id: "q-science-cells-photosynthesis-2", subjectId: "science", topicId: "science-cells-photosynthesis", type: "mcq", prompt: "Which gas do leaves absorb from the air for photosynthesis?", options: ["Oxygen", "Carbon dioxide", "Nitrogen", "Hydrogen"], answer: "Carbon dioxide", explanation: "Carbon dioxide enters through stomata and provides the carbon for glucose.", difficulty: 2 },
  { id: "q-science-cells-photosynthesis-3", subjectId: "science", topicId: "science-cells-photosynthesis", type: "mcq", prompt: "Which sugar made in photosynthesis stores energy for the plant?", options: ["Glucose", "Oxygen", "Water", "Carbon dioxide"], answer: "Glucose", explanation: "Photosynthesis converts carbon dioxide and water into glucose and oxygen.", difficulty: 3 },
  { id: "q-science-forces-energy-1", subjectId: "science", topicId: "science-forces-energy", type: "mcq", prompt: "What is the unit of energy?", options: ["Newtons", "Joules", "Watts", "Metres"], answer: "Joules", explanation: "Energy is measured in joules (J); newtons measure force.", difficulty: 1 },
  { id: "q-science-forces-energy-2", subjectId: "science", topicId: "science-forces-energy", type: "numeric", prompt: "Using F = ma, calculate the force in newtons when mass = 2 kg and acceleration = 3 m/s^2.", answer: "6", explanation: "F = 2 x 3 = 6 newtons.", difficulty: 2 },
  { id: "q-science-forces-energy-3", subjectId: "science", topicId: "science-forces-energy", type: "numeric", prompt: "A 4 kg object moves at 3 m/s. Using KE = 0.5mv^2, calculate its kinetic energy in joules.", answer: "18", explanation: "KE = 0.5 x 4 x 3^2 = 0.5 x 4 x 9 = 18 joules.", difficulty: 3 },
  { id: "q-science-atoms-reactions-1", subjectId: "science", topicId: "science-atoms-reactions", type: "mcq", prompt: "Which is the smallest unit of an element in the school model of atoms?", options: ["Atom", "Molecule", "Mixture", "Cell"], answer: "Atom", explanation: "An atom is the smallest unit of an element; molecules combine two or more atoms.", difficulty: 1 },
  { id: "q-science-atoms-reactions-2", subjectId: "science", topicId: "science-atoms-reactions", type: "mcq", prompt: "In a chemical reaction, what is always conserved?", options: ["Total mass", "The colour of the substances", "The number of molecules in every case", "The state of matter"], answer: "Total mass", explanation: "Atoms are rearranged, not created or destroyed, so total mass is conserved.", difficulty: 2 },
  { id: "q-science-atoms-reactions-3", subjectId: "science", topicId: "science-atoms-reactions", type: "mcq", prompt: "How many oxygen molecules are needed to balance CH4 + ?O2 -> CO2 + 2H2O?", options: ["1", "2", "3", "4"], answer: "2", explanation: "The products contain 4 oxygen atoms, so 2 O2 molecules (4 atoms) are needed on the left.", difficulty: 3 },
  { id: "q-science-electricity-waves-1", subjectId: "science", topicId: "science-electricity-waves", type: "mcq", prompt: "What is the unit of electrical resistance?", options: ["Volts", "Amps", "Ohms", "Watts"], answer: "Ohms", explanation: "Resistance is measured in ohms; volts measure potential difference.", difficulty: 1 },
  { id: "q-science-electricity-waves-2", subjectId: "science", topicId: "science-electricity-waves", type: "numeric", prompt: "A circuit has voltage 12 V and current 2 A. Using V = IR, what is the resistance in ohms?", answer: "6", explanation: "R = V/I = 12/2 = 6 ohms.", difficulty: 2 },
  { id: "q-science-electricity-waves-3", subjectId: "science", topicId: "science-electricity-waves", type: "numeric", prompt: "A wave has frequency 5 Hz and wavelength 3 m. What is its speed in m/s?", answer: "15", explanation: "Wave speed = frequency x wavelength = 5 x 3 = 15 m/s.", difficulty: 3 },
  { id: "q-english-grammar-sentences-1", subjectId: "english", topicId: "english-grammar-sentences", type: "mcq", prompt: "In 'The dog runs fast', which word is the verb?", options: ["dog", "runs", "fast", "The"], answer: "runs", explanation: "'Runs' is the action word, so it is the verb.", difficulty: 1 },
  { id: "q-english-grammar-sentences-2", subjectId: "english", topicId: "english-grammar-sentences", type: "mcq", prompt: "Which of these is a complete sentence?", options: ["Because the dog barked.", "The dog barked.", "Barking loudly at night.", "When the dog barked."], answer: "The dog barked.", explanation: "It has a subject and a verb and expresses a complete thought.", difficulty: 2 },
  { id: "q-english-grammar-sentences-3", subjectId: "english", topicId: "english-grammar-sentences", type: "mcq", prompt: "Which completes the sentence correctly? 'She ___ to school every day.'", options: ["go", "goes", "going", "gone"], answer: "goes", explanation: "With the singular subject 'she', the verb takes -s: she goes.", difficulty: 3 },
  { id: "q-english-reading-comprehension-1", subjectId: "english", topicId: "english-reading-comprehension", type: "mcq", prompt: "What is the main idea of a text?", options: ["The most important point the author makes", "Every single detail in order", "The longest sentence in the text", "The author's handwriting style"], answer: "The most important point the author makes", explanation: "The main idea is the central point; details support it.", difficulty: 1 },
  { id: "q-english-reading-comprehension-2", subjectId: "english", topicId: "english-reading-comprehension", type: "mcq", prompt: "A character slams the door and storms out. What can you infer about her mood?", options: ["Happy", "Angry", "Sleepy", "Hungry"], answer: "Angry", explanation: "Slamming doors and storming out are clues that she is angry, although the word is not stated.", difficulty: 2 },
  { id: "q-english-reading-comprehension-3", subjectId: "english", topicId: "english-reading-comprehension", type: "mcq", prompt: "A text says: 'Maya shared her lunch with a classmate and helped a new pupil settle in.' Which sentence is the best evidence that Maya is kind?", options: ["Maya shared her lunch.", "Maya arrived at school.", "Maya wore a blue coat.", "Maya liked sandwiches."], answer: "Maya shared her lunch.", explanation: "Sharing her lunch directly shows kindness; the other details do not prove it.", difficulty: 3 },
  { id: "q-english-vocabulary-context-1", subjectId: "english", topicId: "english-vocabulary-context", type: "mcq", prompt: "In 'Nocturnal animals hunt at night', what does 'nocturnal' mean?", options: ["Active at night", "Sleeping at night", "Found in oceans", "Always awake"], answer: "Active at night", explanation: "The clue 'hunt at night' shows nocturnal means active at night.", difficulty: 1 },
  { id: "q-english-vocabulary-context-2", subjectId: "english", topicId: "english-vocabulary-context", type: "mcq", prompt: "Which word is a synonym (same meaning) for 'huge'?", options: ["Tiny", "Enormous", "Rapid", "Silent"], answer: "Enormous", explanation: "'Enormous' means extremely large, like 'huge'.", difficulty: 2 },
  { id: "q-english-vocabulary-context-3", subjectId: "english", topicId: "english-vocabulary-context", type: "mcq", prompt: "What is the prefix in the word 'unhappy'?", options: ["un-", "happy", "-y", "unhappy"], answer: "un-", explanation: "A prefix comes at the start of a word; here 'un-' changes happy to its opposite.", difficulty: 3 },
  { id: "q-english-essay-writing-1", subjectId: "english", topicId: "english-essay-writing", type: "mcq", prompt: "What should the introduction of an essay contain?", options: ["A clear thesis answering the question", "All the evidence in full detail", "A new idea never mentioned again", "A list of every source word for word"], answer: "A clear thesis answering the question", explanation: "The introduction sets context and states your thesis so the reader knows your position.", difficulty: 1 },
  { id: "q-english-essay-writing-2", subjectId: "english", topicId: "english-essay-writing", type: "mcq", prompt: "Which sentence is a topic sentence for a paragraph about exercise?", options: ["Exercise improves both body and mood.", "Yesterday was Tuesday.", "The gym is very big indeed.", "I might go running sometime."], answer: "Exercise improves both body and mood.", explanation: "A topic sentence states the paragraph's main point, which the rest develops.", difficulty: 2 },
  { id: "q-english-essay-writing-3", subjectId: "english", topicId: "english-essay-writing", type: "mcq", prompt: "What should an essay conclusion avoid doing?", options: ["Restating the thesis", "Introducing a brand-new main point", "Summarising the main points", "Answering the question"], answer: "Introducing a brand-new main point", explanation: "The conclusion ties up the argument; new points belong in the body paragraphs.", difficulty: 3 },
  { id: "q-history-ancient-civilisations-1", subjectId: "history", topicId: "history-ancient-civilisations", type: "mcq", prompt: "Which river helped ancient Egyptian civilisation grow?", options: ["The Nile", "The Thames", "The Amazon", "The Danube"], answer: "The Nile", explanation: "The Nile's floods supported farming, which allowed Egyptian civilisation to flourish.", difficulty: 1 },
  { id: "q-history-ancient-civilisations-2", subjectId: "history", topicId: "history-ancient-civilisations", type: "mcq", prompt: "How do carvings on Egyptian temples help historians?", options: ["They record events, beliefs and daily life", "They prove Egyptians had modern machines", "They show exactly what the weather was", "They tell us the names of every pharaoh's pet"], answer: "They record events, beliefs and daily life", explanation: "Inscriptions and images are primary sources about beliefs and everyday life.", difficulty: 2 },
  { id: "q-history-ancient-civilisations-3", subjectId: "history", topicId: "history-ancient-civilisations", type: "mcq", prompt: "Mesopotamian scribes wrote using a wedge-shaped script called what?", options: ["Hieroglyphs", "Cuneiform", "Runes", "Latin"], answer: "Cuneiform", explanation: "Cuneiform was pressed into clay tablets in Mesopotamia; hieroglyphs were Egyptian.", difficulty: 3 },
  { id: "q-history-revolutions-causes-1", subjectId: "history", topicId: "history-revolutions-causes", type: "mcq", prompt: "Which was a major cause of the French Revolution?", options: ["Unfair taxes and high food prices", "A surplus of food and low taxes", "The king giving everyone free land", "France winning every war"], answer: "Unfair taxes and high food prices", explanation: "Heavy taxes on ordinary people and rising bread prices created widespread grievances.", difficulty: 1 },
  { id: "q-history-revolutions-causes-2", subjectId: "history", topicId: "history-revolutions-causes", type: "mcq", prompt: "Why is the storming of the Bastille in 1789 remembered as a trigger of the French Revolution?", options: ["It symbolised revolt against the king's authority", "It ended the Revolution immediately", "It was a peaceful election", "It destroyed all French taxes forever"], answer: "It symbolised revolt against the king's authority", explanation: "Crowds seized the Bastille fortress, showing that royal power could be challenged.", difficulty: 2 },
  { id: "q-history-revolutions-causes-3", subjectId: "history", topicId: "history-revolutions-causes", type: "mcq", prompt: "How did Enlightenment ideas help cause revolutions?", options: ["They spread ideas of liberty and equality", "They taught people to obey kings in all things", "They banned all printing presses", "They removed every right from citizens"], answer: "They spread ideas of liberty and equality", explanation: "Thinkers argued governments should respect rights, encouraging people to challenge unfair rule.", difficulty: 3 },
  { id: "q-history-world-wars-1", subjectId: "history", topicId: "history-world-wars", type: "mcq", prompt: "In which year did World War II end?", options: ["1943", "1945", "1918", "1950"], answer: "1945", explanation: "World War II ended in 1945 with the defeat of the Axis powers.", difficulty: 1 },
  { id: "q-history-world-wars-2", subjectId: "history", topicId: "history-world-wars", type: "mcq", prompt: "What event triggered World War I in 1914?", options: ["The assassination of Archduke Franz Ferdinand", "The invasion of Poland", "The sinking of the Titanic", "The signing of the Treaty of Versailles"], answer: "The assassination of Archduke Franz Ferdinand", explanation: "The assassination activated the alliance system and escalated into a world war.", difficulty: 2 },
  { id: "q-history-world-wars-3", subjectId: "history", topicId: "history-world-wars", type: "mcq", prompt: "Which was a term of the Treaty of Versailles (1919)?", options: ["Germany accepted blame for the war and paid reparations", "Germany annexed France", "All armies in Europe were disbanded forever", "The British Empire was handed to Germany"], answer: "Germany accepted blame for the war and paid reparations", explanation: "Versailles made Germany accept war guilt and pay reparations, limiting its territory and army.", difficulty: 3 },
  { id: "q-history-colonialism-independence-1", subjectId: "history", topicId: "history-colonialism-independence", type: "mcq", prompt: "What does colonialism mean?", options: ["One country ruling another territory and its people", "Countries trading freely as equals", "People moving house within their own country", "A country defending itself from invasion"], answer: "One country ruling another territory and its people", explanation: "In colonialism a foreign power controls the territory, government and resources.", difficulty: 1 },
  { id: "q-history-colonialism-independence-2", subjectId: "history", topicId: "history-colonialism-independence", type: "mcq", prompt: "In which year did India gain independence from Britain?", options: ["1914", "1939", "1947", "1962"], answer: "1947", explanation: "India became independent in 1947 after the Gandhi-led nonviolent movement and postwar pressure.", difficulty: 2 },
  { id: "q-history-colonialism-independence-3", subjectId: "history", topicId: "history-colonialism-independence", type: "mcq", prompt: "What was one motive for European colonialism?", options: ["To gain resources, land and new markets", "To give away all trade monopolies", "To abolish all armies overseas", "To prevent any contact with other peoples"], answer: "To gain resources, land and new markets", explanation: "Colonial powers sought raw materials, markets and strategic territory.", difficulty: 3 },
  { id: "q-geography-climate-biomes-1", subjectId: "geography", topicId: "geography-climate-biomes", type: "mcq", prompt: "Which biome is hot and dry with very little rain?", options: ["Rainforest", "Desert", "Tundra", "Grassland"], answer: "Desert", explanation: "Deserts receive very little rainfall, so plants must conserve water.", difficulty: 1 },
  { id: "q-geography-climate-biomes-2", subjectId: "geography", topicId: "geography-climate-biomes", type: "mcq", prompt: "What climate does a tropical rainforest have?", options: ["Cold and dry all year", "Hot and wet all year", "Four very different seasons", "Dry with freezing winters"], answer: "Hot and wet all year", explanation: "Rainforests near the equator stay hot and receive heavy rainfall year-round.", difficulty: 2 },
  { id: "q-geography-climate-biomes-3", subjectId: "geography", topicId: "geography-climate-biomes", type: "mcq", prompt: "Which description fits the tundra biome?", options: ["Very hot with dense rainforest trees", "Very cold, dry, with low-growing plants", "Warm with year-round heavy rain", "Hot desert with sand dunes only"], answer: "Very cold, dry, with low-growing plants", explanation: "Tundra is cold with short growing seasons, limiting plants to low ground cover.", difficulty: 3 },
  { id: "q-geography-maps-scale-1", subjectId: "geography", topicId: "geography-maps-scale", type: "numeric", prompt: "On a map with scale 1:10000, a line measures 3 cm. What is the real distance in metres?", answer: "300", explanation: "3 cm x 10000 = 30000 cm on the ground, which is 300 metres.", difficulty: 1 },
  { id: "q-geography-maps-scale-2", subjectId: "geography", topicId: "geography-maps-scale", type: "mcq", prompt: "In a four-figure grid reference, in what order do you give the numbers?", options: ["Northings first, then eastings", "Eastings first, then northings", "Altitude first, then depth", "Only the larger number"], answer: "Eastings first, then northings", explanation: "'Along the corridor, then up the stairs': eastings (across) come before northings (up).", difficulty: 2 },
  { id: "q-geography-maps-scale-3", subjectId: "geography", topicId: "geography-maps-scale", type: "numeric", prompt: "On a map with scale 1:50000, a road measures 6 cm. What is the real distance in kilometres?", answer: "3", explanation: "6 x 50000 = 300000 cm = 3 km.", difficulty: 3 },
  { id: "q-geography-population-urbanisation-1", subjectId: "geography", topicId: "geography-population-urbanisation", type: "numeric", prompt: "500000 people live in an area of 100 km^2. What is the population density in people per km^2?", answer: "5000", explanation: "Density = population / area = 500000 / 100 = 5000 people per km^2.", difficulty: 1 },
  { id: "q-geography-population-urbanisation-2", subjectId: "geography", topicId: "geography-population-urbanisation", type: "mcq", prompt: "What population makes a city a megacity?", options: ["Over 1 million people", "Over 10 million people", "Over 100000 people", "Exactly 500000 people"], answer: "Over 10 million people", explanation: "A megacity is a metropolitan area with more than 10 million inhabitants.", difficulty: 2 },
  { id: "q-geography-population-urbanisation-3", subjectId: "geography", topicId: "geography-population-urbanisation", type: "mcq", prompt: "Which is a push factor causing rural-to-urban migration?", options: ["New factories offering city jobs", "A shortage of work and services in the countryside", "Better schools appearing in every village", "Fertile land becoming more productive"], answer: "A shortage of work and services in the countryside", explanation: "Push factors drive people away from rural areas, such as lack of jobs and services.", difficulty: 3 },
  { id: "q-geography-resources-sustainability-1", subjectId: "geography", topicId: "geography-resources-sustainability", type: "mcq", prompt: "Which is a renewable resource?", options: ["Coal", "Oil", "Solar energy", "Natural gas"], answer: "Solar energy", explanation: "Solar energy is replenished naturally and will not run out on human timescales.", difficulty: 1 },
  { id: "q-geography-resources-sustainability-2", subjectId: "geography", topicId: "geography-resources-sustainability", type: "mcq", prompt: "Which is a non-renewable resource?", options: ["Wind", "Timber managed sustainably", "Coal", "Tidal energy"], answer: "Coal", explanation: "Coal forms over millions of years and is used much faster than it reforms.", difficulty: 2 },
  { id: "q-geography-resources-sustainability-3", subjectId: "geography", topicId: "geography-resources-sustainability", type: "mcq", prompt: "What does sustainability mean?", options: ["Using resources as fast as possible", "Meeting present needs without compromising future generations", "Never using any natural resource", "Only governments may use resources"], answer: "Meeting present needs without compromising future generations", explanation: "Sustainable use preserves resources and environments for people in the future.", difficulty: 3 },
  { id: "q-cs-computational-thinking-1", subjectId: "computer-science", topicId: "cs-computational-thinking", type: "mcq", prompt: "Breaking a problem into smaller parts is called what?", options: ["Abstraction", "Decomposition", "Debugging", "Generalisation"], answer: "Decomposition", explanation: "Decomposition splits a problem into smaller sub-problems that are easier to solve.", difficulty: 1 },
  { id: "q-cs-computational-thinking-2", subjectId: "computer-science", topicId: "cs-computational-thinking", type: "mcq", prompt: "What does abstraction do in computational thinking?", options: ["Hides irrelevant detail to focus on essentials", "Adds more detail to every problem", "Removes the problem entirely", "Makes programs run without data"], answer: "Hides irrelevant detail to focus on essentials", explanation: "Abstraction keeps only the important information and ignores the rest.", difficulty: 2 },
  { id: "q-cs-computational-thinking-3", subjectId: "computer-science", topicId: "cs-computational-thinking", type: "mcq", prompt: "What is an algorithm?", options: ["A random guess at an answer", "A precise sequence of steps to solve a problem", "A type of computer hardware", "The colour of a program"], answer: "A precise sequence of steps to solve a problem", explanation: "An algorithm is an ordered, unambiguous set of instructions.", difficulty: 3 },
  { id: "q-cs-python-fundamentals-1", subjectId: "computer-science", topicId: "cs-python-fundamentals", type: "mcq", prompt: "Which Python function displays output on screen?", options: ["print()", "input()", "range()", "len()"], answer: "print()", explanation: "print() shows output; input() reads from the user instead.", difficulty: 1 },
  { id: "q-cs-python-fundamentals-2", subjectId: "computer-science", topicId: "cs-python-fundamentals", type: "numeric", prompt: "In Python, what is 7 % 3?", answer: "1", explanation: "% gives the remainder after division: 7 leaves a remainder of 1 when divided by 3.", difficulty: 2 },
  { id: "q-cs-python-fundamentals-3", subjectId: "computer-science", topicId: "cs-python-fundamentals", type: "mcq", prompt: "Which loop is best for repeating something exactly 5 times in Python?", options: ["A for loop over range(5)", "An infinite while loop", "A single if statement", "Printing without any loop"], answer: "A for loop over range(5)", explanation: "A for loop over range(5) runs the body exactly five times.", difficulty: 3 },
  { id: "q-cs-internet-security-1", subjectId: "computer-science", topicId: "cs-internet-security", type: "mcq", prompt: "Which is a strong password practice?", options: ["Using your birthday everywhere", "Reusing one password on all sites", "Using a long, unique passphrase with multi-factor authentication", "Writing passwords on a public poster"], answer: "Using a long, unique passphrase with multi-factor authentication", explanation: "Long unique passwords plus MFA make accounts much harder to break into.", difficulty: 1 },
  { id: "q-cs-internet-security-2", subjectId: "computer-science", topicId: "cs-internet-security", type: "mcq", prompt: "What does HTTPS add compared with HTTP?", options: ["Encryption of the data exchanged", "Larger images on pages", "Automatic translation", "Faster typing"], answer: "Encryption of the data exchanged", explanation: "The S in HTTPS means the connection is encrypted, protecting data in transit.", difficulty: 2 },
  { id: "q-cs-internet-security-3", subjectId: "computer-science", topicId: "cs-internet-security", type: "mcq", prompt: "Which message is most likely to be phishing?", options: ["'Your account will be deleted in 1 hour - click here now and enter your password'", "'The library book you reserved is ready'", "'Your class timetable has changed'", "'Reminder: homework is due on Friday'"], answer: "'Your account will be deleted in 1 hour - click here now and enter your password'", explanation: "Phishing uses urgency, threats and links asking for passwords to steal accounts.", difficulty: 3 },
  { id: "q-cs-how-ai-works-1", subjectId: "computer-science", topicId: "cs-how-ai-works", type: "mcq", prompt: "Machine-learning AI systems learn patterns mainly from what?", options: ["Data (training examples)", "Random guesses", "Instructions typed by users each time", "The colour of the screen"], answer: "Data (training examples)", explanation: "Models are trained on many examples to find patterns and improve predictions.", difficulty: 1 },
  { id: "q-cs-how-ai-works-2", subjectId: "computer-science", topicId: "cs-how-ai-works", type: "mcq", prompt: "During training, what does a neural network mainly adjust?", options: ["Its numerical weights", "Its power cable", "The images it was trained on", "The user's screen brightness"], answer: "Its numerical weights", explanation: "Training adjusts weights so the network's predictions match the correct answers better.", difficulty: 2 },
  { id: "q-cs-how-ai-works-3", subjectId: "computer-science", topicId: "cs-how-ai-works", type: "mcq", prompt: "Why should you check important AI output yourself?", options: ["AI can make confident errors and does not truly understand", "AI output is always too short", "AI can only be read by computers", "AI never produces any text"], answer: "AI can make confident errors and does not truly understand", explanation: "AI predicts plausible answers but can be wrong, biased or invent facts.", difficulty: 3 },
];

/** Two seed flashcards per topic: a prompt on the front, a concise answer on the back. */
const LEGACY_SEED_CARDS: SeedCardInput[] = [
  { subjectId: "mathematics", topicId: "math-fractions-ratios-percentages", front: "How do you turn a fraction into a percentage?", back: "Divide the numerator by the denominator, then multiply by 100. Example: 1/4 = 0.25 = 25%.", hint: "Percent means 'out of 100'." },
  { subjectId: "mathematics", topicId: "math-fractions-ratios-percentages", front: "How do you share 60 in the ratio 2:3?", back: "Total parts = 5, so one part = 12. The shares are 24 and 36.", hint: "Divide by the total number of parts first." },
  { subjectId: "mathematics", topicId: "math-algebra-foundations", front: "Solve 3x + 5 = 20.", back: "x = 5. Subtract 5 (3x = 15), then divide by 3.", hint: "Undo the +5 first, then the x3." },
  { subjectId: "mathematics", topicId: "math-algebra-foundations", front: "What does it mean to collect like terms?", back: "Combine terms with the same variable: 3x + 2x = 5x. Unlike terms cannot be combined.", hint: "Only add up terms that match exactly." },
  { subjectId: "mathematics", topicId: "math-linear-functions-graphs", front: "In y = mx + c, what do m and c mean?", back: "m is the gradient (steepness); c is the y-intercept, where the line crosses the y-axis.", hint: "m for 'make it steep'." },
  { subjectId: "mathematics", topicId: "math-linear-functions-graphs", front: "Find y when y = 4x - 1 and x = 3.", back: "y = 11. Substitute: 4 x 3 - 1 = 11.", hint: "Put 3 wherever you see x." },
  { subjectId: "mathematics", topicId: "math-geometry-pythagoras", front: "State Pythagoras' theorem.", back: "In a right-angled triangle, a^2 + b^2 = c^2, where c is the hypotenuse.", hint: "Square, add, and the hypotenuse is c." },
  { subjectId: "mathematics", topicId: "math-geometry-pythagoras", front: "A right-angled triangle has legs 5 and 12. Find the hypotenuse.", back: "13. sqrt(25 + 144) = sqrt(169) = 13.", hint: "5-12-13 is a classic triple." },
  { subjectId: "science", topicId: "science-cells-photosynthesis", front: "Write the word equation for photosynthesis.", back: "Carbon dioxide + water -> glucose + oxygen (using light energy).", hint: "Inputs on the left, products on the right." },
  { subjectId: "science", topicId: "science-cells-photosynthesis", front: "Where in the cell does photosynthesis happen, and why there?", back: "In chloroplasts, because they contain chlorophyll, which absorbs sunlight.", hint: "Think of the leaf's solar panels." },
  { subjectId: "science", topicId: "science-forces-energy", front: "State the formula linking force, mass and acceleration.", back: "F = ma (force in newtons = mass in kg x acceleration in m/s^2).", hint: "More mass or acceleration means more force." },
  { subjectId: "science", topicId: "science-forces-energy", front: "What happens to energy in a closed system?", back: "It is conserved: it transfers between forms but is never created or destroyed.", hint: "Like a fixed amount of money changing pockets." },
  { subjectId: "science", topicId: "science-atoms-reactions", front: "What does conservation of mass mean in a reaction?", back: "Total mass of reactants equals total mass of products, because atoms are rearranged, not created or destroyed.", hint: "No atoms appear or vanish." },
  { subjectId: "science", topicId: "science-atoms-reactions", front: "Balance: CH4 + __ O2 -> CO2 + 2H2O", back: "2. CH4 + 2O2 -> CO2 + 2H2O gives 4 oxygen atoms on each side.", hint: "Count oxygen atoms last." },
  { subjectId: "science", topicId: "science-electricity-waves", front: "State Ohm's law.", back: "V = IR: voltage = current x resistance.", hint: "V comes first in the triangle." },
  { subjectId: "science", topicId: "science-electricity-waves", front: "How do you calculate wave speed?", back: "Wave speed = frequency x wavelength (v = f x lambda).", hint: "Hertz times metres gives metres per second." },
  { subjectId: "english", topicId: "english-grammar-sentences", front: "What two things must a sentence contain?", back: "A subject and a verb, expressing a complete thought.", hint: "Who does what?" },
  { subjectId: "english", topicId: "english-grammar-sentences", front: "Correct this error: 'She go to school every day.'", back: "'She goes to school every day.' A singular subject takes a verb ending in -s.", hint: "He/she/it adds -s to the verb." },
  { subjectId: "english", topicId: "english-reading-comprehension", front: "What is an inference?", back: "A conclusion you draw from clues and evidence in the text, not words stated directly.", hint: "Reading between the lines." },
  { subjectId: "english", topicId: "english-reading-comprehension", front: "What should you do when answering a comprehension question?", back: "Answer in your own words and quote evidence from the text to support your point.", hint: "Claim plus quotation." },
  { subjectId: "english", topicId: "english-vocabulary-context", front: "How can you work out an unfamiliar word's meaning?", back: "Read the whole sentence and look for definition, example or contrast clues; check roots, prefixes and suffixes.", hint: "The sentence around it is the clue." },
  { subjectId: "english", topicId: "english-vocabulary-context", front: "What is the difference between a prefix and a suffix?", back: "A prefix goes before the root (un-happy); a suffix goes after it (happi-ly).", hint: "Pre = before, suf = after (fix on)." },
  { subjectId: "english", topicId: "english-essay-writing", front: "What should an essay introduction do?", back: "Give context and state a clear thesis that answers the essay question.", hint: "Tell the reader where you are going." },
  { subjectId: "english", topicId: "english-essay-writing", front: "What pattern makes a strong paragraph?", back: "Point, evidence, explanation, link (PEEL): state a point, quote evidence, explain it, link back to the thesis.", hint: "PEEL each body paragraph." },
  { subjectId: "history", topicId: "history-ancient-civilisations", front: "Why did the Nile help Egyptian civilisation flourish?", back: "Its annual floods made farming reliable, supporting cities, trade and monument building.", hint: "Farms first, then cities." },
  { subjectId: "history", topicId: "history-ancient-civilisations", front: "Name two sources historians use for ancient civilisations.", back: "Artefacts (pots, tools, buildings) and written records (inscriptions, tablets, papyri).", hint: "Things people made and things they wrote." },
  { subjectId: "history", topicId: "history-revolutions-causes", front: "Name three causes of the French Revolution.", back: "Government debt and unfair taxes, high food prices, and Enlightenment ideas of liberty and equality.", hint: "Money, bread, ideas." },
  { subjectId: "history", topicId: "history-revolutions-causes", front: "What is meant by a 'trigger' in a revolution?", back: "The event that sparks action from accumulated grievances, such as the storming of the Bastille.", hint: "Grievances build; the trigger ignites." },
  { subjectId: "history", topicId: "history-world-wars", front: "Name two causes of World War I.", back: "The alliance system and imperial rivalry/nationalism (plus militarism); the assassination triggered war in 1914.", hint: "Teams, empires, pride." },
  { subjectId: "history", topicId: "history-world-wars", front: "When did World War II run, and how did it start in Europe?", back: "1939-1945. It began when Nazi Germany invaded Poland, prompting Britain and France to declare war.", hint: "1939 Poland." },
  { subjectId: "history", topicId: "history-colonialism-independence", front: "What motives drove colonialism?", back: "Gaining resources, land, markets and strategic bases, ruled for the coloniser's benefit.", hint: "Take resources, sell goods." },
  { subjectId: "history", topicId: "history-colonialism-independence", front: "When and how did India gain independence?", back: "In 1947, after Gandhi-led nonviolent resistance and growing pressure on Britain after WW2.", hint: "1947, nonviolent movement." },
  { subjectId: "geography", topicId: "geography-climate-biomes", front: "What is the difference between weather and climate?", back: "Weather is day-to-day conditions; climate is the long-term pattern of weather in a place.", hint: "Climate is the usual pattern." },
  { subjectId: "geography", topicId: "geography-climate-biomes", front: "Describe the rainforest biome's climate.", back: "Hot and wet all year near the equator, with heavy rainfall supporting dense evergreen trees.", hint: "Equator = hot and wet." },
  { subjectId: "geography", topicId: "geography-maps-scale", front: "What does a scale of 1:25000 mean?", back: "1 cm on the map represents 25000 cm (250 m) on the ground.", hint: "Multiply map cm by 25000." },
  { subjectId: "geography", topicId: "geography-maps-scale", front: "In a grid reference, what order do eastings and northings come?", back: "Eastings first, then northings: 'along the corridor, up the stairs'.", hint: "Across before up." },
  { subjectId: "geography", topicId: "geography-population-urbanisation", front: "How do you calculate population density?", back: "Density = population divided by area (people per km^2).", hint: "People spread over area." },
  { subjectId: "geography", topicId: "geography-population-urbanisation", front: "Name two problems of rapid urbanisation and two benefits.", back: "Problems: slums/overcrowding, congestion and pollution. Benefits: jobs, services and economic growth.", hint: "Strain versus opportunity." },
  { subjectId: "geography", topicId: "geography-resources-sustainability", front: "Give an example of a renewable and a non-renewable resource.", back: "Renewable: solar energy or sustainably managed timber. Non-renewable: coal or oil.", hint: "Replenishes versus runs out." },
  { subjectId: "geography", topicId: "geography-resources-sustainability", front: "Define sustainability.", back: "Meeting present needs without compromising the ability of future generations to meet theirs.", hint: "Now without harming later." },
  { subjectId: "computer-science", topicId: "cs-computational-thinking", front: "What is decomposition?", back: "Breaking a problem into smaller sub-problems that are easier to solve individually.", hint: "Divide and conquer." },
  { subjectId: "computer-science", topicId: "cs-computational-thinking", front: "What is abstraction in computing?", back: "Hiding irrelevant detail so only the essential features of a problem remain.", hint: "Ignore the colour, keep the shape." },
  { subjectId: "computer-science", topicId: "cs-python-fundamentals", front: "What does print(5 + 3) output in Python?", back: "8. Python evaluates the expression and prints the result.", hint: "Python does the maths for you." },
  { subjectId: "computer-science", topicId: "cs-python-fundamentals", front: "Write a for loop that prints the numbers 0 to 4 in Python.", back: "for i in range(5): print(i) - range(5) gives 0, 1, 2, 3, 4.", hint: "range stops before the end number." },
  { subjectId: "computer-science", topicId: "cs-internet-security", front: "What does DNS do?", back: "Domain Name System: translates website names (like example.com) into IP addresses.", hint: "The internet's phone book." },
  { subjectId: "computer-science", topicId: "cs-internet-security", front: "Name two signs a message is phishing.", back: "Urgency or threats, a suspicious sender/link, requests for passwords or payment, and poor spelling.", hint: "Scare tactics plus dodgy links." },
  { subjectId: "computer-science", topicId: "cs-how-ai-works", front: "How does a neural network learn?", back: "It adjusts its numerical weights during training so its predictions match the training examples better.", hint: "Tiny dials tuned by examples." },
  { subjectId: "computer-science", topicId: "cs-how-ai-works", front: "Why can AI output be wrong even when it sounds confident?", back: "AI predicts plausible patterns from training data; it does not truly understand or verify facts, so errors and bias can appear.", hint: "Confident is not the same as correct." },
];

/* ------------------------------------------------------------------ */
/* Ontario syllabus assembly: legacy starter topics + Grades 7-12     */
/* ------------------------------------------------------------------ */

type GradeMeta = { grade: number; course: string; unit: string; outcomes: string[]; prereq?: string[] };

/** Ontario mapping for the original starter topics (paraphrased expectations). */
const LEGACY_GRADE_META: Record<string, GradeMeta> = {
  "math-fractions-ratios-percentages": { grade: 7, course: "Grade 7 Mathematics (Ontario)", unit: "Number Sense", outcomes: ["Compare and order fractions, decimals, percents and ratios", "Convert between fractions, decimals, percents and ratios", "Solve percent-of and ratio-sharing problems"] },
  "math-algebra-foundations": { grade: 8, course: "Grade 8 Mathematics (Ontario)", unit: "Algebra", prereq: ["g7-math-algebra-patterns"], outcomes: ["Model situations with variables and expressions", "Solve one-step and two-step linear equations", "Substitute values and verify solutions"] },
  "math-linear-functions-graphs": { grade: 8, course: "Grade 8 Mathematics (Ontario)", unit: "Algebra", prereq: ["math-algebra-foundations"], outcomes: ["Identify gradient and intercept in y = mx + c", "Graph linear relations from equations and tables", "Use two points to determine a line"] },
  "math-geometry-pythagoras": { grade: 8, course: "Grade 8 Mathematics (Ontario)", unit: "Geometry & Measurement", prereq: ["g7-math-geometry-measurement"], outcomes: ["Apply Pythagoras' theorem to right-angled triangles", "Distinguish legs from the hypotenuse", "Solve problems involving missing sides"] },
  "science-cells-photosynthesis": { grade: 9, course: "SNC1W - Grade 9 Science (De-streamed)", unit: "Biology", outcomes: ["Describe organelles and their functions", "Explain photosynthesis as energy conversion", "Relate cell structure to function"] },
  "science-forces-energy": { grade: 9, course: "SNC1W - Grade 9 Science (De-streamed)", unit: "Physics", outcomes: ["Describe forces and their effects on motion", "Use F = ma to calculate force", "Track kinetic and potential energy transfers"] },
  "science-atoms-reactions": { grade: 9, course: "SNC1W - Grade 9 Science (De-streamed)", unit: "Chemistry", outcomes: ["Describe atomic structure (protons, neutrons, electrons)", "Balance chemical equations", "Explain conservation of mass in reactions"] },
  "science-electricity-waves": { grade: 9, course: "SNC1W - Grade 9 Science (De-streamed)", unit: "Physics", prereq: ["science-forces-energy"], outcomes: ["Apply Ohm's law V = IR", "Calculate wave speed from frequency and wavelength", "Compare required and free media for waves"] },
  "english-grammar-sentences": { grade: 7, course: "Grade 7 Language - English", unit: "Language Knowledge", outcomes: ["Identify subjects and verbs in sentences", "Write complete sentences with correct punctuation", "Maintain subject-verb agreement"] },
  "english-reading-comprehension": { grade: 7, course: "Grade 7 Language - English", unit: "Reading", prereq: ["g7-eng-reading-strategies"], outcomes: ["Identify main ideas and supporting details", "Make inferences supported by text evidence", "Summarize texts in their own words"] },
  "english-vocabulary-context": { grade: 7, course: "Grade 7 Language - English", unit: "Language Knowledge", prereq: ["english-grammar-sentences"], outcomes: ["Use context clues to determine word meanings", "Analyze prefixes, suffixes and roots", "Apply new vocabulary in writing"] },
  "english-essay-writing": { grade: 9, course: "ENG1W - Grade 9 English (De-streamed)", unit: "Writing", prereq: ["english-reading-comprehension"], outcomes: ["State a clear thesis in an introduction", "Organize paragraphs with topic sentences and evidence", "Conclude without introducing new points"] },
  "history-ancient-civilisations": { grade: 11, course: "CHY3U - World History to the Sixteenth Century Grade 11", unit: "World History to 1500", outcomes: ["Explain how geography shaped early civilizations", "Use artifacts and written records as historical sources", "Compare beliefs, trade and government in ancient societies"] },
  "history-revolutions-causes": { grade: 12, course: "CHY4U - World History: The West & the World Grade 12", unit: "Modern World History", prereq: ["g11-hist-exploration"], outcomes: ["Identify political, economic and social causes of revolutions", "Distinguish long-term causes from triggers", "Assess consequences of revolutionary change"] },
  "history-world-wars": { grade: 10, course: "CHC2D - Canadian History Since 1914 Grade 10", unit: "Canada Since 1914", prereq: ["g10-hist-interwar"], outcomes: ["Explain causes of the two World Wars", "Describe trench warfare and its impact", "Assess war consequences including the UN and the Cold War"] },
  "history-colonialism-independence": { grade: 12, course: "CHY4U - World History: The West & the World Grade 12", unit: "Modern World History", prereq: ["g11-hist-exploration"], outcomes: ["Explain motives and effects of colonial rule", "Describe resistance and independence movements", "Evaluate legacies of colonialism today"] },
  "geography-maps-scale": { grade: 7, course: "Grade 7 Geography (Ontario Social Studies)", unit: "Geographic Skills", outcomes: ["Use scale bars and representative fractions", "Read legends, symbols and grid references", "Interpret contour lines as elevation"] },
  "geography-climate-biomes": { grade: 9, course: "CGC1W - Issues in Canadian Geography (De-streamed)", unit: "Physical Geography", outcomes: ["Distinguish weather from climate", "Describe major biomes and their climates", "Explain human-environment interactions in biomes"] },
  "geography-population-urbanisation": { grade: 9, course: "CGC1W - Issues in Canadian Geography (De-streamed)", unit: "Human Geography", prereq: ["geography-climate-biomes"], outcomes: ["Calculate population density", "Explain drivers of urbanization and migration", "Evaluate benefits and challenges of megacity growth"] },
  "geography-resources-sustainability": { grade: 9, course: "CGC1W - Issues in Canadian Geography (De-streamed)", unit: "Sustainability", prereq: ["geography-climate-biomes"], outcomes: ["Classify renewable and non-renewable resources", "Define and apply sustainability", "Weigh trade-offs in resource development"] },
  "cs-computational-thinking": { grade: 7, course: "Grade 7 Coding & STEM", unit: "Coding Foundations", outcomes: ["Decompose problems into sub-problems", "Abstract away irrelevant detail", "Design step-by-step algorithms"] },
  "cs-python-fundamentals": { grade: 9, course: "Grade 9 Computer Studies - Coding Foundations", unit: "Programming Foundations", prereq: ["cs-computational-thinking"], outcomes: ["Use variables, input and output in Python", "Apply conditionals and loops (for and while)", "Organize reusable code with functions"] },
  "cs-internet-security": { grade: 8, course: "Grade 8 Coding & STEM", unit: "Digital Citizenship", prereq: ["cs-computational-thinking"], outcomes: ["Explain DNS, IP addresses and HTTPS", "Recognize phishing and protect accounts with MFA", "Apply safe online practices"] },
  "cs-how-ai-works": { grade: 11, course: "ICS3U - Computer Science Grade 11 (University Preparation)", unit: "Emerging Technologies", prereq: ["cs-internet-security"], outcomes: ["Describe how models learn patterns from training data", "Explain neural network training in simple terms", "Evaluate AI errors, bias and limits"] },
};

/** Every Ontario syllabus entry (Grades 7-9 junior, Grades 10-12 senior). */
export const SYLLABUS_ENTRIES: SyllabusEntry[] = [...JUNIOR_ENTRIES, ...SENIOR_ENTRIES, ...PATHWAY_ENTRIES, ...MATH_JUNIOR_ENTRIES, ...MATH_SENIOR_ENTRIES];

/** The full topic library: starter topics mapped to Ontario grades, plus the syllabus. */
export const TOPICS: Topic[] = [
  ...LEGACY_TOPICS.map((t) => ({ ...t, ...(LEGACY_GRADE_META[t.id] ?? {}) })),
  ...SYLLABUS_ENTRIES.map((e) => e.topic),
];

export const QUESTIONS: Question[] = [
  ...LEGACY_QUESTIONS,
  ...SYLLABUS_ENTRIES.flatMap((e) => e.questions),
];

export const SEED_CARDS: SeedCardInput[] = [
  ...LEGACY_SEED_CARDS,
  ...SYLLABUS_ENTRIES.flatMap((e) => e.cards),
];

// Subject topic lists always reflect the full library.
for (const s of SUBJECTS) {
  s.topics = TOPICS.filter((t) => t.subjectId === s.id).map((t) => t.id);
}

export const ONTARIO_GRADES: number[] = [7, 8, 9, 10, 11, 12];

/** Grade of a topic, defaulting unmapped topics to Grade 9. */
export function topicGrade(t: Topic): number {
  return typeof t.grade === "number" && t.grade >= 7 && t.grade <= 12 ? t.grade : 9;
}

export function topicsForGrade(grade: number, subjectIds?: string[]): Topic[] {
  return TOPICS.filter(
    (t) => topicGrade(t) === grade && (!subjectIds || subjectIds.length === 0 || subjectIds.includes(t.subjectId)),
  );
}

/** Ontario course title for a grade + subject, from the mapped topics. */
export function courseTitle(grade: number, subjectId: string): string {
  const t = topicsForGrade(grade, [subjectId])[0];
  return t?.course ?? `Grade ${grade} ${SUBJECTS.find((s) => s.id === subjectId)?.name ?? ""}`.trim();
}

/**
 * Order topics for study: prerequisite depth first, subjects interleaved
 * within each depth level (one topic per subject per round), stable
 * otherwise. Prereqs outside the given list are ignored for ordering.
 */
export function orderSyllabusTopics(list: Topic[]): Topic[] {
  const ids = new Set(list.map((t) => t.id));
  const byId = new Map(list.map((t) => [t.id, t]));
  const depth = new Map<string, number>();
  const depthOf = (t: Topic, seen: Set<string>): number => {
    const cached = depth.get(t.id);
    if (cached !== undefined) return cached;
    if (seen.has(t.id)) return 0;
    seen.add(t.id);
    const pres = (t.prereq ?? []).filter((p) => ids.has(p) && p !== t.id);
    const d = pres.length ? 1 + Math.max(...pres.map((p) => depthOf(byId.get(p)!, seen))) : 0;
    depth.set(t.id, d);
    return d;
  };
  for (const t of list) depthOf(t, new Set());

  const levels = new Map<number, Topic[]>();
  for (const t of list) {
    const d = depth.get(t.id) ?? 0;
    const arr = levels.get(d) ?? [];
    arr.push(t);
    levels.set(d, arr);
  }
  const out: Topic[] = [];
  for (const d of [...levels.keys()].sort((a, b) => a - b)) {
    const levelTopics = levels.get(d)!;
    const buckets = new Map<string, Topic[]>();
    for (const t of levelTopics) {
      const arr = buckets.get(t.subjectId) ?? [];
      arr.push(t);
      buckets.set(t.subjectId, arr);
    }
    const subjectOrder = SUBJECTS.map((s) => s.id).filter((id) => buckets.has(id));
    let remaining = levelTopics.length;
    while (remaining > 0) {
      for (const sid of subjectOrder) {
        const next = buckets.get(sid)?.shift();
        if (next) { out.push(next); remaining -= 1; }
      }
    }
  }
  return out;
}

/** All topics for an Ontario grade in study order (optionally subject-filtered). */
export function syllabusTopicsForGrade(grade: number, subjectIds?: string[]): Topic[] {
  return orderSyllabusTopics(topicsForGrade(grade, subjectIds));
}

const topicIndex = new Map<string, Topic>(TOPICS.map((t) => [t.id, t]));

export function topicById(id: string): Topic | undefined {
  return topicIndex.get(id);
}

export function questionsForTopic(topicId: string): Question[] {
  return QUESTIONS.filter((q) => q.topicId === topicId);
}

const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "what", "who", "when", "where", "why", "how",
  "do", "does", "did", "can", "could", "should", "would", "i", "me", "my", "you", "your",
  "explain", "define", "meaning", "of", "mean", "means", "help", "please", "tell", "about",
  "teach", "learn", "understand", "show", "give", "describe", "summarize", "summarise",
  "in", "on", "at", "to", "for", "with", "and", "or", "it", "its", "this", "that",
]);

function stemToken(token: string): string {
  let t = token;
  if (t.length > 4 && t.endsWith("ies")) t = `${t.slice(0, -3)}y`;
  else if (t.length > 3 && t.endsWith("ses")) t = t.slice(0, -2);
  else if (t.length > 3 && t.endsWith("s") && !t.endsWith("ss")) t = t.slice(0, -1);
  return t;
}

function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).map(stemToken);
}

function contentTokens(text: string): string[] {
  const out: string[] = [];
  for (const raw of text.toLowerCase().match(/[a-z0-9]+/g) ?? []) {
    if (!STOPWORDS.has(raw)) out.push(stemToken(raw));
  }
  return out;
}

function tokenSet(text: string): Set<string> {
  return new Set(tokenize(text));
}

interface SearchEntry {
  topic: Topic;
  titleTokens: Set<string>;
  keywordTokens: Set<string>;
  aliasTokens: Set<string>;
  blurbTokens: Set<string>;
  aliasPhrases: string[];
  titlePhrase: string;
}

const SEARCH_INDEX: SearchEntry[] = TOPICS.map((topic) => ({
  topic,
  titleTokens: tokenSet(topic.title),
  keywordTokens: new Set(topic.keywords.flatMap((k) => tokenize(k))),
  aliasTokens: new Set(topic.aliases.flatMap((a) => tokenize(a))),
  blurbTokens: tokenSet(topic.blurb),
  aliasPhrases: topic.aliases.map((a) => contentTokens(a).join(" ")),
  titlePhrase: contentTokens(topic.title).join(" "),
}));

/**
 * Scored topic search, best first. Title matches weigh most, keyword and
 * alias-token matches follow, and an exact/near-exact alias or title phrase
 * gets a large boost. Stopwords are removed from both sides.
 */
export function searchTopics(query: string): Topic[] {
  const queryTokens = [...new Set(contentTokens(query))];
  if (queryTokens.length === 0) return [];
  const queryPhrase = contentTokens(query).join(" ");

  const scored: { topic: Topic; score: number }[] = [];
  for (const entry of SEARCH_INDEX) {
    let score = 0;
    for (const tok of queryTokens) {
      if (entry.titleTokens.has(tok)) score += 12;
      if (entry.keywordTokens.has(tok)) score += 6;
      if (entry.aliasTokens.has(tok)) score += 8;
      if (entry.blurbTokens.has(tok)) score += 3;
    }
    if (queryPhrase !== "") {
      if (queryPhrase === entry.titlePhrase) score += 50;
      else if (queryPhrase.includes(entry.titlePhrase) && entry.titlePhrase !== "") score += 30;
      for (const alias of entry.aliasPhrases) {
        if (alias === "") continue;
        if (queryPhrase === alias) score += 50;
        else if (queryPhrase.includes(alias)) score += 35;
        else if (alias.includes(queryPhrase)) score += 25;
      }
    }
    if (score > 0) scored.push({ topic: entry.topic, score });
  }

  scored.sort((a, b) => b.score - a.score || a.topic.title.localeCompare(b.topic.title));
  return scored.map((s) => s.topic);
}
