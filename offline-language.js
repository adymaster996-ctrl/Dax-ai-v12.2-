// Dax AI V9 offline language and knowledge tools.
// Vocabulary, common phrases, pronunciation guide, idioms, and a small encyclopedia and dictionary
// that answers chat questions with no internet. Extra packs can be imported as JSON on this device.
// Note: this is search over stored entries, not an AI language model. A full offline AI model
// needs a separate model download that this build does not include.
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s || '').toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9' -]/g, ' ').replace(/\s+/g, ' ').trim();
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
  const lowerFirst = s => s ? s[0].toLowerCase() + s.slice(1) : '';
  const PACK_KEY = 'dax_knowledge_pack_v1';
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || JSON.stringify(d)); } catch { return d; } };
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { alert('Device storage is full.'); return false; } };
  const pack = () => { try { const p = JSON.parse(localStorage.getItem(PACK_KEY) || '{}'); return { words: p.words || [], topics: p.topics || [], phrases: p.phrases || [], idioms: p.idioms || [] }; } catch { return { words: [], topics: [], phrases: [], idioms: [] }; } };
  const savePack = p => { try { localStorage.setItem(PACK_KEY, JSON.stringify(p)); return true; } catch { alert('Device storage is full. Remove something and try again.'); return false; } };

  // [word, part of speech, meaning, example (starts lowercase), respelling]
  const VOCAB = [
    ['enormous', 'adjective', 'extremely large or huge', 'an elephant is an enormous animal.', 'ih-NOR-mus'],
    ['curious', 'adjective', 'wanting to know or learn more', 'the curious cat sniffed the box.', 'KYOOR-ee-us'],
    ['generous', 'adjective', 'willing to give or share', 'she was generous with her time.', 'JEN-er-us'],
    ['brave', 'adjective', 'ready to face danger or pain', 'the brave firefighter ran into the building.', 'BRAYV'],
    ['ancient', 'adjective', 'very old, from long ago', 'we visited ancient ruins.', 'AYN-shunt'],
    ['accurate', 'adjective', 'correct and exact', 'the answer must be accurate.', 'AK-yoo-rit'],
    ['abundant', 'adjective', 'existing in large amounts', 'fish are abundant in the lake.', 'uh-BUN-dunt'],
    ['magnificent', 'adjective', 'extremely impressive or beautiful', 'the castle was magnificent.', 'mag-NIF-i-sent'],
    ['vital', 'adjective', 'extremely important or necessary', 'water is vital for life.', 'VY-tul'],
    ['reluctant', 'adjective', 'unwilling to do something', 'he was reluctant to leave.', 'ri-LUK-tant'],
    ['considerate', 'adjective', 'thoughtful about other people', 'it was considerate of you to call.', 'kun-SID-er-it'],
    ['diverse', 'adjective', 'very different from each other', 'the class is very diverse.', 'dy-VERS'],
    ['ambiguous', 'adjective', 'having more than one possible meaning', 'the sentence is ambiguous.', 'am-BIG-yoo-us'],
    ['sufficient', 'adjective', 'enough for a purpose', 'we have sufficient food for the trip.', 'suh-FISH-ent'],
    ['temporary', 'adjective', 'lasting only for a short time', 'the road closure is temporary.', 'TEM-puh-rair-ee'],
    ['tremendous', 'adjective', 'very great in size or amount', 'she made tremendous progress.', 'trih-MEN-dus'],
    ['ordinary', 'adjective', 'normal, not special', 'it was an ordinary Tuesday.', 'OR-din-air-ee'],
    ['wealthy', 'adjective', 'having a lot of money', 'the wealthy family owned a large farm.', 'WEL-thee'],
    ['journey', 'noun', 'a trip from one place to another', 'the journey took three days.', 'JER-nee'],
    ['curiosity', 'noun', 'a strong wish to know things', 'curiosity led her to explore the cave.', 'kyoor-ee-OS-i-tee'],
    ['evidence', 'noun', 'facts that show something is true', 'the scientists found evidence of ancient water.', 'EV-i-dents'],
    ['phenomenon', 'noun', 'a fact or event that can be observed', 'lightning is a natural phenomenon.', 'fi-NOM-i-non'],
    ['describe', 'verb', 'to say what something is like', 'describe your favourite place.', 'dih-SKRYBE'],
    ['establish', 'verb', 'to set up or create something that lasts', 'they established a new school.', 'ih-STAB-lish'],
    ['improve', 'verb', 'to make or become better', 'practice will improve your reading.', 'im-PROOV'],
    ['hesitate', 'verb', 'to pause before acting because of doubt', 'do not hesitate to ask a question.', 'HEZ-i-tayt']
  ];

  // [expression, meaning, example]
  const PHRASES = [
    ['How are you doing?', 'a friendly way to ask how someone is', '"How are you doing?" "Pretty good, thanks."'],
    ['Nice to meet you', 'said when you meet someone for the first time', '"Nice to meet you, Sam."'],
    ['Could you repeat that, please?', 'asking someone to say something again', 'Sorry, I missed that. Could you repeat that, please?'],
    ['Excuse me', 'used to get attention or to pass someone', 'Excuse me, is this seat free?'],
    ['Where is the bathroom?', 'asking where the toilet is', 'Excuse me, where is the bathroom?'],
    ['How much does this cost?', 'asking for the price', 'How much does this cost, please?'],
    ['Can you help me?', 'asking for assistance', 'Can you help me with my homework?'],
    ['I don\'t understand.', 'saying that you are confused', 'I don\'t understand the second question.'],
    ['Can you speak more slowly?', 'asking someone to slow down', 'Sorry, can you speak more slowly?'],
    ['I agree with you.', 'saying you have the same opinion', 'I agree with you about the plan.'],
    ['That sounds great.', 'saying you like an idea', 'We can go to the park. That sounds great!'],
    ['Do you want to join us?', 'inviting someone to take part', 'We are playing football. Do you want to join us?'],
    ['Happy birthday!', 'wishing someone well on their birthday', 'Happy birthday! I hope you have a great day.'],
    ['Good luck!', 'wishing someone success', 'Good luck in your test tomorrow!'],
    ['No problem.', 'saying it is fine, or that you can help', '"Thanks for waiting." "No problem."'],
    ['Make yourself at home.', 'inviting a guest to relax', 'Come in and make yourself at home.'],
    ['I\'m not sure.', 'saying you do not know for certain', 'I\'m not sure, but I think it opens at nine.'],
    ['Let me think about it.', 'asking for time before you decide', 'That is a big choice. Let me think about it.'],
    ['See you later.', 'saying goodbye, expecting to meet again soon', 'See you later at lunch!'],
    ['Take care.', 'a friendly goodbye', 'Thanks for visiting. Take care!']
  ];

  // [idiom, meaning, example]
  const IDIOMS = [
    ['break the ice', 'to start a conversation in an awkward situation', 'let\'s break the ice with a quick game.'],
    ['piece of cake', 'something very easy', 'the test was a piece of cake.'],
    ['under the weather', 'feeling slightly ill', 'i feel under the weather today.'],
    ['hit the books', 'to start studying', 'i need to hit the books tonight.'],
    ['once in a blue moon', 'very rarely', 'we go to the cinema once in a blue moon.'],
    ['spill the beans', 'to reveal a secret', 'who spilled the beans about the party?'],
    ['cost an arm and a leg', 'to be very expensive', 'that new bike cost an arm and a leg.'],
    ['bite the bullet', 'to face something difficult and get it over with', 'I decided to bite the bullet and call the dentist.'],
    ['call it a day', 'to stop working for now', 'we have finished the project, so let\'s call it a day.'],
    ['barking up the wrong tree', 'looking for help or answers in the wrong place', 'if you think I took it, you are barking up the wrong tree.'],
    ['beat around the bush', 'to avoid talking about the main point', 'stop beating around the bush and tell me the news.'],
    ['cut corners', 'to do something cheaply or carelessly to save time or money', 'the builders cut corners, so the roof leaked.'],
    ['hit the sack', 'to go to bed', 'I am tired, so I\'m going to hit the sack.'],
    ['let the cat out of the bag', 'to reveal a secret by accident', 'oops, I let the cat out of the bag about the surprise.'],
    ['on cloud nine', 'very happy', 'she was on cloud nine after winning the race.'],
    ['pull someone\'s leg', 'to tease someone with a joke', 'you\'re not serious, are you? you\'re pulling my leg!'],
    ['the ball is in your court', 'it is your decision to make now', 'I have sent the offer, so the ball is in your court.'],
    ['burn the midnight oil', 'to work or study late into the night', 'she burned the midnight oil to finish her essay.'],
    ['keep an eye on', 'to watch or look after something', 'can you keep an eye on my bag for a minute?'],
    ['kill two birds with one stone', 'to solve two problems with one action', 'walking the dog and buying milk killed two birds with one stone.']
  ];

  // Encyclopedia: [title, text, keywords]
  const TOPICS = [
    ['Gravity', 'Gravity is a force that attracts objects towards each other. It keeps us on the ground and keeps planets orbiting the Sun.', 'gravity force attract pull earth ground newton falling weight'],
    ['Earth', 'Earth is the third planet from the Sun. It has liquid water on much of its surface and supports known life.', 'earth planet world home third'],
    ['The Sun', 'The Sun is a star at the centre of our Solar System. Its heat and light make life on Earth possible.', 'sun star solar light heat center centre'],
    ['The Solar System', 'The Solar System includes the Sun, eight planets, dwarf planets, moons, asteroids and comets.', 'solar system planets sun moon asteroid comet'],
    ['The Moon', 'The Moon is Earth\'s only natural satellite. It orbits Earth about once every 27 days and causes the tides.', 'moon satellite orbit tide tides lunar'],
    ['Water', 'Water is a compound made of hydrogen and oxygen (H₂O). It can exist as a solid, a liquid or a gas.', 'water h2o liquid ice steam hydrogen oxygen'],
    ['The water cycle', 'The water cycle moves water around Earth. Water evaporates, forms clouds, falls as rain or snow, and flows back to rivers and seas.', 'water cycle evaporation rain cloud condensation precipitation'],
    ['Photosynthesis', 'Photosynthesis is how green plants make food. They use sunlight, water and carbon dioxide to make glucose, and release oxygen.', 'photosynthesis plant plants chlorophyll sunlight glucose leaves'],
    ['Volcano', 'A volcano is an opening in Earth\'s crust where hot molten rock, ash and gas escape. Volcanoes form where molten rock reaches the surface.', 'volcano volcanoes lava magma eruption molten'],
    ['Rainbow', 'A rainbow forms when sunlight is refracted and reflected inside raindrops, splitting into the colours of the spectrum.', 'rainbow colours colors light raindrop spectrum prism'],
    ['Oxygen', 'Oxygen is a gas that makes up about one fifth of Earth\'s air. Living things need it to breathe.', 'oxygen gas air breathe element'],
    ['Atom', 'An atom is the smallest unit of an element that keeps its properties. Atoms are made of protons, neutrons and electrons.', 'atom atoms matter proton neutron electron element'],
    ['Electricity', 'Electricity is the flow of electric charge through a material, usually carried by electrons in a wire.', 'electricity electric current charge circuit volt'],
    ['Magnet', 'A magnet is an object that produces a magnetic field. It attracts iron, nickel and cobalt, and pushes or pulls other magnets.', 'magnet magnetic attract iron north south pole'],
    ['The human heart', 'The heart is a muscle that pumps blood around the body. It has four chambers and beats about 70 times a minute at rest.', 'heart blood pump body beat circulation'],
    ['DNA', 'DNA is a molecule that carries the instructions for how living things grow and work. It is shaped like a twisted ladder.', 'dna gene genes genetic inherit molecule'],
    ['Pacific Ocean', 'The Pacific Ocean is the largest and deepest ocean on Earth. It covers more than a third of the planet\'s surface.', 'pacific ocean sea largest deepest water'],
    ['Fiji', 'Fiji is a country in the Pacific Ocean made of more than 300 islands. Its capital is Suva.', 'fiji pacific islands suva country'],
    ['Mount Everest', 'Mount Everest is the highest mountain above sea level, at about 8,849 metres, in the Himalayas on the border of Nepal and China.', 'everest mountain highest himalaya peak tallest'],
    ['The Amazon River', 'The Amazon is one of the largest rivers in the world, flowing through South America and into the Atlantic Ocean.', 'amazon river south america rainforest flow'],
    ['Pi', 'Pi (π) is the number you get when you divide a circle\'s circumference by its diameter. It is about 3.14159.', 'pi π circle circumference diameter maths math'],
    ['Democracy', 'Democracy is a system of government where people choose their leaders, often by voting in elections.', 'democracy government vote election leader citizen'],
    ['Food chain', 'A food chain shows how energy moves between organisms. It usually starts with a producer, such as a plant.', 'food chain producer consumer predator prey energy']
  ];

  // Encyclopedia pack: public/encyclopedia.json. The service worker caches it after the first online load.
  let ENCYCLOPEDIA = [];
  let DICT = [];
  const getJson = u => fetch(u).then(r => r.ok ? r.json() : null).catch(() => null);
  // Letter files: encyclopedia-a.json to encyclopedia-z.json, added one letter at a time.
  const LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');
  const loadEncyclopedia = () => Promise.all([getJson('/encyclopedia.json'), getJson('/encyclopedia-general.json'), ...LETTERS.map(l => getJson('/encyclopedia-' + l + '.json'))]).then(all => {
    const seenTopics = new Set(); ENCYCLOPEDIA = all.flatMap(d => (d && d.topics) || []).filter(x => { if (!x.title || !x.text) return false; const key = norm(x.title); if (seenTopics.has(key)) return false; seenTopics.add(key); return true; }).map(x => ({ title: x.title, text: x.text, kw: x.keywords || '' }));
  });
  (window.requestIdleCallback || (f => setTimeout(f, 1500)))(() => setTimeout(loadEncyclopedia, 800));
  getJson('/dictionary.json').then(d => {
    if (d && Array.isArray(d.words)) DICT = d.words.filter(x => x.word && x.meaning).map(x => ({ word: x.word, pos: x.pos || '', meaning: x.meaning, example: x.example || '', respelling: x.respelling || '' }));
  });

  const STOP = new Set('the a an of is are what how why who does do you me my tell about please explain define meaning mean word means for to in on and'.split(' '));
  const SMALL = new Set(['up', 'your name', 'the time', 'the date', 'this', 'that', 'it', 'going on', 'happening', 'today', 'the weather']);

  function findPhrase(text, list) { const t = norm(text); return list.find(x => norm(x[0]) === t) || null; }
  function findWord(text) {
    const t = norm(text);
    const p = pack().words.find(w => norm(w.word) === t);
    if (p) return { word: p.word, meaning: p.meaning, example: p.example || '', respelling: p.respelling || '' };
    const d = DICT.find(w => norm(w.word) === t);
    if (d) return { word: d.word, meaning: d.meaning, example: d.example, respelling: d.respelling };
    const v = VOCAB.find(w => w[0] === t);
    return v ? { word: v[0], meaning: v[2], example: v[3], respelling: v[4] } : null;
  }
  function searchTopics(q) {
    const toks = norm(q).split(' ').filter(x => x.length > 1 && !STOP.has(x));
    if (!toks.length) return null;
    const all = [...pack().topics.map(([title, text, kw]) => ({ title: title || '', text: text || '', kw: kw || '' })), ...TOPICS.map(([title, text, kw]) => ({ title, text, kw })), ...ENCYCLOPEDIA];
    let best = null, bestScore = 0;
    for (const e of all) {
      const hay = norm(e.title + ' ' + e.kw);
      const hits = toks.filter(t => hay.split(' ').includes(t) || (t.length > 3 && hay.includes(t))).length;
      const score = hits + (norm(e.title) === norm(q) ? 3 : 0);
      if (hits && score > bestScore) { best = e; bestScore = score; }
    }
    return best && bestScore >= 1 ? best : null;
  }

  // Typing just a topic name (for example "tsunami" or "gravity") works like "What is tsunami?".
  // Only exact matches count, so ordinary chat is not changed.
  function bareAnswer(t) {
    if (t.split(' ').length > 4) return null;
    const strip = x => x.replace(/^the /, '');
    const hit = allTopics().find(x => strip(norm(x.title)) === strip(t));
    if (hit) return hit.text;
    const w = findWord(t);
    if (w) return `${cap(w.word)} means ${w.meaning}.` + (w.example ? ` For example, ${w.example}` : '');
    const idiom = findPhrase(t, IDIOMS) || findPhrase(t, PHRASES);
    if (idiom) return `${cap(idiom[0])} means ${idiom[1]}. For example, ${lowerFirst(idiom[2])}`;
    return null;
  }
  // Chat answer for one question. Returns null when this module has nothing to add.
  function answerFor(raw) {
    const t = norm(raw).replace(/\?+$/, '').trim();
    if (!t || /\d/.test(t) || !/[a-z]/.test(t)) return null;
    let m, kind = null, topic = null;
    if ((m = t.match(/^(?:what does|what do) (.+?) mean$/))) [kind, topic] = ['meaning', m[1]];
    else if ((m = t.match(/^(?:what is|what's|whats) the meaning of (.+)$/))) [kind, topic] = ['meaning', m[1]];
    else if ((m = t.match(/^(?:meaning of|define) (.+)$/))) [kind, topic] = ['meaning', m[1]];
    else if ((m = t.match(/^how (?:do|can) (?:i|you|we) pronounce (.+)$/))) [kind, topic] = ['pron', m[1]];
    else if ((m = t.match(/^(?:what is|what are|what's|whats|who is|who was|tell me about) (.+)$/))) [kind, topic] = ['info', m[1]];
    else return bareAnswer(t);
    topic = topic.replace(/^(the word|the phrase|the idiom) /, '').replace(/^(a|an|the) /, '').trim();
    if (!topic || SMALL.has(topic)) return null;

    if (kind === 'pron') {
      const w = findWord(topic);
      return w && w.respelling ? `"${cap(w.word)}" is pronounced ${w.respelling}. Tap Speak in the Pronunciation guide to hear it.` : `I don't have a pronunciation guide for "${topic}" offline yet.`;
    }
    const idiom = findPhrase(topic, IDIOMS) || findPhrase(topic, PHRASES);
    const w = findWord(topic);
    if (kind === 'meaning') {
      if (idiom) return `${cap(idiom[0])} means ${idiom[1]}. For example, ${lowerFirst(idiom[2])}`;
      if (w) return `${cap(w.word)} means ${w.meaning}.` + (w.example ? ` For example, ${w.example}` : '');
      return `I don't have "${topic}" in my offline dictionary yet. Reconnect to the internet for a full answer, or add it under Offline tools → Knowledge search.`;
    }
    // kind === 'info'
    if (idiom) return `${cap(idiom[0])} means ${idiom[1]}. For example, ${lowerFirst(idiom[2])}`;
    const topicHit = searchTopics(topic);
    if (topicHit) return topicHit.text;
    if (w) return `${cap(w.word)} means ${w.meaning}.` + (w.example ? ` For example, ${w.example}` : '');
    return null; // let the existing offline replies handle it
  }
  function allTopics() { const seen = new Set(); return [...TOPICS.map(([title, text, kw]) => ({ title, text, kw })), ...ENCYCLOPEDIA, ...pack().topics].filter(x => { const k = norm(x.title); if (!k || seen.has(k)) return false; seen.add(k); return true; }); }
  window.daxKnowledge = { answerFor, searchTopics, findWord, allTopics: () => [...TOPICS.map(([title, text, kw]) => ({ title, text, kw })), ...ENCYCLOPEDIA, ...pack().topics] };


  // ---------- Natural conversation and jokes (offline) ----------
  const CHAT = {
    'hi': 'Hey! How are you?', 'hey': 'Hey! How are you?', 'hello': 'Hello! What\'s up?',
    'how are you': 'I\'m doing great! How about you?', 'how are you doing': 'I\'m doing great! How about you?',
    'good morning': 'Good morning! Hope you\'re having a great day.',
    'whats up': 'Not much! What are we talking about today?', 'what s up': 'Not much! What are we talking about today?', 'sup': 'Not much! What are we talking about today?',
    'im bored': 'Want to play a mini game or hear a joke?', 'i m bored': 'Want to play a mini game or hear a joke?', 'i am bored': 'Want to play a mini game or hear a joke?',
    'thank you': 'You\'re welcome!', 'thanks': 'You\'re welcome!', 'thank you very much': 'You\'re welcome!',
    'bye': 'See you later!', 'goodbye': 'See you later!', 'see you': 'See you later!'
  };
  const JOKES = {
    knock: [
      'Knock knock. Who\'s there? Lettuce. Lettuce who? Lettuce in, it\'s cold out here!',
      'Knock knock. Who\'s there? Interrupting cow. Interrupting cow w— MOO!',
      'Knock knock. Who\'s there? Boo. Boo who? Don\'t cry, it\'s only a joke!',
      'Knock knock. Who\'s there? Orange. Orange who? Orange you glad I didn\'t say banana?',
      "Knock knock. Who's there? Tank. Tank who? You're welcome!",
      "Knock knock. Who's there? Olive. Olive who? Olive you and I hope you have a great day!",
      "Knock knock. Who's there? Nobel. Nobel who? No-bel, so I knocked!",
      "Knock knock. Who's there? Atch. Atch who? Bless you!"
    ],
    dad: [
      'I\'m reading a book about anti-gravity. It\'s impossible to put down.',
      'Why did the scarecrow win an award? Because he was outstanding in his field.',
      'I used to hate facial hair, but then it grew on me.',
      'What do you call a fake noodle? An impasta.',
      'Why don\'t eggs tell jokes? They\'d crack each other up.',
      "Why did the bicycle fall over? It was two-tired.",
      "I only know 25 letters of the alphabet. I don't know y.",
      "What do you call cheese that isn't yours? Nacho cheese.",
      "Why did the cookie visit the doctor? It was feeling crummy.",
      "I asked my dog what's two minus two. He said nothing.",
      "Why did the tomato blush? It saw the salad dressing.",
      "What do you call a bear with no teeth? A gummy bear.",
      "I used to be a baker, but I couldn't make enough dough."
    ],
    science: [
      'Why can\'t you trust an atom? Because they make up everything.',
      'Why did the physicist break up with the biologist? There was no chemistry.',
      'What do you call a sleeping dinosaur? A dino-snore.',
      'Why did the Sun go to school? To get brighter.',
      "Why are chemists excellent at solving problems? They have all the solutions.",
      "What did one ion say to the other? I've got my ion you.",
      "Why did the mushroom get invited to every party? Because he was a fungi.",
      "What is a space book's favourite subject? Comet-ary.",
      "Why did the plant go to the maths lesson? To improve its square roots."
    ],
    school: [
      'Why was the maths book sad? It had too many problems.',
      'Why was the pencil so popular? It always made a point.',
      'Why did the student bring a ladder to school? Because the classes were high level.',
      'Why did the student eat his homework? Because the teacher said it was a piece of cake.',
      "Why did the music teacher need a ladder? To reach the high notes.",
      "Why did the notebook go to the principal? It had too many issues.",
      "What is a teacher's favourite nation? Expla-nation.",
      "Why did the student do homework on an airplane? They wanted a higher education.",
      "Why was the classroom full of clocks? It was time for learning."
    ],
    riddle: [
      ['What has keys but cannot open locks?', 'A piano.'],
      ['What gets wetter the more it dries?', 'A towel.'],
      ['What has to be broken before you can use it?', 'An egg.'],
      ['What has a head and a tail but no body?', 'A coin.'],
      ['What can you catch but not throw?', 'A cold.'],
      ["What has many teeth but cannot bite?", "A comb."],
      ["What has one eye but cannot see?", "A needle."],
      ["What goes up but never comes down?", "Your age."],
      ["What has a neck but no head?", "A bottle."],
      ["What can travel around the world while staying in one corner?", "A stamp."],
      ["What has hands but cannot clap?", "A clock."],
      ["What begins with T, ends with T, and has T inside?", "A teapot."]
    ],
    fact: [
      'Octopuses have three hearts.',
      'Honey does not spoil. Edible honey has been found in ancient Egyptian tombs.',
      'Bananas are berries, but strawberries are not.',
      'A group of flamingos is called a flamboyance.',
      'Sharks were around before trees appeared on Earth.',
      'Wombats produce cube-shaped droppings.',
      'Your heart beats about 100,000 times a day.',
      "A day on Venus is longer than its year.",
      "Some bamboo can grow more than 30 centimetres in a day.",
      "A group of owls is sometimes called a parliament.",
      "The fingerprints of koalas are very similar to human fingerprints.",
      "The Pacific Ocean is the largest ocean on Earth.",
      "A lightning bolt can heat the air around it very quickly.",
      "Butterflies taste using sensors on their feet.",
      "The human body has 206 bones in most adults."
    ]
  };
  const CATS = { knock: 'Knock-knock jokes', dad: 'Dad jokes', science: 'Science jokes', school: 'School jokes', riddle: 'Riddles', fact: 'Funny facts' };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function jokeText(cat) {
    if (cat === 'any') { const all = [...JOKES.knock, ...JOKES.dad, ...JOKES.science, ...JOKES.school, ...JOKES.fact]; return pick(all); }
    if (cat === 'riddle') { const r = pick(JOKES.riddle); return `${r[0]}\n\n(Tap "More jokes" for another, or ask "answer" to see the answer.)`; }
    return pick(JOKES[cat]);
  }
  let lastRiddle = null;
  function chatReply(raw) {
    const t = norm(raw).replace(/[?!.]+$/, '').replace(/'/g, '').replace(/\s+/g, ' ').trim();
    if (CHAT[t]) return CHAT[t];
    if (/^(answer|the answer|what is the answer)$/.test(t) && lastRiddle) return `The answer is: ${lastRiddle}`;
    if (/^(tell me a joke|tell me another joke|joke|a joke|make me laugh|random joke)$/.test(t)) return jokeText('any');
    if (/^(knock knock|knock knock joke)/.test(t)) return jokeText('knock');
    if (/^(dad joke|dad jokes)$/.test(t)) return jokeText('dad');
    if (/^(science joke|science jokes)$/.test(t)) return jokeText('science');
    if (/^(school joke|school jokes)$/.test(t)) return jokeText('school');
    if (/^(riddle|riddles|tell me a riddle|give me a riddle)$/.test(t)) { const r = pick(JOKES.riddle); lastRiddle = r[1]; return `${r[0]}\n\n(Ask "answer" to see the answer.)`; }
    if (/^(funny fact|fun fact|tell me a fun fact|tell me a funny fact)$/.test(t)) return pick(JOKES.fact);
    if (/^(i want to hear|i want|can i hear|can i have|give me|i d like|i would like)( to hear)? (a|another|some) jokes?( please)?$/.test(t)) return jokeText('any');
    if (/^(i want to play|i d like to play|lets play|let s play|can i play|play)?( a| some| the)? (mini )?games?( please)?$/.test(t) || /^i want to play (a )?(mini )?game/.test(t) || /^(open|show) (the )?(mini )?arcade$/.test(t)) {
      setTimeout(() => { if (window.daxArcade) window.daxArcade.open(); }, 900);
      return 'Opening Dax Mini Arcade. Pick a game and play, no Wi-Fi needed.';
    }
    return null;
  }

  // Connect to Offline Dax chat: knowledge is checked first, then the existing offline replies.
  const originalReply = window.daxOfflineReply;
  if (typeof originalReply === 'function') {
    window.daxOfflineReply = function (raw, hasAttachment, history) {
      if (!hasAttachment) { try { const c = chatReply(raw); if (c) return c; const a = answerFor(raw); if (a) return a; } catch { } }
      return originalReply(raw, hasAttachment, history);
    };
  }

  // Shared speech: read text aloud and listen for a spoken word (uses the browser's built-in voices).
  const LANG_CODES = { en: 'en-GB', es: 'es-ES', fr: 'fr-FR', de: 'de-DE', hi: 'hi-IN', it: 'it-IT', pt: 'pt-PT', fj: 'en-GB' };
  window.daxSpeech = {
    codeFor: c => LANG_CODES[String(c || '').toLowerCase()] || 'en-GB',
    speak(text, lang) {
      if (!('speechSynthesis' in window)) { alert('Speech is not supported on this device.'); return; }
      speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = lang || 'en-GB'; u.rate = 0.85; speechSynthesis.speak(u);
    },
    listen(lang, onText, onErr) {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) { onErr('Speech recognition is not supported in this browser.'); return null; }
      const r = new SR(); r.lang = lang || 'en-GB'; r.interimResults = false; r.maxAlternatives = 3;
      r.onresult = e => onText([...e.results[0]].map(a => a.transcript));
      r.onerror = e => onErr(e.error === 'no-speech' ? 'I did not hear anything. Try again.' : `Could not listen (${e.error}).`);
      try { r.start(); } catch { onErr('Could not start the microphone.'); return null; }
      return r;
    },
    matches(heard, target) {
      const clean = x => String(x || '').toLowerCase().replace(/[^\p{L} ]/gu, '').replace(/\s+/g, ' ').trim();
      return heard.some(h => clean(h) === clean(target));
    }
  };

  // ---------- Tool menu ----------
  const TOOLS = [
    ['vocab', '📖', 'English vocabulary', 'Words, meanings and examples'],
    ['phrases', '💬', 'Common phrases', 'Useful everyday phrases'],
    ['pron', '🔤', 'Pronunciation guide', 'How to say words, with speak'],
    ['idioms', '🎭', 'Idioms & expressions', 'What common sayings mean'],
    ['jokes', '😂', 'Joke centre', 'Jokes, riddles and funny facts'],
    ['knowledge', '🧠', 'Knowledge search', 'Encyclopedia and dictionary']
  ];
  const HELP = {
    vocab: ['Type a word, or leave the box empty to browse.', 'Read the meaning and example.', 'Tap Speak to hear the word.'],
    phrases: ['Browse common everyday phrases.', 'Search for a phrase, then read what it means.'],
    pron: ['Type a word to see how to say it.', 'Tap Speak to hear it on your device.', 'Read the tips below for tricky sounds.'],
    idioms: ['Search for an idiom or browse the list.', 'Read the meaning and an example.'],
    jokes: ['Pick a joke type, or tap Random joke.', 'Tap More jokes for another one. Riddles show the answer when you tap Show answer.', 'Ask Dax "tell me a joke" in the chat any time.'],
    fulldict: ['Type a word to find its meaning and an example.', 'Leave the box empty to browse the first words in A to Z order.', 'Tap Speak to hear the word and its meaning.'],
    encyc: ['Browse the full list of offline topics, or type to filter them.', 'Tap a topic to read its entry.', 'Ask Dax about any topic in this list in the chat, with Wi-Fi off.'],
    knowledge: ['Type a topic such as gravity, volcano or Fiji.', 'Import a knowledge pack (JSON file) to add more entries. Packs stay on this device.']
  };
  const helpBox = id => `<details class="tool-help" open><summary>How to use</summary><ol>${HELP[id].map(s => `<li>${esc(s)}</li>`).join('')}</ol><p class="tool-help-note">✔ Works with no internet. Your data stays on this device.</p></details>`;
  const speakBtn = t => `<button type="button" data-speak="${esc(t)}">🔊 Speak</button>`;

  function listHtml(items, render) { return items.length ? items.map(render).join('') : '<p>No matches. Try a different word.</p>'; }
  function render(id) {
    const w = $('offlineToolWorkspace'); if (!w) return;
    const shell = (title, body) => { w.innerHTML = `<h3>${title}</h3>${helpBox(id)}${body}`; };
    if (id === 'vocab') {
      shell('English vocabulary', `<input id="lgQ" type="search" placeholder="Search words"><div id="lgList" class="tool-result"></div>`);
      const all = [...VOCAB.map(v => ({ word: v[0], pos: v[1], meaning: v[2], example: v[3], respelling: v[4] })), ...pack().words];
      const draw = () => { const q = norm($('lgQ').value); $('lgList').innerHTML = listHtml(all.filter(x => !q || norm(x.word + ' ' + x.meaning).includes(q)), x => `<p><b>${esc(cap(x.word))}</b>${x.pos ? ` <i>(${esc(x.pos)})</i>` : ''} <span>${esc(x.respelling || '')}</span><br>${esc(cap(x.meaning))}.${x.example ? `<br><i>${esc(cap(x.example))}</i>` : ''}<br>${speakBtn(x.word)}</p>`); };
      $('lgQ').oninput = draw; draw();
    }
    if (id === 'phrases' || id === 'idioms') {
      const list = (id === 'phrases' ? PHRASES : IDIOMS).concat(pack()[id === 'phrases' ? 'phrases' : 'idioms'].map(x => [x.phrase || x.idiom || x.text, x.meaning, x.example || '']));
      shell(id === 'phrases' ? 'Common phrases' : 'Idioms & expressions', `<input id="lgQ" type="search" placeholder="Search"><div id="lgList" class="tool-result"></div>`);
      const draw = () => { const q = norm($('lgQ').value); $('lgList').innerHTML = listHtml(list.filter(x => !q || norm(x[0] + ' ' + x[1]).includes(q)), x => `<p><b>${esc(cap(x[0]))}</b><br>${esc(cap(x[1]))}.${x[2] ? `<br><i>${esc(cap(x[2]))}</i>` : ''}<br>${speakBtn(x[0])}</p>`); };
      $('lgQ').oninput = draw; draw();
    }
    if (id === 'pron') {
      shell('Pronunciation guide', `<input id="lgQ" type="search" placeholder="Type a word"><div id="lgList" class="tool-result"></div><h4>Tips</h4><ul><li>Stressed syllables are in CAPITALS, for example <b>ih-NOR-mus</b>.</li><li>Say each part slowly, then join them together.</li><li>Many English words have silent letters, such as the k in "knife".</li></ul>`);
      const draw = () => { const q = norm($('lgQ').value); const hits = VOCAB.filter(v => !q || v[0].startsWith(q)).slice(0, 25); $('lgList').innerHTML = listHtml(hits, v => `<p><b>${esc(cap(v[0]))}</b> → <span>${esc(v[4])}</span> ${speakBtn(v[0])}</p>`); };
      $('lgQ').oninput = draw; draw();
    }
    if (id === 'jokes') {
      shell('Joke centre', `<div class="hub-row">${Object.entries(CATS).map(([k, v]) => `<button type="button" data-jk="${k}">${esc(v)}</button>`).join('')}<button type="button" data-jk="any">Random jokes</button></div>
        <div id="lgList" class="tool-result">Tap a joke type to start.</div><div class="tool-actions"><button type="button" id="lgMore">More jokes</button><button type="button" id="lgShow">Show answer</button></div>`);
      let cat = 'any', ans = null;
      const show = () => { const r = cat === 'riddle' ? pick(JOKES.riddle) : null; if (r) { ans = r[1]; $('lgList').textContent = r[0]; } else { ans = null; $('lgList').textContent = jokeText(cat); } };
      w.querySelectorAll('[data-jk]').forEach(b => b.onclick = () => { cat = b.dataset.jk; show(); });
      $('lgMore').onclick = () => { if (cat === 'riddle' && ans) { ans = null; } show(); };
      $('lgShow').onclick = () => { $('lgList').textContent = ans ? `Answer: ${ans}` : 'Pick Riddles first, then tap Show answer.'; };
    }
    // The full Dictionary and Encyclopedia have one canonical browser in offline-tools.js.
    // Legacy IDs open that same list rather than rendering a second independent copy.
    if (id === 'fulldict' || id === 'encyc') {
      const launcher = document.getElementById('offlineToolsBtn');
      if (launcher) {
        launcher.click();
        const canonical = document.querySelector(`#offlineToolsPanel [data-tool="${id === 'fulldict' ? 'dict' : 'ency'}"]`);
        canonical?.click();
      }
      return;
    }
    if (id === 'knowledge') {
      const p = pack();
      shell('Knowledge search', `<input id="lgQ" type="search" placeholder="Ask about a topic or word"><button type="button" id="lgGo">Search</button><div id="lgResult" class="tool-result"></div>
        <h4>Knowledge packs</h4><p>Built-in: ${TOPICS.length + ENCYCLOPEDIA.length} topics and ${VOCAB.length + DICT.length} words. Built-in pack: ${ENCYCLOPEDIA.length} more topics. Imported: ${p.topics.length} topics, ${p.words.length} words, ${p.phrases.length + p.idioms.length} phrases and idioms.</p>
        <p>A pack is a JSON file: {"topics":[{"title","text","keywords"}],"words":[{"word","meaning","example","respelling"}],"phrases":[{"phrase","meaning","example"}],"idioms":[{"idiom","meaning","example"}]}</p>
        <input id="lgPack" type="file" accept=".json,application/json"><button type="button" id="lgClearPack">Remove imported packs</button><div id="lgPackMsg" class="tool-result"></div>`);
      const go = () => { const q = $('lgQ').value.trim(); if (!q) return; const a = answerFor('what is ' + q) || answerFor('what does ' + q + ' mean') || searchTopics(q)?.text; $('lgResult').textContent = a || `I don't have "${q}" stored offline yet. Reconnect to the internet for a full answer, or import a knowledge pack.`; };
      $('lgGo').onclick = go; $('lgQ').onkeydown = e => { if (e.key === 'Enter') go(); };
      $('lgPack').onchange = async e => {
        const f = e.target.files[0]; if (!f) return;
        try {
          const data = JSON.parse(await f.text());
          const next = { words: [...p.words, ...(data.words || []).filter(x => x.word && x.meaning)], topics: [...p.topics, ...(data.topics || []).filter(x => x.title && x.text).map(x => ({ title: x.title, text: x.text, kw: x.keywords || '' }))], phrases: [...p.phrases, ...(data.phrases || [])], idioms: [...p.idioms, ...(data.idioms || [])] };
          if (savePack(next)) $('lgPackMsg').textContent = `Imported ${f.name}. Search again to use it.`;
        } catch { $('lgPackMsg').textContent = 'This file is not a valid knowledge pack (it must be JSON).'; }
      };
      $('lgClearPack').onclick = () => { localStorage.removeItem(PACK_KEY); $('lgPackMsg').textContent = 'Imported packs removed. Built-in entries are still here.'; };
    }
    bindSpeak(w);
  }
  function bindSpeak(w) {
    w.addEventListener('click', e => {
      const b = e.target.closest('[data-speak]'); if (!b) return;
      if (!('speechSynthesis' in window)) { alert('Speech is not supported on this device.'); return; }
      speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(b.dataset.speak); u.lang = 'en-GB'; speechSynthesis.speak(u);
    });
  }

  function installTools() {
    const panel = $('offlineToolsPanel'); if (!panel || panel.dataset.langInstalled) return;
    panel.dataset.langInstalled = '1';
    const grid = panel.querySelector('.offline-tool-grid'); if (!grid) return;
    TOOLS.forEach(([id, emoji, name, desc]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.langTool = id; b.innerHTML = `${emoji}<b>${name}</b><small>${desc}</small>`; grid.append(b); });
    grid.addEventListener('click', e => { const b = e.target.closest('[data-lang-tool]'); if (b) render(b.dataset.langTool); });
  }
  new MutationObserver(installTools).observe(document.body, { childList: true, subtree: true });
})();
