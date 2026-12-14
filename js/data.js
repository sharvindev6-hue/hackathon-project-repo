/* TeachLoop — built-in topics.
   Each topic: source text (what the student reads), key ideas the engine
   listens for, misconceptions Nova gently challenges, and a plain-language
   gloss list used by the accessible reader. */
(function () {
  "use strict";

  var TOPICS = [
    {
      id: "photosynthesis",
      subject: "Science · Biology",
      title: "How plants make food",
      minutes: "6 min round",
      blurb: "Sunlight, leaves and sugar — teach Nova why a plant doesn't need to 'eat' soil.",
      source:
        "Photosynthesis is how green plants make their own food. It happens mostly in the leaves. A green pigment called chlorophyll captures energy from sunlight. The plant takes in carbon dioxide from the air through tiny openings in its leaves, and absorbs water from the soil through its roots. Using the sun's energy, the plant converts that water and carbon dioxide into glucose — a sugar it uses for energy and growth. Oxygen is released as a by-product. So the plant is not eating the soil: the soil mostly provides water and minerals, while most of the plant's mass comes from the air and sunlight. Word equation: carbon dioxide + water, using sunlight, becomes glucose + oxygen. How fast it runs can be limited by light intensity, carbon dioxide levels or temperature — whichever is scarcest.",
      glossary: [
        ["pigment", "a coloured substance"],
        ["chlorophyll", "the green substance in leaves that traps sunlight"],
        ["carbon dioxide", "a gas in the air that plants breathe in"],
        ["glucose", "a sugar the plant makes for energy"],
        ["by-product", "something extra made along the way"],
        ["absorbs", "soaks up"]
      ],
      ideas: [
        {
          id: "sunlight",
          label: "Sunlight gives the energy",
          keywords: ["sunlight", "sun", "solar", "light energy"],
          ack: "Wait — sunlight is the power source? Like a solar panel for the leaf?",
          followUp: "Okay, but where does that sunlight energy go in the leaf? What catches it?",
          hint: "Look for the sentence about a green pigment catching sunlight.",
          starter: "Sunlight matters because it gives the plant ___.",
          example: "A leaf catches sunlight and uses that energy like a solar panel to make food."
        },
        {
          id: "chlorophyll",
          label: "Chlorophyll catches the light",
          keywords: ["chlorophyll", "green pigment", "green substance", "green stuff", "green part", "green bits", "pigment"],
          ack: "Chlorophyll — the green bit. That's why leaves are green!",
          followUp: "So the leaf catches light. What raw materials does it use along with the light?",
          hint: "Find what the plant takes in from the air, and what it soaks up from the soil.",
          starter: "The green pigment chlorophyll catches sunlight because ___.",
          example: "Chlorophyll is the green stuff in leaves that traps sunlight — that is why leaves look green."
        },
        {
          id: "co2-water",
          label: "Carbon dioxide + water are the ingredients",
          keywords: ["carbon dioxide", "co2", "water", "roots", "soil"],
          ack: "So air + water go in, and sugar comes out. It's like cooking!",
          followUp: "Ingredients in — what does the plant actually make with them?",
          hint: "Search the text for the word 'converts' — what does it turn them into?",
          starter: "The plant takes in ___ from the air and ___ from the soil because ___.",
          example: "Plants breathe in carbon dioxide from the air and soak up water through roots, then use both to cook sugar."
        },
        {
          id: "glucose",
          label: "Glucose (sugar) is the food made",
          keywords: ["glucose", "sugar", "food", "energy for growth"],
          ack: "The sugar is the plant's food — it makes its own lunch. Got it!",
          followUp: "One more thing — what gas does the plant give back out afterwards?",
          hint: "The text names the sugar. What gas is released as a by-product?",
          starter: "The food the plant makes is called glucose, which is ___.",
          example: "Glucose is sugar the plant makes for itself — its own packed lunch for energy and growth."
        },
        {
          id: "oxygen",
          label: "Oxygen is released",
          keywords: ["oxygen", "released", "gives out", "by-product", "byproduct"],
          ack: "And oxygen comes out as the leftover. That explains what we breathe!",
          followUp: "Last tricky bit: lots of people think plants 'eat' the soil. Why is that wrong?",
          hint: "Find the last sentence — where does most of the plant's mass really come from?",
          starter: "As well as sugar, the plant lets out ___ because ___.",
          example: "Photosynthesis gives out oxygen as a leftover, which is lucky for us — it is the air we breathe."
        },
        {
          id: "equation-limits",
          label: "Word equation + limiting factors",
          keywords: ["equation", "carbon dioxide + water", "limiting", "light intensity", "temperature", "scarcest", "rate"],
          ack: "The recipe: carbon dioxide + water → glucose + oxygen — and light, CO2 or temperature can slow it down!",
          followUp: "That's the whole topic — finish when ready, or re-teach the equation to lock it in.",
          hint: "Find 'Word equation' near the end of the text, and the sentence about what limits the rate.",
          starter: "Carbon dioxide + water becomes ___ + ___; it runs slower when ___ is scarcest because ___.",
          example: "Word equation: carbon dioxide + water becomes glucose + oxygen, and low light can limit the rate."
        }
      ],
      misconceptions: [
        {
          pattern: /(eat|eats|eating|get[^.]{0,20}food from|food from|fed by)[^.]{0,25}(soil|dirt|earth)/i,
          nova: "Hmm, wait — I thought plants eat food from the soil, like we eat lunch. Are you sure?"
        },
        {
          pattern: /(plants?|trees?)[^.]{0,20}(breathe in|take in) oxygen/i,
          nova: "I thought plants breathe IN oxygen like we do... is that right?"
        }
      ]
    },
    {
      id: "fractions",
      subject: "Maths · Numbers",
      title: "Fractions, properly",
      minutes: "6 min round",
      blurb: "Top number, bottom number, and the classic trap: is 1/4 really bigger than 1/2?",
      source:
        "A fraction describes part of a whole. The bottom number, called the denominator, tells you how many equal parts the whole is cut into. The top number, the numerator, tells you how many of those parts you have. If you cut a pizza into 4 equal slices, each slice is 1/4. The more parts you cut a whole into, the smaller each part becomes — so 1/4 is smaller than 1/2, even though 4 is bigger than 2. Fractions can be equivalent: 1/2, 2/4 and 4/8 are the same amount, just cut into more, smaller pieces. To find a fraction of an amount, divide the amount by the denominator, then multiply by the numerator. For example, 1/2 of 12 is 6. To compare fractions, use a number line: the fraction closer to 1 on the line is bigger. To add fractions with different denominators, first change them to equivalent fractions with a common denominator, then add the numerators.",
      glossary: [
        ["denominator", "the bottom number — how many equal parts"],
        ["numerator", "the top number — how many parts you have"],
        ["equivalent", "equal in value, written differently"],
        ["whole", "the complete thing before it's cut up"]
      ],
      ideas: [
        {
          id: "denominator",
          label: "Denominator = how many equal parts",
          keywords: ["denominator", "bottom number", "cut into", "parts the whole"],
          ack: "Bottom number = how many pieces the whole got cut into. Okay!",
          followUp: "And what does the top number tell me?",
          hint: "The text names the bottom number first. What is it called?",
          starter: "The denominator is the bottom number, and it tells us ___.",
          example: "If a pizza is cut into 4 equal slices, the denominator is 4 — it counts the equal pieces."
        },
        {
          id: "numerator",
          label: "Numerator = how many parts you have",
          keywords: ["numerator", "top number", "how many parts you have", "parts you have"],
          ack: "Top number = the pieces I've got. So 3/4 means I have 3 of the 4 pieces?",
          followUp: "Exactly. Now the trap question: which is bigger, 1/4 or 1/2 — and why?",
          hint: "Think about cutting one pizza into 2 vs 4 slices. Whose slices are bigger?",
          starter: "The numerator is the top number, and it tells us ___.",
          example: "In 3/4, the top number 3 means I have 3 of those 4 pieces."
        },
        {
          id: "smaller-pieces",
          label: "More parts → smaller pieces (1/4 < 1/2)",
          keywords: ["smaller than", "less than", "smaller pieces", "more parts", "each part gets smaller", "smaller slices", "part becomes smaller"],
          ack: "Ohh — bigger bottom number, SMALLER slices. 1/4 is less than 1/2!",
          followUp: "You got the trap. Next: are 1/2 and 2/4 the same amount?",
          hint: "Cut a half into two smaller pieces — what fraction is each piece?",
          starter: "1/4 is smaller than 1/2 because when you cut into more parts, each part ___.",
          example: "Cutting a pizza into 4 makes smaller slices than cutting it into 2, so a quarter is less than a half."
        },
        {
          id: "equivalent",
          label: "Equivalent fractions are equal (1/2 = 2/4)",
          keywords: ["equivalent", "same amount", "equal", "2/4", "same value"],
          ack: "1/2 and 2/4 — same pizza, just more cuts. They're equal!",
          followUp: "Last one: how do I work out 1/2 of 12?",
          hint: "The text gives a recipe: divide by the bottom number first, then multiply.",
          starter: "1/2 and 2/4 are equivalent because they ___.",
          example: "1/2, 2/4 and 4/8 all mean the same amount of pizza — just cut into more, smaller pieces."
        },
        {
          id: "of-amount",
          label: "Fraction of an amount: divide, then multiply",
          keywords: ["divide", "multiply", "1/2 of 12 is 6", "half of 12"],
          ack: "Divide by the denominator, multiply by the numerator — 1/2 of 12 is 6. I can do this now!",
          followUp: "That's the whole topic. Hit finish whenever you're ready — or teach me a tricky example.",
          hint: "12 split into 2 equal groups — how many in each group?",
          starter: "To find 1/2 of 12, I first ___ and then ___.",
          example: "Half of 12: divide 12 by 2 to get 6 — split into 2 equal groups."
        },
        {
          id: "compare-numberline",
          label: "Compare fractions on a number line",
          keywords: ["number line", "closer to 1", "closer to one", "compare", "order"],
          ack: "On a number line, closer to 1 means bigger. Fractions have positions!",
          followUp: "One last idea: what if the denominators are different when adding?",
          hint: "The text puts fractions on a number line to compare them.",
          starter: "On a number line, the fraction closer to 1 is ___ because ___.",
          example: "3/4 sits closer to 1 than 1/2 on a number line, so 3/4 is bigger."
        },
        {
          id: "unlike-denominators",
          label: "Adding unlike denominators: make them common first",
          keywords: ["common denominator", "same denominator", "different denominators", "unlike denominators", "make the denominators the same"],
          ack: "Different denominators? Make them the same first, THEN add. That was my trap!",
          followUp: "That's fractions properly done — finish when ready.",
          hint: "Find the sentence starting 'To add fractions with different denominators'.",
          starter: "Before adding fractions with different denominators, I first ___ because ___.",
          example: "1/2 + 1/4: make a common denominator of 4 first — 2/4 + 1/4 = 3/4."
        }
      ],
      misconceptions: [
        {
          pattern: /((1\s*\/\s*4|one\s+quarter|a\s+quarter)[^.]{0,30}(bigger|greater|larger|more than)[^.]{0,20}(1\s*\/\s*2|one\s+half|a\s+half))|((1\s*\/\s*2|one\s+half)[^.]{0,25}(smaller|less than)[^.]{0,20}(1\s*\/\s*4|one\s+quarter))/i,
          nova: "Hold on — 1/4 bigger than 1/2? If I cut pizza into 4 slices, do I get bigger slices than cutting it into 2?"
        },
        {
          pattern: /add[^.]{0,20}(top|numerator)[^.]{0,30}(bottom|denominator)|2\s*\/\s*5[^.]{0,15}(answer|result|equals|=)/i,
          nova: "Hmm, when adding fractions can I just add the top numbers AND the bottom numbers together?"
        }
      ]
    },
    {
      id: "water-cycle",
      subject: "Science · Earth",
      title: "The water cycle",
      minutes: "5 min round",
      blurb: "Where rain 'comes from' — and why the water in your cup might once have been dinosaur wee.",
      source:
        "The water cycle is the continuous movement of water between the Earth's surface and the air. Heat from the sun causes evaporation: liquid water from oceans, lakes and rivers turns into invisible water vapour and rises into the air. As the vapour rises and cools, it condenses into tiny droplets that form clouds. When droplets grow heavy enough, they fall back to Earth as precipitation — rain, snow, sleet or hail. This water collects in rivers, lakes, groundwater and oceans, and the cycle begins again. The same water is recycled endlessly, so the water you drink today has been cycling around Earth for billions of years. Plants also release water vapour from their leaves through transpiration. Some rainwater soaks underground into groundwater stores, and the sun's heat provides the energy driving the whole cycle.",
      glossary: [
        ["evaporation", "liquid water turning into invisible vapour"],
        ["vapour", "water in gas form — you can't see it"],
        ["condenses", "gas cooling back into tiny liquid droplets"],
        ["precipitation", "water falling from clouds: rain, snow, hail"],
        ["continuous", "never stops, goes round and round"]
      ],
      ideas: [
        {
          id: "evaporation",
          label: "Evaporation: sun turns water to vapour",
          keywords: ["evaporation", "vapour", "vapor", "turns into gas", "rises into the air"],
          ack: "Evaporation — the sun boils water gently into invisible vapour. Rising up!",
          followUp: "The vapour goes up... then what happens as it cools up there?",
          hint: "Find the word for what happens when vapour cools — it turns back toward liquid.",
          starter: "Evaporation happens when the sun ___.",
          example: "The sun warms water in lakes and seas until it turns into invisible vapour and rises."
        },
        {
          id: "condensation",
          label: "Condensation: vapour cools into cloud droplets",
          keywords: ["condensation", "condenses", "clouds form", "droplets", "cool"],
          ack: "Condensation! Droplets bunch together and that's a cloud. Not cotton wool after all.",
          followUp: "Okay — clouds full of droplets. How does the water get back down to us?",
          hint: "What word does the text use for water falling as rain or snow?",
          starter: "When vapour cools high up, it ___.",
          example: "Cool vapour condenses into tiny droplets, and lots of droplets together make a cloud."
        },
        {
          id: "precipitation",
          label: "Precipitation: rain/snow falls back",
          keywords: ["precipitation", "rain falls", "falls back", "snow", "heavy enough"],
          ack: "Precipitation — gravity wins, droplets get heavy and fall as rain. Got it!",
          followUp: "Rain lands... where does it end up, and how does the loop restart?",
          hint: "After falling, water collects somewhere — and then the sun does its job again.",
          starter: "Precipitation is when ___.",
          example: "When cloud droplets get heavy, gravity pulls them down as rain, snow or hail."
        },
        {
          id: "collection-cycle",
          label: "Collection + the cycle repeats forever",
          keywords: ["collect", "rivers", "lakes", "oceans", "again", "repeats", "cycle", "recycled"],
          ack: "It collects in rivers and oceans, evaporates again... it literally never stops!",
          followUp: "Final fun one: why might the water in my glass be billions of years old?",
          hint: "The last sentence says the same water is recycled — how long has it been cycling?",
          starter: "After rain falls, water collects in ___ and then ___.",
          example: "Rain collects in rivers, lakes and oceans, the sun lifts it again, and the cycle never stops."
        },
        {
          id: "transpiration-groundwater",
          label: "Transpiration + groundwater stores",
          keywords: ["transpiration", "groundwater", "soaks underground", "stored underground", "leaves release", "underground stores"],
          ack: "Plants breathe water OUT too (transpiration) — and rain hides underground as groundwater!",
          followUp: "That's the cycle with all its doors. Finish when ready.",
          hint: "Find 'transpiration' and 'groundwater' — one is plants releasing vapour, one is water stored underground.",
          starter: "Plants release vapour through ___, and some rain soaks into ___ because ___. ",
          example: "Trees transpire water from their leaves, and rain soaks underground into groundwater stores."
        }
      ],
      misconceptions: [
        {
          pattern: /clouds? (are made of|made from|is made of)[^.]{0,20}(cotton|smoke|steam from|fabric)/i,
          nova: "Clouds are made of cotton wool, right? They look so soft..."
        },
        {
          pattern: /(rain|water)[^.]{0,30}(disappears|gone forever|used up|all gone)/i,
          nova: "Rainwater disappears forever? The same water gets recycled round and round..."
        },
        {
          pattern: /rain[^.]{0,30}(clouds? (get|are) (too )?heavy|burst|pop)/i,
          nova: "Does rain happen because the cloud literally bursts like a water balloon?"
        }
      ]
    },
    {
      id: "circuits",
      subject: "Science · Physics",
      title: "Circuits that actually work",
      minutes: "6 min round",
      blurb: "Why one gap kills the bulb — and what the battery is really doing.",
      source:
        "An electric circuit is a complete loop of conducting material. A battery or power supply provides voltage — an electrical push that drives electric current around the loop. The current flows through wires and components such as bulbs, motors or buzzers, transferring energy to them: a bulb converts electrical energy into light (and some heat). For current to flow, the loop must be complete with no gaps. If you break the circuit — disconnect a wire or switch it off — current stops everywhere in that loop. Materials that let current flow easily, like copper wire, are conductors. Materials that block it, like plastic and rubber, are insulators. The current is not 'used up' by the bulb: the same current returns to the battery, having transferred some energy along the way. Components can be connected in series (one loop) or in parallel (branching loops). Resistance makes it harder for current to flow. The battery's stored chemical energy is transferred to electrical energy; electrons move round the loop.",
      glossary: [
        ["circuit", "a complete loop that electricity can travel round"],
        ["voltage", "the electrical 'push' from a battery"],
        ["current", "the flow of electricity round the loop"],
        ["conductor", "a material electricity flows through easily"],
        ["insulator", "a material that blocks electricity"],
        ["component", "a part like a bulb, motor or buzzer"]
      ],
      ideas: [
        {
          id: "complete-loop",
          label: "A circuit is a complete loop",
          keywords: ["complete loop", "loop", "round and round", "no gaps", "closed"],
          ack: "A complete loop — electricity needs a full circle to travel?",
          followUp: "A full loop. But what actually pushes the electricity round it?",
          hint: "The battery supplies something — an electrical push. What's it called?",
          starter: "A circuit works only when it is ___ because ___.",
          example: "Electricity needs a complete loop with no gaps, a bit like a running track it can keep going round."
        },
        {
          id: "voltage-current",
          label: "Battery voltage pushes current round",
          keywords: ["voltage", "current", "push", "battery provides", "flows"],
          ack: "Voltage is the push, current is the flow. The battery is the pump!",
          followUp: "Current flowing... what does it do when it reaches a bulb?",
          hint: "A bulb converts the energy into light — and what else?",
          starter: "The battery provides ___, which pushes ___ round the loop.",
          example: "Voltage is the push, and current is the flow it drives round the wires."
        },
        {
          id: "energy-transfer",
          label: "Components transfer energy (bulb → light)",
          keywords: ["bulb", "light", "energy", "transfers", "converts", "heat"],
          ack: "So the bulb takes electrical energy and turns it into light. Neat trade!",
          followUp: "What happens if I break the loop — pull one wire out?",
          hint: "Find the sentence about breaking the circuit. Does current stop everywhere, or just near the gap?",
          starter: "When current reaches a bulb, electrical energy turns into ___.",
          example: "A bulb takes electrical energy and transfers it into light — and some heat too."
        },
        {
          id: "break-stops",
          label: "One break stops current everywhere",
          keywords: ["break", "gap", "stops", "disconnect", "switch off", "no flow"],
          ack: "One gap and EVERYTHING stops — like a chain breaking. Got it.",
          followUp: "Two vocab words to finish: copper wire vs plastic — which is which?",
          hint: "Electricity flows easily through... and is blocked by...",
          starter: "If I break the circuit by ___, the current ___.",
          example: "Pull one wire out and current stops everywhere in that loop, like a broken chain."
        },
        {
          id: "conductors",
          label: "Conductors vs insulators",
          keywords: ["conductor", "insulator", "copper", "plastic", "rubber", "blocks"],
          ack: "Copper conducts, plastic insulates. And no — the current isn't 'used up', it comes back round. I actually get circuits now!",
          followUp: "That's circuits done. Teach an example back to me if you want a perfect score.",
          hint: "Materials that let electricity flow easily are conductors. What blocks it?",
          starter: "Copper is a conductor because ___, but plastic is an insulator because ___.",
          example: "Copper wire lets current flow easily, while plastic and rubber block it — that is why wires have plastic coats."
        },
        {
          id: "not-used-up",
          label: "Current is NOT used up — it returns",
          keywords: ["not used up", "isn't used up", "same current returns", "comes back round", "returns to the battery", "back to the battery"],
          ack: "Current isn't used up by the bulb — the SAME current comes back to the battery!",
          followUp: "That's circuits, properly. Finish when ready.",
          hint: "The last sentence says current is not 'used up' — it returns to the battery.",
          starter: "The current is not used up by the bulb because ___. ",
          example: "The bulb takes energy, not current — the same current returns to the battery."
        },
        {
          id: "series-parallel",
          label: "Series, parallel and resistance",
          keywords: ["series", "parallel", "resistance", "resistor", "branching loops", "chemical energy"],
          ack: "Series is one loop, parallel branches off — and resistance fights the flow!",
          followUp: "All of circuits covered now. Teach an example to stretch your score.",
          hint: "Near the end: series vs parallel loops, and resistance when discussing flow.",
          starter: "In series there is ___ loop; in parallel there are ___ loops because ___. ",
          example: "Two bulbs in parallel keep glowing if one breaks; resistance makes current harder to flow."
        }
      ],
      misconceptions: [
        {
          pattern: /\b(current|electricity)\b(?![^.]{0,40}\b(not|isn't|isnt)\b)[^.]{0,40}(used up|gets used|runs out|gone when it gets back)/i,
          nova: "Wait, does the electricity get USED UP by the bulb so there's none left to come back?"
        },
        {
          pattern: /battery[^.]{0,25}(supplies|gives out|contains) (electrons|electricity inside)/i,
          nova: "The battery stores little electrons inside it and sends them out, right?"
        }
      ]
    },
    {
      id: "vaccines",
      subject: "Science · Health",
      title: "How vaccines train your body",
      minutes: "6 min round",
      blurb: "A weakened germ teaching your immune system — the cleverest homework your body never does.",
      source:
        "Your immune system defends your body against germs such as viruses and bacteria. When it meets a germ for the first time, it needs time to learn to fight it — which is why you feel ill while it catches up. A vaccine contains a weakened or harmless version of a germ, or a small piece of it. It cannot cause the disease, but your immune system recognises its shapes and learns to make antibodies — defensive proteins that target that specific germ. Special memory cells then keep a record of the germ's shape. If the real germ enters your body later, memory cells trigger a much faster and stronger response, destroying the germ before it can make you seriously ill. This is why vaccination protects you without you having to risk the disease first. Some vaccines use mRNA instead of a germ piece: your cells briefly follow instructions to build a harmless germ piece and then show it to the immune system. Vaccines can cause mild side effects such as a sore arm or a short fever — signs the immune system is training, not the disease itself.",
      glossary: [
        ["immune system", "your body's defence against germs"],
        ["antibodies", "defensive proteins that target a specific germ"],
        ["memory cells", "cells that remember a germ's shape for next time"],
        ["vaccine", "a weakened or harmless version of a germ used for training"],
        ["recognises", "identifies a germ by its shape"]
      ],
      ideas: [
        {
          id: "immune-job",
          label: "Immune system fights germs (slowly, first time)",
          keywords: ["immune system", "fights germs", "defends", "first time", "slow"],
          ack: "So my immune system is an army that learns on the job — slowly, first time.",
          followUp: "Right. So what does a vaccine actually put into my body?",
          hint: "The vaccine contains a weakened or harmless version of what?",
          starter: "My immune system fights germs, but the first time it ___.",
          example: "The first time your immune system meets a germ it learns slowly — that is why you feel ill while it catches up."
        },
        {
          id: "vaccine-contents",
          label: "Vaccine = weakened/harmless germ or piece of it",
          keywords: ["weakened", "harmless", "small piece", "version of a germ", "cannot cause"],
          ack: "A weakened germ — like a training dummy for my immune army. It can't cause the disease?",
          followUp: "Can't cause it. So what does my immune system do when it sees it?",
          hint: "It recognises the shapes and makes something — defensive proteins. What are they called?",
          starter: "A vaccine contains a ___ version of a germ, which ___.",
          example: "A vaccine is like a training dummy: a weakened or harmless piece of germ that cannot cause the disease."
        },
        {
          id: "antibodies",
          label: "Body makes antibodies against it",
          keywords: ["antibodies", "defensive proteins", "targets", "learns to make"],
          ack: "Antibodies — custom weapons built for that exact germ shape!",
          followUp: "Weapons built. But how does my body remember this months or years later?",
          hint: "Special cells keep a record — what are they called?",
          starter: "When my immune system sees the vaccine germ, it makes ___ to ___.",
          example: "It learns the germ shapes and builds antibodies — defensive proteins made for that exact germ."
        },
        {
          id: "memory-cells",
          label: "Memory cells remember the germ's shape",
          keywords: ["memory cells", "remember", "record", "shape"],
          ack: "Memory cells file the germ's shape away. Like a wanted poster in my body!",
          followUp: "Poster filed. So when the REAL germ shows up later, what happens?",
          hint: "The response is faster and stronger — because of those memory cells.",
          starter: "Memory cells help because they ___.",
          example: "Memory cells keep a record of the germ shape, like a wanted poster saved for next time."
        },
        {
          id: "faster-response",
          label: "Faster, stronger response next time",
          keywords: ["faster", "stronger", "before it can make you", "responds quickly", "protected"],
          ack: "Faster AND stronger — germ destroyed before I'm even ill. Vaccines are training, not the disease. I get it now!",
          followUp: "That's the full story. Finish when ready — or explain why 'natural immunity' skip-steps it.",
          hint: "Real infection works, but you have to feel ill while your immune system learns slowly.",
          starter: "Next time the real germ arrives, my body responds ___ because ___.",
          example: "With memory cells ready, the real germ gets destroyed fast — before it can make you seriously ill."
        },
        {
          id: "mrna-sideeffects",
          label: "mRNA vaccines + side effects mean training",
          keywords: ["mrna", "side effects", "sore arm", "short fever", "instructions", "training signs"],
          ack: "mRNA tells cells to build a harmless piece — and a sore arm means training worked!",
          followUp: "That's the full vaccine story. Finish when ready.",
          hint: "The last sentences mention mRNA instructions and mild side effects like a sore arm.",
          starter: "mRNA vaccines work by ___, and a sore arm is ___. ",
          example: "An mRNA vaccine gives instructions to build a harmless piece; a sore arm is a training sign."
        }
      ],
      misconceptions: [
        {
          pattern: /vaccine[^.]{0,30}(gives you|causes|contains the live) (the )?(disease|virus|illness)|you get (sick|ill) from the vaccine/i,
          nova: "Hmm, but don't vaccines GIVE you the disease? That's what I heard..."
        },
        {
          pattern: /vaccines?[^.]{0,40}(autism|autistic)/i,
          nova: "Vaccines don't cause autism — big studies checked millions of children. What does the training do instead?"
        },
        {
          pattern: /(too many|overload|overwhelm)[^.]{0,30}(immune system|vaccines?)/i,
          nova: "Would your immune system really be 'overloaded'? You meet thousands of germs every day..."
        },
        {
          pattern: /(antibodies|immune system)[^.]{0,30}(work on|fight|attack) (all|every|any) (germs|viruses|bacteria)/i,
          nova: "Do antibodies fight ALL germs, or is each one built for a specific germ?"
        }
      ]
    }
  ];

  /* Fallback ideas for topics pasted by the student (also used if a built-in
     topic ever needs regeneration). */
  function genericIdeasFromText(text) {
    var stop = {
      the: 1, a: 1, an: 1, and: 1, or: 1, of: 1, to: 1, in: 1, is: 1, are: 1,
      was: 1, were: 1, be: 1, been: 1, it: 1, its: 1, this: 1, that: 1, these: 1,
      those: 1, as: 1, at: 1, by: 1, for: 1, with: 1, on: 1, from: 1, into: 1,
      which: 1, when: 1, where: 1, who: 1, what: 1, how: 1, why: 1, can: 1,
      could: 1, will: 1, would: 1, may: 1, might: 1, must: 1, should: 1, do: 1,
      does: 1, did: 1, have: 1, has: 1, had: 1, you: 1, your: 1, we: 1, they: 1,
      their: 1, he: 1, she: 1, his: 1, her: 1, I: 1, not: 1, no: 1, but: 1,
      if: 1, then: 1, than: 1, so: 1, such: 1, other: 1, more: 1, most: 1,
      very: 1, also: 1, about: 1
    };
    var verbs = {
      paid:1, called:1, made:1, became:1, began:1, tried:1, went:1, said:1,
      says:1, took:1, brought:1, gave:1, given:1, used:1, using:1, makes:1,
      making:1, caused:1, causes:1, led:1, leads:1, including:1, included:1,
      following:1, followed:1, became:1, turned:1, turned:1, came:1, went:1,
      became:1, found:1, gave:1, worked:1, worked:1, based:1, called:1
    };
    var freq = {}, big = {};
    /* Tokenise per sentence so bigrams never straddle a full stop. */
    text.toLowerCase().split(/[.!?]+/).forEach(function (sent) {
      var words = sent.match(/[a-z][a-z'-]+/g) || [];
      for (var i = 0; i < words.length; i++) {
        if (!stop[words[i]] && !verbs[words[i]]) freq[words[i]] = (freq[words[i]] || 0) + 1;
        if (i + 1 < words.length && !stop[words[i]] && !stop[words[i + 1]] && !verbs[words[i]] && !verbs[words[i + 1]] && words[i].length >= 4 && words[i + 1].length >= 4) {
          var bg = words[i] + " " + words[i + 1];
          big[bg] = (big[bg] || 0) + 1;
        }
      }
    });
    var cands = [];
    /* Gibberish/song-lyric guard: real notes repeat key vocabulary;
       word salad has almost no repetition. Fail honestly, don't invent ideas. */
    var totalWords = 0; Object.keys(freq).forEach(function (w) { totalWords += freq[w]; });
    if (totalWords >= 40 && Object.keys(freq).length / totalWords < 0.35) return [];
    Object.keys(big).forEach(function (bg) {
      if (big[bg] < 2) return; /* one-off bigrams are noise, not key ideas */
      cands.push({ label: bg, score: big[bg] * 3 + bg.length / 12, kw: [bg] });
    });
    Object.keys(freq).forEach(function (w) {
      if (freq[w] >= 2 && w.length >= 5) cands.push({ label: w, score: freq[w] * 1.6 + w.length / 14, kw: [w] });
    });
    cands.sort(function (a, b) { return b.score - a.score; });
    var ideas = [], usedWords = {};
    cands.forEach(function (c) {
      if (ideas.length >= 6) return;
      var ws = c.label.split(" ");
      for (var j = 0; j < ws.length; j++) { if (usedWords[ws[j]]) return; }
      ws.forEach(function (w) { usedWords[w] = 1; });
      ideas.push({
        id: "x-" + ideas.length,
        label: c.label.replace(/\b\w/g, function (ch) { return ch.toUpperCase(); }),
        keywords: c.kw,
        ack: "Oh! " + c.label + " — tell me more about that part.",
        followUp: "You haven't mentioned " + c.label + " yet — how does that bit work?",
        hint: "Nova is missing: " + c.label + ". Re-read your material and look for it."
      });
    });
    if (ideas.length < 2) {
      Object.keys(freq).filter(function (w) { return freq[w] >= 2 && w.length >= 5; }).sort(function (a, b) { return freq[b] - freq[a]; }).forEach(function (w) {
        if (ideas.length >= 2 || usedWords[w]) return;
        usedWords[w] = 1;
        ideas.push({
          id: "x-" + ideas.length,
          label: w.replace(/\b\w/g, function (ch) { return ch.toUpperCase(); }),
          keywords: [w],
          ack: "Oh, " + w + " — okay, I'm following!",
          followUp: "What about " + w + "? I don't really get that bit yet.",
          hint: "Nova is missing: " + w + ". Find it in your material."
        });
      });
    }
    return ideas.slice(0, 6);
  }

  if (typeof window !== "undefined") window.TLData = { topics: TOPICS, genericIdeasFromText: genericIdeasFromText };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { topics: TOPICS, genericIdeasFromText: genericIdeasFromText };
  }
})();
