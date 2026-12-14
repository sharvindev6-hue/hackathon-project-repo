import type { BeliefLab } from "../types";

export const BELIEFS: BeliefLab[] = [
  {
    id: "gravity",
    expNo: "EXP. 01",
    sim: "gravity",
    subject: "Physics · Forces",
    title: "Heavier things fall faster",
    brainSays: "A hammer will always beat a feather in a fall. Heavy means fast.",
    probe: {
      question: "On the Moon there is no air. Drop a hammer and a feather together from the same height. What happens?",
      options: [
        { id: "hammer", label: "The hammer lands first — it's far heavier" },
        { id: "feather", label: "The feather lands first — things float down gently" },
        { id: "same", label: "They land at exactly the same time" },
      ],
      correctId: "same",
      why: "Gravity pulls every object with the same acceleration. On Earth the feather only loses because air pushes against it — remove the air, and they tie. Apollo 15 proved it live in 1971.",
    },
    diagnose: {
      question: "On Earth, a coin and a feather drop together from a table. The coin lands first mainly because…",
      options: [
        { id: "heavier", label: "Gravity pulls the heavier coin down harder" },
        { id: "air", label: "Air pushes up against the feather's wide shape, slowing it" },
        { id: "light", label: "The feather is too light for gravity to grip" },
      ],
      correctId: "air",
      why: "Same gravity on both. The feather's wide, flat shape catches far more air, and that upward push slows it. On the Moon, with no air, they'd tie.",
    },
    observeCaption: "No air. No drag. Only gravity.",
    resultLine: "Both stopwatches stop at 1.4s — dropped together from 1.6 m on the Moon, hammer and feather land side by side.",
    stat: "Astronaut David Scott dropped a hammer and a feather on the Moon in 1971. They landed together — exactly as Galileo predicted, 350 years earlier.",
    explain: {
      model:
        "Gravity accelerates everything at the same rate near Earth (about 9.8 m/s²), whatever its mass. Your feather-vs-hammer experience on Earth is real but misleading: it's air resistance slowing the feather, not gravity favouring the hammer. Take the air away and mass stops mattering.",
      plain:
        "Gravity does not pull heavy things harder in a way that makes them faster — everything accelerates the same. The feather loses on Earth only because air gets in its way. On the Moon there's no air, so it's a tie.",
      eli5:
        "Gravity gives everything the same downward pull — heavy or light, it speeds them all up together. The feather only drifts here because the air pushes up against its wide shape, like a tiny parachute. On the Moon there is no air to push, so the feather and hammer land side by side — a tie.",
    },
    rebuild: [
      {
        question: "Back on Earth, why does the feather drift down so slowly?",
        options: [
          { id: "light", label: "Gravity barely pulls it — it's too light" },
          { id: "air", label: "Air pushes up against its wide shape, slowing it" },
          { id: "float", label: "Feathers are partly filled with air, so they float" },
        ],
        correctId: "air",
        why: "Its wide, flat shape catches lots of air. That upward push nearly balances gravity, so it sinks slowly — gravity is pulling just as hard as on the hammer.",
      },
      {
        question: "A bowling ball and a tennis ball are dropped from a tall roof. Ignoring air resistance, they land…",
        options: [
          { id: "bowling", label: "The bowling ball lands first" },
          { id: "tennis", label: "The tennis ball lands first" },
          { id: "together", label: "At the same moment" },
        ],
        correctId: "together",
        why: "Same acceleration, same start, same finish — mass doesn't enter the race.",
      },
    ],
  },
  {
    id: "fractions",
    expNo: "EXP. 02",
    sim: "fractions",
    subject: "Maths · Number",
    title: "1/4 is bigger than 1/3",
    brainSays: "4 is a bigger number than 3, so 1/4 must be bigger than 1/3.",
    probe: {
      question: "Which is bigger: 1/3 of a pizza, or 1/4 of the same pizza?",
      options: [
        { id: "third", label: "1/3 — the slice from sharing among 3" },
        { id: "quarter", label: "1/4 — because 4 is a bigger number than 3" },
        { id: "equal", label: "They're exactly the same size" },
      ],
      correctId: "third",
      why: "The bottom number tells you how many pieces the pizza was cut into. More cuts = smaller pieces. 1/3 is a third of the whole pizza (33%); 1/4 is only a quarter (25%).",
    },
    diagnose: {
      question: "Which is bigger: 1/5 of a chocolate bar, or 1/2 of the very same bar?",
      options: [
        { id: "fifth", label: "1/5 — because 5 is a bigger number than 2" },
        { id: "half", label: "1/2 — more pieces named means each piece is smaller" },
        { id: "equal", label: "Equal — both are “one piece”" },
      ],
      correctId: "half",
      why: "The bottom number counts the cuts. A half is one of only 2 pieces; a fifth is one of 5 much smaller pieces. 1/2 = 50%, 1/5 = 20%.",
    },
    observeCaption: "Same pizza. Two ways of cutting it.",
    resultLine: "The 1/3 slice fills 33% of its bar. The 1/4 slice manages only 25%.",
    stat: "Every slice of a 4-way cut is 25% of the pizza. Every slice of a 3-way cut is 33%. More cuts always means smaller slices.",
    explain: {
      model:
        "In a fraction, the denominator (bottom number) counts equal pieces. Cutting a whole into 4 parts makes each part smaller than cutting it into 3. The numerator (top) counts how many of those pieces you take — here, one piece each time. So compare piece size: thirds beat quarters.",
      plain:
        "The bottom number says how many pieces you cut. Cut into 4, every piece is small. Cut into 3, every piece is bigger. One piece from a 3-cut beats one piece from a 4-cut.",
      eli5:
        "The bottom number is like how many friends share the cake. Share with 4 friends and your slice is tiny. Share with 3 friends and your slice is bigger. More friends sharing = less cake for you.",
    },
    rebuild: [
      {
        question: "Which is smaller: 1/8 of a cake, or 1/6 of the same cake?",
        options: [
          { id: "eighth", label: "1/8 — cut into more pieces, so each is smaller" },
          { id: "sixth", label: "1/6 — because 6 is closer to 8" },
          { id: "equal", label: "Both are one piece, so they're equal" },
        ],
        correctId: "eighth",
        why: "1/8 = 12.5% of the cake; 1/6 ≈ 16.7%. More pieces, smaller slice — every time.",
      },
      {
        question: "A ribbon is shared equally among 4 people, then re-shared equally among 8 people. Each person's piece is now…",
        options: [
          { id: "bigger", label: "Bigger — more people, more ribbon to go around" },
          { id: "smaller", label: "Smaller — the same ribbon split more ways" },
          { id: "same", label: "Exactly the same" },
        ],
        correctId: "smaller",
        why: "The whole ribbon didn't grow. Twice as many shares means each share halves.",
      },
    ],
  },
  {
    id: "multiply",
    expNo: "EXP. 03",
    sim: "multiply",
    subject: "Maths · Operations",
    title: "Multiplication always makes numbers bigger",
    brainSays: "Multiplying is repeated adding-up. The answer always grows.",
    probe: {
      question: "You multiply 8 by 0.5. Compared with 8, the result will be…",
      options: [
        { id: "bigger", label: "Bigger than 8" },
        { id: "smaller", label: "Smaller than 8" },
        { id: "same", label: "Exactly 8" },
      ],
      correctId: "smaller",
      why: "×0.5 means 'half of'. Half of 8 is 4 — multiplication by a number below 1 shrinks, just as multiplication by a whole number above 1 grows.",
    },
    diagnose: {
      question: "You multiply 50 by 0.2. The result, compared with 50, will be…",
      options: [
        { id: "bigger", label: "Bigger than 50" },
        { id: "smaller", label: "Smaller than 50 — it comes to 10" },
        { id: "same", label: "Exactly 50" },
      ],
      correctId: "smaller",
      why: "×0.2 means 'two-tenths of'. Two-tenths of 50 is 10 — multiplying by less than 1 shrinks the number.",
    },
    observeCaption: "Watch what '× 0.5' actually does to a bar of 8.",
    resultLine: "The bar of 8 squeezes to half its length. 8 × 0.5 = 4 — smaller than where you started.",
    stat: "Multiplying by 0.5 and dividing by 2 are the same operation wearing different clothes. Both turn 8 into 4.",
    explain: {
      model:
        "Multiplication scales a number. The multiplier decides the direction: above 1 stretches, exactly 1 leaves unchanged, below 1 squeezes. '×0.5' literally means 'take half of', so 8 becomes 4. Whole-number intuition ('times makes bigger') is a special case, not the rule.",
      plain:
        "Multiplying is scaling, not just adding. ×2 doubles, ×0.5 halves. Any multiplier below 1 — like 0.5 or 0.1 — makes the number smaller, not bigger.",
      eli5:
        "Think of ×0.5 as a shrink ray set to half-size. Point it at a bar of 8 and you get a bar of 4. It didn't add anything — it took half away.",
    },
    rebuild: [
      {
        question: "Which of these makes 8 smaller?",
        options: [
          { id: "times2", label: "8 × 2" },
          { id: "plus", label: "8 × 1" },
          { id: "half", label: "8 × 0.5" },
        ],
        correctId: "half",
        why: "8 × 0.5 = 4. The other two give 16 and 8 — neither is smaller.",
      },
      {
        question: "5 × 1.5 = 7.5. This result is bigger than 5 because 1.5 is…",
        options: [
          { id: "above1", label: "Above 1, so it stretches 5 upward" },
          { id: "decimal", label: "A decimal, and decimals always grow numbers" },
          { id: "half", label: "Halfway, so it adds a half of 5" },
        ],
        correctId: "above1",
        why: "Any multiplier above 1 stretches the number up; below 1 squeezes it down. 1.5 stretches 5 to 7.5.",
      },
    ],
  },
  {
    id: "seasons",
    expNo: "EXP. 04",
    sim: "seasons",
    subject: "Science · Earth & Space",
    title: "Summer = Earth swings closer to the Sun",
    brainSays: "In summer we're nearer the Sun, so it burns hotter. In winter we've swung far away.",
    probe: {
      question: "Why is it summer in June (in the northern hemisphere)?",
      options: [
        { id: "close", label: "Earth has swung closer to the Sun" },
        { id: "tilt", label: "Earth's tilt points that hemisphere toward the Sun" },
        { id: "hot", label: "The Sun itself burns hotter in June" },
      ],
      correctId: "tilt",
      why: "Earth's axis is tilted 23.5°. In June the northern hemisphere leans toward the Sun, so sunlight hits it more directly and days are longer. Distance barely changes — Earth is actually closest to the Sun in early January.",
    },
    diagnose: {
      question: "Australians celebrate Christmas in summer heat. Why is it summer in Australia in December?",
      options: [
        { id: "close", label: "Earth has swung closer to the Sun in December" },
        { id: "tilt", label: "The southern hemisphere is tilted toward the Sun then" },
        { id: "hot", label: "The Sun burns hotter in December" },
      ],
      correctId: "tilt",
      why: "In December the south leans toward the Sun: direct rays, long days. Earth is actually nearest the Sun in early January — for both hemispheres at once, which would make everywhere summer. It doesn't.",
    },
    observeCaption: "One year. One tilted axis. Two hemispheres, opposite seasons.",
    resultLine: "Same distance both times — about 150 million km. Only the tilt changes, and the seasons flip with it.",
    stat: "Earth is closest to the Sun around 4 January — in the middle of northern winter. Distance is innocent.",
    explain: {
      model:
        "Seasons come from the 23.5° axial tilt, not distance. When a hemisphere leans toward the Sun, rays strike it more head-on (energy concentrated on a smaller area) and its days are longer. Six months later it leans away: weaker angle, shorter days, winter. The two hemispheres always experience opposite seasons at once — impossible if distance were the cause.",
      plain:
        "Earth is tilted like a spinning top that's leaning. Lean toward the Sun: more direct light + longer days = summer. Lean away: weaker light + shorter days = winter. The distance stays almost the same all year.",
      eli5:
        "Picture a torch shining straight down on a ball — bright spot right underneath. Now tilt the ball a little: the light spreads out and looks dimmer. Earth's lean does the same thing with sunlight for half the year.",
    },
    rebuild: [
      {
        question: "If distance from the Sun caused seasons, then when the north has summer, the south should have…",
        options: [
          { id: "summer", label: "Summer too — Earth is close for everyone" },
          { id: "winter", label: "Winter — the south leans away at the same moment" },
          { id: "spring", label: "Spring everywhere" },
        ],
        correctId: "summer",
        why: "Under the distance theory, yes — Earth would be equally close everywhere, so both hemispheres would have summer together. Reality disagrees: Australia bakes at Christmas while Europe freezes. Opposite seasons at the same distance is exactly what kills the distance theory; tilt predicts opposites.",
      },
      {
        question: "On 21 December, the North Pole's axis points…",
        options: [
          { id: "toward", label: "Toward the Sun — that's why it's winter" },
          { id: "away", label: "Away from the Sun — short, weak northern days" },
          { id: "sideways", label: "Sideways, so winter is mild" },
        ],
        correctId: "away",
        why: "December solstice: the north leans fully away from the Sun, giving the shortest day of the year up north (and the longest down south).",
      },
    ],
  },
  {
    id: "tree",
    expNo: "EXP. 05",
    sim: "tree",
    subject: "Science · Plants",
    title: "A tree's mass comes from the soil",
    brainSays: "Trees eat the soil. No soil, no growth — the mass had to come from underground.",
    probe: {
      question: "A great oak gains 70 tonnes of wood, bark and leaves over its life. Where did most of that mass come from?",
      options: [
        { id: "soil", label: "The soil around its roots" },
        { id: "water", label: "Rain and groundwater it drank" },
        { id: "air", label: "The air — carbon dioxide from the atmosphere" },
      ],
      correctId: "air",
      why: "In the 1600s van Helmont grew a willow for 5 years: the tree gained ~75 kg while its soil lost only ~57 g. Nearly all the mass came from CO₂ in the air, locked into wood by photosynthesis. Soil gives minerals — a pinch, not the bulk.",
    },
    diagnose: {
      question: "A seedling grows into a huge oak. The carbon atoms in its wood mostly arrived through its…",
      options: [
        { id: "roots", label: "Roots, dissolved out of the soil" },
        { id: "leaves", label: "Leaves, as carbon dioxide gas from the air" },
        { id: "rain", label: "Bark and leaves, soaking up rainwater" },
      ],
      correctId: "leaves",
      why: "Leaf pores take in CO₂, and photosynthesis locks that carbon into sugars and wood. Van Helmont's willow gained ~75 kg while its soil lost just 57 g.",
    },
    observeCaption: "Five years, one willow, a scale under the soil. Watch both numbers.",
    resultLine: "Tree: +75,000 g. Soil: −57 g. The missing mass streamed in through the leaves, invisibly, from the air.",
    stat: "A tree's wood is mostly built from thin air. The carbon atoms in a 75 kg willow were, not long before, gas floating around its leaves.",
    explain: {
      model:
        "Photosynthesis builds sugar from carbon dioxide (from the air, through leaf pores) and water (from roots) using sunlight; oxygen is released. That sugar becomes cellulose — the tree's bulk. Soil supplies water and trace minerals, but its dry mass barely changes, which is exactly what van Helmont measured.",
      plain:
        "Trees don't eat soil. They breathe in CO₂ through their leaves and use sunlight to turn it into wood. The soil trickles in minerals and water, but it loses almost none of its mass.",
      eli5:
        "A tree is like a solar-powered bakery. It sucks in air through tiny mouths in its leaves, mixes it with water, and bakes it into wood with sunlight. The soil is just the plate it sits on.",
    },
    rebuild: [
      {
        question: "A tree gains 50 kg in a year. That mass physically entered the tree through its…",
        options: [
          { id: "roots", label: "Roots, sucked up from the soil" },
          { id: "leaves", label: "Leaves, as CO₂ gas from the air" },
          { id: "bark", label: "Bark, soaking up rainwater" },
        ],
        correctId: "leaves",
        why: "Leaf pores take in CO₂; photosynthesis locks its carbon into sugars and then wood. Roots mainly supply water and minerals.",
      },
      {
        question: "Van Helmont's willow gained about 75 kg in 5 years while its soil lost only 57 g. The 75 kg mostly came from…",
        options: [
          { id: "soil", label: "Soil the roots dissolved and carried up" },
          { id: "water", label: "The water he poured in" },
          { id: "air", label: "Carbon dioxide captured from the air" },
        ],
        correctId: "air",
        why: "57 g out of the soil can't explain 75,000 g of tree. The air supplied the carbon; water supplied hydrogen and oxygen too — but the bulk is (literally) thin air.",
      },
    ],
  },
  {
    id: "coin",
    expNo: "EXP. 06",
    sim: "coin",
    subject: "Thinking · Chance",
    title: "After five heads, tails is 'due'",
    brainSays: "Five heads in a row? Tails has to be coming. The universe balances out.",
    probe: {
      question: "A fair coin has just landed heads five times in a row. On the next flip, heads is…",
      options: [
        { id: "due", label: "Less likely — tails is due a turn" },
        { id: "hot", label: "More likely — heads is on a streak" },
        { id: "fifty", label: "Still exactly 50% — the coin has no memory" },
      ],
      correctId: "fifty",
      why: "Each flip is independent. The coin doesn't know, remember or owe you anything: heads next is 50%, same as always. 'Due' thinking is the gambler's fallacy.",
    },
    diagnose: {
      question: "A fair roulette wheel has landed on red six times in a row. On the next spin, black is…",
      options: [
        { id: "due", label: "More likely — black is overdue a turn" },
        { id: "hot", label: "Less likely — red is clearly the wheel's favourite" },
        { id: "same", label: "About the same chance as always — the wheel has no memory" },
      ],
      correctId: "same",
      why: "Spins are independent. The wheel doesn't remember red, and it doesn't owe black anything. Streaks feel meaningful; they're just chance clustering.",
    },
    observeCaption: "Let the machine flip 120 times and watch 'due' fall apart.",
    resultLine: "Streaks happen by chance, then the long-run average settles on 50/50 — no balancing force required.",
    stat: "Flip a coin 5 times: all-heads happens 1 time in 32. Unremarkable — but it feels rigged, and that feeling is the trap.",
    explain: {
      model:
        "Independent events carry no memory: past flips cannot change the next flip's probability, which stays 50%. Long-run averages converge to 50% because the huge number of future flips dilutes any streak — not because the coin 'corrects' itself. Expecting correction is the gambler's fallacy.",
      plain:
        "A coin has no memory and no debts. Five heads doesn't make tails more likely — the next flip is still a coin toss: 50/50. Streaks look meaningful, but they're just chance doing its thing.",
      eli5:
        "The coin is like a goldfish — it forgets every flip the instant it lands. It can't think 'tails is due!' It just flips fresh, every single time.",
    },
    rebuild: [
      {
        question: "After ten heads in a row, the probability of heads on the next flip is…",
        options: [
          { id: "low", label: "Near zero — ten heads can't be followed by eleven" },
          { id: "high", label: "Near certain — the coin is clearly biased to heads" },
          { id: "fifty", label: "Still 50% on a fair coin" },
        ],
        correctId: "fifty",
        why: "Any specific run is rare before it happens, but once you're at flip eleven, it's a fresh 50/50.",
      },
      {
        question: "Number 17 hasn't won the lottery in 20 draws. Its chance in tomorrow's draw is…",
        options: [
          { id: "higher", label: "Higher — it's overdue" },
          { id: "lower", label: "Lower — cold numbers stay cold" },
          { id: "same", label: "Exactly the same as every other number" },
        ],
        correctId: "same",
        why: "Draws are independent. 'Overdue' and 'hot' numbers are stories the brain tells about random noise.",
      },
    ],
  },
  {
    id: "impetus",
    expNo: "EXP. 07",
    sim: "impetus",
    subject: "Physics · Motion",
    title: "Things stop quickly without a push",
    brainSays: "A sliding box slows down because the push runs out. Nothing moves forever without something keeping it going.",
    probe: {
      question: "You slide a heavy box across perfectly smooth ice. Nobody touches it after the push. What happens to its speed?",
      options: [
        { id: "runsout", label: "It gradually runs out of push and slows to a stop" },
        { id: "keeps", label: "It keeps sliding at the same speed, indefinitely" },
        { id: "speeds", label: "It slowly speeds up on its own" },
      ],
      correctId: "keeps",
      why: "A push changes speed; it doesn't get 'used up'. With no friction to slow it, the box keeps its speed forever — Newton's first law. Things stop on Earth because friction drains their motion, not because motion expires.",
    },
    diagnose: {
      question: "A puck slides on an air-hockey table (almost no friction). After the starting tap, what best describes its motion until it hits the edge?",
      options: [
        { id: "fades", label: "The tap's energy fades, so it slows steadily" },
        { id: "steady", label: "It glides at a steady speed — no ongoing push needed" },
        { id: "drops", label: "It falls to the table's surface and stops mid-table" },
      ],
      correctId: "steady",
      why: "With friction nearly removed, nothing drains the puck's speed. It glides on at a steady pace until something — the edge — changes that. Motion doesn't need fuel.",
    },
    observeCaption: "Same push. One surface rubs, the other doesn't. Watch the speedometers.",
    resultLine: "On rough ground the box dies in seconds. On frictionless ice it is still flying at full speed long after the push ended.",
    stat: "A spacecraft coasting between planets needs no engine to keep moving — it only needs one to start, stop, or turn.",
    explain: {
      model:
        "Newton's first law: an object keeps its velocity unless a net force acts on it. The push set the speed; friction (and air drag) is what removes it on everyday surfaces. The intuition that motion 'runs out' comes from living in a high-friction world where everything stops quickly.",
      plain:
        "Pushes start motion; they aren't consumed by it. On a rough floor, friction eats the box's speed. Remove the rubbing and the speed stays — the box would slide forever.",
      eli5:
        "Imagine pushing a toy car on a kitchen floor: it stops fast, and your brain thinks cars just do that. Now imagine the floor turned to slippery ice — the car would keep zooming. The push isn't used up; the floor was stealing the zoom.",
    },
    rebuild: [
      {
        question: "A hockey puck glides across the ice at constant speed between collisions. While it glides, the net force on it is…",
        options: [
          { id: "forward", label: "Forward — something must keep pushing it along" },
          { id: "zero", label: "Zero — no friction, no push, so no change in speed" },
          { id: "backward", label: "Backward — its original push is running out" },
        ],
        correctId: "zero",
        why: "Constant velocity means no net force (Newton's first law). The original hit set the speed and is long gone; nothing needs to sustain it.",
      },
      {
        question: "On the Moon, an astronaut shoves a boulder and lets go. Compared with the same shove on Earth, it will…",
        options: [
          { id: "stopfast", label: "Stop almost immediately — no air to carry it" },
          { id: "farther", label: "Slide much farther — no friction or air to drain its speed" },
          { id: "float", label: "Float upward, because lunar gravity is weaker" },
        ],
        correctId: "farther",
        why: "No air drag and gritty lunar soil still rubs, but far less than Earth surfaces — motion drains slowly, so the same shove carries much farther.",
      },
    ],
  },
];

export function beliefById(id: string): BeliefLab | undefined {
  return BELIEFS.find((b) => b.id === id);
}
