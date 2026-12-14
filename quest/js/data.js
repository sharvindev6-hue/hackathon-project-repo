/* PathQuest curriculum — Spanish basics.
   Question constructors keep lessons compact:
   mc(text, options, answerIndex, explanation)
   tiles(promptEn, correctWords[], distractors[], explanation)
   listen(spanishAudio, englishOptions[], answerIndex, explanation)
   type(prompt, acceptedAnswers[], explanation)        (accent-insensitive)
   match([[es, en], ...])                               (4 pairs)
   teach(prompt, concepts[{label, terms[]}], example)   (boss round: explain it back)
*/
(function () {
  "use strict";

  function mc(q, o, a, exp) { return { type: "mc", q: q, options: o, answer: a, exp: exp || "" }; }
  function tiles(q, correct, distractors, exp) {
    return { type: "tiles", q: q, tiles: correct.concat(distractors || []), answerText: correct.join(" "), exp: exp || "" };
  }
  function listen(audio, o, a, exp) { return { type: "listen", audio: audio, options: o, answer: a, exp: exp || "" }; }
  function type(q, answers, exp) { return { type: "type", q: q, answers: answers, exp: exp || "" }; }
  function match(pairs) { return { type: "match", pairs: pairs }; }
  function teach(q, concepts, example) { return { type: "teach", q: q, concepts: concepts, example: example }; }

  var UNITS = [
    {
      id: "u1", color: "#58cc02", dark: "#46a302",
      title: "Unit 1 · Greetings",
      desc: "Say hello, be polite, and survive a first chat.",
      lessons: [
        {
          id: "u1l1", title: "Hello & goodbye", icon: "wave",
          questions: [
            mc("How do you say “hello” in Spanish?", ["¡Hola!", "Adiós", "Gracias", "Por favor"], 0, "¡Hola! — the friendliest word in Spanish."),
            mc("How do you say “goodbye”?", ["Buenas noches", "Adiós", "Bienvenido", "Perdón"], 1, "Adiós = goodbye. Hasta luego (“see you later”) works too."),
            type("Type: “thank you”", ["gracias", "muchas gracias"], "Gracias works everywhere."),
            tiles("Say: “Hello, good morning”", ["Hola", "buenos", "días"], ["buenas", "noches", "gracias"], ""),
            listen("Buenas tardes", ["Good night", "Good afternoon", "Goodbye", "Welcome"], 1, "Buenas tardes = good afternoon (used from midday)."),
            mc("What does “¿Cómo estás?” mean?", ["What's your name?", "How are you?", "Where are you?", "Thank you"], 1, "¿Cómo estás? = How are you?"),
            mc("The Spanish alphabet has how many letters?", ["27", "26", "24", "30"], 0, "27 letters — including ñ, its own letter between n and o."),
            mc("The letter ñ sounds most like…", ["“ny” in “canyon”", "a silent letter", "English “m”", "English “j”"], 0, "Niño — say “NEE-nyoh”. The ñ adds a y-sound."),
            type("Type: “I am” (the shortest, proudest form)", ["soy"], "Soy = I am, from ser (to be)."),
            teach("Teach Pip your first words: hello, thank you, and goodbye.",
              [
                { label: "Hello", terms: ["hola"] },
                { label: "Thank you", terms: ["gracias"] },
                { label: "Goodbye", terms: ["adiós", "adios", "hasta luego"] }
              ],
              "“¡Hola! Muchas gracias. ¡Adiós!”")
          ]
        },
        {
          id: "u1l2", title: "Please & thanks", icon: "sparkle",
          questions: [
            mc("How do you say “please”?", ["Perdón", "Por favor", "De nada", "Claro"], 1, "— the magic word!"),
            type("Type: “you're welcome”", ["de nada"], "Literally “of nothing” — easy to remember."),
            mc("“Excuse me” (to get attention) is…", ["Lo siento", "Disculpe", "Salud", "Bienvenido"], 1, "Disculpe is the polite tap-on-the-shoulder word."),
            tiles("Say: “Thank you very much”", ["Muchas", "gracias"], ["Muy", "por", "favor", "bien"], ""),
            listen("Con permiso", ["I'm sorry", "Excuse me (passing by)", "Congratulations", "Of course"], 1, "Con permiso = excuse me, coming through."),
            teach("Teach Pip: greet a friend, ask how they are, then say thanks.",
              [
                { label: "Say hello", terms: ["hola"] },
                { label: "Ask “how are you?”", terms: ["cómo", "como", "estás", "estas"] },
                { label: "Say thank you", terms: ["gracias"] }
              ],
              "“¡Hola! ¿Cómo estás? Muchas gracias.”")
          ]
        },
        {
          id: "u1l3", title: "Listening lab", icon: "ear",
          questions: [
            listen("Buenas noches", ["Good morning", "Good night", "Good afternoon", "See you soon"], 1, "Buenas noches = good night (also: good evening)."),
            listen("Hasta mañana", ["See you later", "Until tomorrow", "Goodbye forever", "You're welcome"], 1, "Hasta mañana — see you tomorrow!"),
            listen("Muy bien, gracias", ["Very tired", "Very well, thanks", "Very hungry", "Very sorry"], 1, "Muy bien, gracias = very well, thanks."),
            tiles("Say: “Good night, see you tomorrow”", ["Buenas", "noches", "hasta", "mañana"], ["buenos", "días", "gracias"], ""),
            type("Type: “fine, thanks” (reply to ¿cómo estás?)", ["muy bien gracias", "bien gracias", "muy bien"], ""),
            mc("Someone says “¡Hola!” to you. You reply…", ["Adiós", "¡Hola! ¿Qué tal?", "Por favor", "De nada"], 1, "¡Hola! ¿Qué tal? — hello, how's it going?"),
            mc("“Ellos ___ estudiantes.” (identity — pick the right “are”)", ["están", "son", "es", "soy"], 1, "Ser for identity and roles: ellos son estudiantes."),
            mc("“Estoy cansado hoy.” (I'm tired today — pick the right “am”)", ["es", "soy", "estoy", "está"], 2, "Estar for temporary states and feelings: estoy cansado."),
            teach("Teach Pip the evening goodbye: good night, see you tomorrow, and I'm very well.",
              [
                { label: "Good night", terms: ["buenas noches"] },
                { label: "See you tomorrow", terms: ["hasta mañana", "hasta manana"] },
                { label: "Very well", terms: ["muy bien", "bien"] }
              ],
              "“Buenas noches. Hasta mañana. ¡Muy bien!”")
          ]
        },
        {
          id: "u1l4", title: "Greeting boss", icon: "trophy",
          questions: [
            match([["Hola", "Hello"], ["Adiós", "Goodbye"], ["Gracias", "Thank you"], ["Por favor", "Please"]]),
            mc("It's 9am. You greet your teacher with…", ["Buenas noches", "Buenas tardes", "Buenos días", "Hasta luego"], 2, "Buenos días — good morning, until about midday."),
            tiles("Say: “Thank you, goodbye!”", ["Gracias", "adiós"], ["hola", "bien", "por", "favor"], ""),
            listen("¿Cómo estás hoy?", ["Where are you from?", "How are you today?", "What's your name?", "How much is it?"], 1, ""),
            type("Type: “see you later”", ["hasta luego"], ""),
            teach("Teach Pip the full greeting: hello, good morning, ask how they are, say thanks, and say goodbye.",
              [
                { label: "Hello", terms: ["hola"] },
                { label: "Good morning", terms: ["buenos días", "buenos dias"] },
                { label: "How are you?", terms: ["cómo", "como"] },
                { label: "Thank you", terms: ["gracias"] },
                { label: "Goodbye", terms: ["adiós", "adios", "hasta luego"] }
              ],
              "“¡Hola! Buenos días. ¿Cómo estás? Muchas gracias. ¡Adiós!”")
          ]
        }
      ]
    },
    {
      id: "u2", color: "#ff9600", dark: "#e07d00",
      title: "Unit 2 · Food & drink",
      desc: "Order a coffee like a local — please included.",
      lessons: [
        {
          id: "u2l1", title: "Thirsty work", icon: "coffee",
          questions: [
            mc("How do you say “water”?", ["Leche", "Agua", "Pan", "Té"], 1, "Agua — say it like AH-gwah."),
            mc("“Coffee” is…", ["Café", "Té", "Zumo", "Vino"], 0, "Café with the accent — say kah-FEH."),
            type("Type: “milk”", ["leche"], ""),
            tiles("Say: “I want a coffee”", ["Quiero", "un", "café"], ["Quiero", "agua", "té", "por", "favor"], ""),
            listen("Un té, por favor", ["A tea, please", "A coffee, please", "The bill, please", "Water, please"], 0, ""),
            mc("“Cold” (una bebida fría) is…", ["Caliente", "Frío", "Rico", "Grande"], 1, "Frío = cold. ¡Qué frío hace!"),
            mc("Fill in: “___ mesa” (table)", ["El", "La", "Unos", "Las"], 1, "Mesa is feminine: la mesa. Most -a words are feminine."),
            mc("Fill in: “___ café” (coffee)", ["La", "El", "Las", "Unas"], 1, "Café is masculine: el café. Gender is often a memorization game."),
            teach("Teach Pip to order: I want water, please — and a coffee too.",
              [
                { label: "Water", terms: ["agua"] },
                { label: "I want", terms: ["quiero"] },
                { label: "Please", terms: ["por favor"] }
              ],
              "“Quiero agua, por favor. Y un café.”")
          ]
        },
        {
          id: "u2l2", title: "I'm hungry", icon: "bread",
          questions: [
            tiles("Say: “I am hungry”", ["Tengo", "hambre"], ["Quiero", "sed", "mucho"], ""),
            mc("“I'm thirsty” is…", ["Tengo hambre", "Tengo sed", "Tengo sueño", "Tengo frío"], 1, "Tengo sed — literally “I have thirst”."),
            type("Type: “bread”", ["pan"], ""),
            listen("Tengo mucha hambre", ["I'm very thirsty", "I'm very hungry", "I'm very tired", "I'm very cold"], 1, ""),
            mc("“Delicious!” is…", ["¡Qué rico!", "¡Qué frío!", "¡Qué sed!", "¡Qué hambre!"], 0, "¡Qué rico! — point at any good dish and say it."),
            teach("Teach Pip: say you're hungry, and order a coffee please.",
              [
                { label: "I'm hungry", terms: ["hambre"] },
                { label: "I want", terms: ["quiero"] },
                { label: "Coffee + please", terms: ["café", "cafe"] },
                { label: "Please", terms: ["por favor"] }
              ],
              "“Tengo hambre. Quiero un café, por favor.”")
          ]
        },
        {
          id: "u2l3", title: "At the café", icon: "receipt",
          questions: [
            mc("“A table for two, please” is…", ["Una mesa para dos, por favor", "La cuenta, gracias", "Un café con leche", "Quiero agua"], 0, ""),
            tiles("Say: “A coffee with milk, please”", ["Un", "café", "con", "leche", "por", "favor"], ["Quiero", "té", "agua", "sin"], ""),
            listen("¿Cuánto cuesta?", ["Where is it?", "How much does it cost?", "What time is it?", "Can I have the menu?"], 1, ""),
            type("Type: “the bill, please”", ["la cuenta por favor", "la cuenta", "cuenta por favor"], "La cuenta, por favor — the finishing move."),
            mc("“With milk” is…", ["Sin leche", "Con leche", "Con agua", "Con hielo"], 1, "Con = with, sin = without."),
            teach("Teach Pip your café order: a coffee, please — and ask for the bill.",
              [
                { label: "Coffee", terms: ["café", "cafe"] },
                { label: "Please", terms: ["por favor"] },
                { label: "The bill", terms: ["cuenta"] }
              ],
              "“Un café, por favor. La cuenta, por favor.”")
          ]
        },
        {
          id: "u2l4", title: "Food boss", icon: "trophy",
          questions: [
            match([["Agua", "Water"], ["Pan", "Bread"], ["Leche", "Milk"], ["Café", "Coffee"]]),
            mc("You want something cold to drink. You order…", ["Un café caliente", "Agua fría", "Pan con leche", "Té caliente"], 1, ""),
            tiles("Say: “I want water, please”", ["Quiero", "agua", "por", "favor"], ["Tengo", "hambre", "café", "gracias"], ""),
            listen("La cuenta, por favor", ["A table, please", "The bill, please", "More water, please", "The menu, please"], 1, ""),
            type("Type: “with milk”", ["con leche"], ""),
            teach("Teach Pip: you're thirsty, you want water please, and it's delicious.",
              [
                { label: "Thirsty", terms: ["sed"] },
                { label: "I want water", terms: ["agua"] },
                { label: "Please", terms: ["por favor"] },
                { label: "Delicious", terms: ["rico", "delicioso"] }
              ],
              "“Tengo sed. Quiero agua, por favor. ¡Qué rico!”")
          ]
        }
      ]
    },
    {
      id: "u3", color: "#1899d6", dark: "#0f6f9f",
      title: "Unit 3 · Around town",
      desc: "Ask the way, handle numbers, and never get lost (much).",
      lessons: [
        {
          id: "u3l1", title: "Where is…?", icon: "pin",
          questions: [
            mc("“Where is…?” is…", ["¿Dónde está…?", "¿Cómo estás…?", "¿Cuánto cuesta…?", "¿Qué tal…?"], 0, "¿Dónde está la estación? — where is the station?"),
            tiles("Say: “Where is the station?”", ["Dónde", "está", "la", "estación"], ["el", "museo", "baño", "es"], ""),
            type("Type: “airport”", ["aeropuerto"], ""),
            listen("A la izquierda", ["To the right", "To the left", "Straight ahead", "Over there"], 1, "Izquierda = left. Derecha = right."),
            mc("“Straight ahead” is…", ["A la izquierda", "Todo recto", "Cerca de aquí", "Al final"], 1, "Sigue todo recto — keep going straight."),
            teach("Teach Pip: ask where the station is.",
              [
                { label: "Where", terms: ["dónde", "donde"] },
                { label: "Is", terms: ["está", "esta"] },
                { label: "Station", terms: ["estación", "estacion"] }
              ],
              "“¿Dónde está la estación?”")
          ]
        },
        {
          id: "u3l2", title: "Numbers & prices", icon: "coins",
          questions: [
            type("Type: “three”", ["tres"], "Uno, dos, tres…"),
            mc("“How much does it cost?” is…", ["¿Dónde está?", "¿Cuánto cuesta?", "¿A qué hora?", "¿Cómo se llama?"], 1, ""),
            type("Type: “five euros”", ["cinco euros"], "Cinco = five. Euros stays euros."),
            listen("Diez euros", ["Two euros", "Ten euros", "Twelve euros", "One euro"], 1, "Diez = ten."),
            tiles("Say: “Two coffees, please”", ["Dos", "cafés", "por", "favor"], ["Un", "café", "quiero", "gracias"], ""),
            mc("“Expensive” is…", ["Barato", "Caro", "Rico", "Frío"], 1, "Caro = expensive, barato = cheap."),
            type("Type: “twenty”", ["veinte"], "Uno, dos, tres… diez, doce… veinte."),
            mc("“Doce” means…", ["Ten", "Twelve", "Two", "Twenty"], 1, "Doce = twelve. Diez = ten, dos = two, veinte = twenty."),
            teach("Teach Pip shopping Spanish: ask how much it costs, mention ten, and say expensive.",
              [
                { label: "How much does it cost", terms: ["cuánto", "cuanto", "cuesta"] },
                { label: "Ten", terms: ["diez"] },
                { label: "Expensive", terms: ["caro"] }
              ],
              "“¿Cuánto cuesta? Diez euros es caro.”")
          ]
        },
        {
          id: "u3l3", title: "Directions lab", icon: "compass",
          questions: [
            listen("A la derecha", ["To the right", "To the left", "Straight ahead", "Behind you"], 0, ""),
            listen("Al final de la calle", ["At the end of the street", "Next to the station", "Near the museum", "In the café"], 0, "Al final de la calle — at the end of the street."),
            mc("“Nearby” is…", ["Lejos", "Cerca", "Recto", "Izquierda"], 1, "Cerca = near, lejos = far."),
            type("Type: “far”", ["lejos"], "Cerca ↔ lejos: near ↔ far."),
            tiles("Say: “To the right, please”", ["A", "la", "derecha", "por", "favor"], ["A", "izquierda", "recto", "gracias"], ""),
            teach("Teach Pip: tell someone the museum is near, on the right.",
              [
                { label: "Near", terms: ["cerca"] },
                { label: "Right", terms: ["derecha"] },
                { label: "Museum", terms: ["museo"] }
              ],
              "“El museo está cerca, a la derecha.”")
          ]
        },
        {
          id: "u3l4", title: "Explorer boss", icon: "trophy",
          questions: [
            match([["Izquierda", "Left"], ["Derecha", "Right"], ["Cerca", "Near"], ["Lejos", "Far"]]),
            mc("A stranger asks “¿Dónde está el baño?” You point and say…", ["Todo recto", "Muchas gracias", "¿Cuánto cuesta?", "¡Qué rico!"], 0, ""),
            tiles("Say: “Where is the museum?”", ["Dónde", "está", "el", "museo"], ["la", "estación", "es", "aeropuerto"], ""),
            listen("¿Cuánto cuesta el café?", ["Where is the café?", "How much is the coffee?", "Is the café near?", "Two coffees, please"], 1, ""),
            type("Type: “ten”", ["diez"], ""),
            teach("Teach Pip the full explorer routine: ask where, near or far, left or right — then say thanks.",
              [
                { label: "Where", terms: ["dónde", "donde"] },
                { label: "Station/museum/airport", terms: ["estación", "estacion", "museo", "aeropuerto", "baño", "bano"] },
                { label: "Near/far", terms: ["cerca", "lejos"] },
                { label: "Left/right/straight", terms: ["izquierda", "derecha", "recto"] },
                { label: "Thank you", terms: ["gracias"] }
              ],
              "“¿Dónde está la estación? ¿Está cerca, a la izquierda? ¡Gracias!”")
          ]
        }
      ]
    }
  ];

  if (typeof window !== "undefined") window.PQData = { units: UNITS };
  if (typeof module !== "undefined" && module.exports) module.exports = { units: UNITS };
})();
