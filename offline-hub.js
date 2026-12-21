// Dax AI V9 Offline Hub: connects the Offline tools menu to the real tool functions.
// Adds instructions for every tool, "Copy" / "Send to chat" buttons, a real image tool,
// an offline phrasebook translator, a bigger dictionary, better practice tests and on-device voice typing.
// Everything runs in the browser and saves to this device only. No internet or server is needed.
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || JSON.stringify(d)); } catch { return d; } };
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { alert('Device storage is full. Delete something and try again.'); return false; } };
  const DOC_KEY = 'dax_offline_documents_v1', WORD_KEY = 'dax_hub_words_v1';

  // ---------- Instructions for every tool ----------
  const FULL = 'Works with no internet. Your data stays on this device.';
  const HELP = {
    docs: { steps: ['Tap “Choose file” and pick a .txt, .md or .csv file.', 'The text is saved on this device.', 'Type a word or phrase in the question box and tap the button to find matching passages.'], note: FULL + ' PDF and Word files are not supported offline.' },
    dict: { steps: ['Type a word and tap “Look up”.', 'No result? Add the word with your own definition in “Add your own word” below.', 'Your words are saved and found first next time.'], note: FULL },
    notes: { steps: ['First save a document in the Documents tool.', 'Choose it from the list.', 'Tap “Generate notes” to get a numbered summary of its key sentences.'], note: FULL },
    quiz: { steps: ['First save a document in the Documents tool.', 'Choose it and tap “Create 5 questions”.', 'Fill in the missing word for each question, then tap “Show answers” to check.'], note: FULL },
    chats: { steps: ['Type a word you remember from an old chat.', 'Tap “Search chats” to see matching messages saved on this device.'], note: FULL },
    write: { steps: ['Paste your writing.', 'Tap “Correct common spelling” to fix frequent mistakes.', 'Use “Send to chat” to continue with the corrected text.'], note: FULL + ' Only a small list of common spelling mistakes is checked.' },
    ency: { steps: ['Type a topic such as Earth, water or plants.', 'Tap “Search” to browse the A–Z library in small pages.', 'Open a result to read its description, key characteristics and history/background.'], note: FULL + ' Historical details are only stated when present in the stored topic record; missing timelines are clearly identified.' },
    voice: { steps: ['Tap “Start listening” and allow the microphone.', 'Speak clearly. Your words appear below.', 'Tap “Send to chat” to put them in the message box.'], note: 'Offline speech works only if your browser has an on-device language pack (Chrome on Android/desktop). Otherwise it needs internet.' },
    read: { steps: ['Paste text, or tap “Paste last Dax answer”.', 'Tap “Read aloud”. Tap “Stop” to stop.'], note: 'Uses voices already installed on your device, so it works offline on most phones and computers.' },
    files: { steps: ['See every text document saved on this device.', 'Tap “Delete” to remove one and free up space.'], note: FULL },
    code: { steps: ['Paste a short code snippet.', 'Tap “Explain basic structure” for counts of functions, loops and conditions.'], note: FULL + ' This is a structure scan, not an AI code review.' },
    image: { steps: ['Tap “Choose file” and pick a picture from your device.', 'See its size and main colours.', 'Use the sliders and buttons to brighten, make black & white, invert or rotate it.', 'Tap “Download PNG” to save the edited picture.'], note: FULL + ' It edits and measures pictures. Describing what is in a photo needs an AI model, which is not bundled.' },
    translate: { steps: ['Pick a language and a direction.', 'Type a word or short phrase and tap “Translate”.', 'Tap “Show all phrases” to browse the whole phrasebook.'], note: FULL + ' This is a built-in phrasebook for common words and phrases, not full sentence translation.' },
    calc: { steps: ['Type a sum such as sqrt(81) + 5^2.', 'Tap “Calculate”. Past answers appear in the history.'], note: FULL },
    converter: { steps: ['Pick a category (length, mass, temperature…).', 'Enter a number, choose the “from” and “to” units, then tap Convert.'], note: FULL },
    calendar: { steps: ['Pick a date and type a plan (homework, exam, reminder).', 'Tap “Add plan”. Plans are sorted by date. Tap Delete to remove one.'], note: FULL },
    timer: { steps: ['Alarm: pick a time and tap “Set alarm”.', 'Countdown: enter seconds and tap Start.', 'Stopwatch: tap Start, Stop or Reset.'], note: 'Keep Dax open: browsers pause timers when the page is closed.' },
    clipboard: { steps: ['Copy text anywhere inside Dax and it is saved here.', 'Tap “Read clipboard” to add what you copied elsewhere.', 'Tap “Copy” beside an item to copy it again.'], note: 'Your browser may ask for clipboard permission.' },
    favourites: { steps: ['Type a title and paste an answer (or tap “Paste last Dax answer”).', 'Tap “Save answer” to keep it.'], note: FULL },
    textnotes: { steps: ['Paste any text, or tap “Paste last Dax answer”.', 'Tap “Organise notes” for a numbered list.', 'Tap “Save notes” to keep them for Notes search.'], note: FULL },
    notesearch: { steps: ['Type a word from a saved note.', 'Tap “Search notes”. Leave it empty to list all notes.'], note: FULL },
    progress: { steps: ['Type a study goal and tap “Add goal”.', 'Tick the box when it is done.'], note: FULL },
    formulas: { steps: ['Type a topic such as circle, speed or force.', 'Tap “Search” to see matching formulas.'], note: FULL },
    answerlibrary: { steps: ['Paste an answer you want to keep and give it a title.', 'Tap “Save answer”.', 'Use the search box to find it later, even with no internet.'], note: FULL },
    homework: { steps: ['Type a sum such as 25% of 80 or 12 x 7.', 'Or ask for a saved topic: area, volume, fractions, percentages, algebra.', 'Tap “Get help”.'], note: FULL + ' It is not a full AI model.' },
    flashcards: { steps: ['Type a question and an answer, then tap “Add flashcard”.', 'Tap “Review a card”, think of the answer, then tap “Reveal answer”.'], note: FULL }
  };

  const TOOL_LABELS = { image: ['🖼️', 'Image tools', 'Edit, colours and size info'], translate: ['🌐', 'Translation', 'Offline phrasebook'] };

  // ---------- Panel setup: status, search box, general instructions ----------
  let current = '';
  function setupPanel(panel) {
    if (panel.dataset.hub) return;
    panel.dataset.hub = '1';
    for (const [id, [emoji, name, desc]] of Object.entries(TOOL_LABELS)) {
      const b = panel.querySelector(`[data-tool="${id}"]`);
      if (b) b.innerHTML = `${emoji}<b>${name}</b><small>${desc}</small>`;
    }
    const head = panel.querySelector('.offline-tools-head');
    head.insertAdjacentHTML('afterend', `
      <div class="hub-bar"><span class="hub-status" id="hubStatus"></span><input id="hubFilter" type="search" placeholder="Find a tool…" aria-label="Find a tool"></div>
      <details class="tool-help hub-intro"><summary>How the Offline tools menu works</summary>
        <ol><li>Tap a tool to open it. Its steps appear at the top.</li><li>Results can be copied or sent straight into the chat with the buttons under each tool.</li><li>Everything is saved on this device only, so it keeps working with no Wi-Fi or server.</li><li>Clearing your browser data removes saved documents, notes and cards.</li></ol></details>`);
    const upd = () => { const s = $('hubStatus'); if (s) s.textContent = navigator.onLine ? '● Online · every tool still runs on this device' : '● Offline · all tools keep working'; };
    upd(); addEventListener('online', upd); addEventListener('offline', upd);
    $('hubFilter').addEventListener('input', e => {
      const q = e.target.value.toLowerCase().trim();
      panel.querySelectorAll('.offline-tool-grid button').forEach(b => { b.style.display = !q || b.textContent.toLowerCase().includes(q) ? '' : 'none'; });
    });
    panel.addEventListener('click', e => {
      const b = e.target.closest('.offline-tool-grid [data-tool], .offline-tool-grid [data-extra-tool]');
      if (b) current = b.dataset.tool || b.dataset.extraTool;
    }, true);
    const w = $('offlineToolWorkspace');
    new MutationObserver(() => decorate(current)).observe(w, { childList: true });
    const style = document.createElement('style');
    style.textContent = `.hub-bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:12px 0 6px}.hub-status{font-size:12px;color:#a5a3b8}
    #hubFilter{flex:1;min-width:140px;padding:9px 12px;background:#10101b;border:1px solid #2d2b42;border-radius:12px;color:#f5f3ff}
    .tool-help{margin:10px 0;padding:10px 14px;background:#11111d;border:1px solid #29283d;border-radius:13px;color:#e9e6f6;font-size:14px}.tool-help summary{cursor:pointer;font-weight:600}
    .tool-help ol{margin:8px 0 4px 20px;padding:0}.tool-help li{margin:3px 0}.tool-help-note{margin:8px 0 2px;font-size:12px;color:#a5a3b8}
    .tool-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:14px;padding-top:12px;border-top:1px solid #ffffff14}.tool-actions .hub-msg{font-size:12px;color:#a5a3b8}
    .hub-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0}.hub-row label{font-size:13px;display:flex;gap:6px;align-items:center}
    .hub-swatches{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.hub-swatch{width:54px;height:54px;border-radius:10px;border:1px solid #ffffff30;font-size:9px;display:flex;align-items:flex-end;justify-content:center;padding:2px}
    #hubImgCanvas{max-width:100%;height:auto;border-radius:12px;margin-top:8px}`;
    document.head.append(style);
  }
  new MutationObserver(() => { const p = $('offlineToolsPanel'); if (p) setupPanel(p); }).observe(document.body, { childList: true });

  // ---------- Decorate each opened tool ----------
  function decorate(id) {
    const w = $('offlineToolWorkspace');
    if (!w || !id || w.querySelector('.tool-help') || w.querySelector('.tool-actions')) return;
    if (id === 'image') imageTool(w);
    if (id === 'translate') translateTool(w);
    const h = w.querySelector('h3'), help = HELP[id];
    if (!h || !help) return;
    h.insertAdjacentHTML('afterend', `<details class="tool-help" open><summary>How to use</summary><ol>${help.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><p class="tool-help-note">${/internet|device support/i.test(help.note) && !/^Works/.test(help.note) ? '⚠ ' : '✔ '}${esc(help.note)}</p></details>`);
    // Full Dictionary is loaded from /dictionary.json by offline-tools.js.
    if (id === 'quiz') quizTool();
    if (id === 'voice') voiceTool();
    if (id === 'homework') homeworkTool();
    addPasteLast(w, id);
    addActions(w, id);
  }

  // Buttons: copy the result, or send it into the chat message box.
  function resultText(w) {
    for (const el of w.querySelectorAll('.tool-result')) { const t = el.innerText.trim(); if (t && !/^(No |Choose|Create a card|Copy text|Ready$)/.test(t)) return t; }
    const ta = w.querySelector('#readText'); return ta ? ta.value.trim() : '';
  }
  function addActions(w, id) {
    if (['files', 'timer', 'progress', 'calendar'].includes(id)) return;
    w.insertAdjacentHTML('beforeend', '<div class="tool-actions"><button type="button" data-hub="copy">Copy result</button><button type="button" data-hub="send">Send to chat</button><span class="hub-msg" role="status"></span></div>');
    const bar = w.querySelector('.tool-actions'), msg = bar.querySelector('.hub-msg');
    bar.addEventListener('click', async e => {
      const b = e.target.closest('[data-hub]'); if (!b) return;
      const t = resultText(w);
      if (!t) { msg.textContent = 'Nothing to use yet. Run the tool first.'; return; }
      if (b.dataset.hub === 'copy') {
        try { await navigator.clipboard.writeText(t); msg.textContent = 'Copied.'; }
        catch { const ta = document.createElement('textarea'); ta.value = t; document.body.append(ta); ta.select(); try { document.execCommand('copy'); msg.textContent = 'Copied.'; } catch { msg.textContent = 'Copy is blocked by your browser.'; } ta.remove(); }
      } else {
        const m = $('message'); if (!m) return;
        m.value = t; m.dispatchEvent(new Event('input', { bubbles: true }));
        $('offlineToolsPanel').hidden = true; m.focus();
      }
    });
  }
  const PASTE_TARGET = { read: 'readText', write: 'writingInput', textnotes: 'v7rawNotes', favourites: 'v7favText', answerlibrary: 'v7answerBody', code: 'codeInput', translate: 'hubTrIn' };
  function addPasteLast(w, id) {
    const ta = $(PASTE_TARGET[id] || ''); if (!ta) return;
    ta.insertAdjacentHTML('beforebegin', '<button type="button" class="hub-paste">Paste last Dax answer</button>');
    w.querySelector('.hub-paste').onclick = () => { const a = [...document.querySelectorAll('.answer')].pop(); if (a) { ta.value = a.innerText.trim(); ta.dispatchEvent(new Event('input')); } else alert('There is no Dax answer in this chat yet.'); };
  }

  // ---------- Dictionary: bigger word list + your own words ----------
  const D = (d, s = '', a = '') => [d, s, a];
  const EXTRA = {
    noun: D('A word that names a person, place, thing or idea.', 'naming word'), verb: D('A word that shows an action or a state of being.', 'doing word'), adjective: D('A word that describes a noun.', 'describing word'), adverb: D('A word that tells how, when or where something happens.'), pronoun: D('A word used instead of a noun, such as he, she or it.'), preposition: D('A word that shows position or relationship, such as on, under or between.'), conjunction: D('A joining word such as and, but or because.'), sentence: D('A group of words that expresses a complete thought.'), paragraph: D('A group of sentences about one main idea.'), vowel: D('The letters a, e, i, o and u.', '', 'consonant'), consonant: D('A letter that is not a vowel.', '', 'vowel'), syllable: D('A single beat of sound in a word.'), prefix: D('Letters added to the start of a word to change its meaning.', '', 'suffix'), suffix: D('Letters added to the end of a word to change its meaning.', '', 'prefix'), metaphor: D('Describing something as if it is something else, without using like or as.'), simile: D('Comparing two things using like or as.'), theme: D('The main message or big idea of a story.'), plot: D('The order of events in a story.', 'storyline'), setting: D('Where and when a story takes place.'), fact: D('Something that can be proved true.', 'truth', 'opinion'), opinion: D('What a person thinks or feels, which cannot be proved.', 'view, belief', 'fact'),
    decimal: D('A number with a decimal point, such as 0.75.'), percentage: D('A number out of 100, written with the % sign.'), ratio: D('A comparison of two amounts, such as 2:3.'), mean: D('The average: add all the numbers, then divide by how many there are.', 'average'), median: D('The middle number when values are in order.'), mode: D('The value that appears most often.'), range: D('The difference between the biggest and smallest value.'), perimeter: D('The distance around the outside of a shape.'), volume: D('The amount of space inside a 3D shape.'), angle: D('The amount of turn between two lines that meet at a point.'), triangle: D('A shape with three straight sides.'), rectangle: D('A shape with four sides and four right angles.'), circle: D('A round shape where every point is the same distance from the centre.'), prime: D('A number greater than 1 that only divides by 1 and itself.', '', 'composite'), factor: D('A number that divides exactly into another number.'), multiple: D('A number in the times table of another number.'), integer: D('A whole number, which can be positive, negative or zero.'), equation: D('A statement that two things are equal, using an equals sign.'), variable: D('A letter or symbol that stands for a number that can change.'), probability: D('How likely it is that something will happen.', 'chance, likelihood'), symmetry: D('When one half of a shape is a mirror image of the other half.'), parallel: D('Lines that stay the same distance apart and never meet.', '', 'perpendicular'), perpendicular: D('Lines that meet at a right angle.', '', 'parallel'),
    cell: D('The smallest living unit of a plant or animal.'), atom: D('The tiny building block of all matter.'), molecule: D('Two or more atoms joined together.'), element: D('A substance made of only one type of atom.'), compound: D('A substance made of two or more elements joined together.'), mixture: D('Two or more substances mixed but not chemically joined.'), solid: D('A state of matter with a fixed shape and volume.', '', 'liquid, gas'), liquid: D('A state of matter that flows and takes the shape of its container.', '', 'solid'), gas: D('A state of matter that spreads out to fill any space.'), energy: D('The ability to do work or make something happen.'), force: D('A push or a pull.'), gravity: D('The force that pulls objects towards each other, such as towards the Earth.'), friction: D('A force that slows things down when surfaces rub together.'), evaporation: D('When a liquid changes into a gas.', '', 'condensation'), condensation: D('When a gas cools and changes into a liquid.', '', 'evaporation'), ecosystem: D('A community of living things and their environment.'), habitat: D('The natural home of a plant or animal.'), producer: D('A living thing that makes its own food, such as a plant.', '', 'consumer'), consumer: D('A living thing that eats other living things for energy.', '', 'producer'), predator: D('An animal that hunts other animals for food.', 'hunter', 'prey'), prey: D('An animal that is hunted for food.', '', 'predator'), hypothesis: D('An idea you can test with an experiment.'), experiment: D('A test done to find out something or check an idea.'), conclusion: D('What you decide after looking at your results.', 'ending', 'introduction'),
    climate: D('The usual weather in a place over many years.'), weather: D('The conditions of the air at a certain time, such as rain or sunshine.'), continent: D('One of the seven very large areas of land on Earth.'), island: D('Land completely surrounded by water.'), equator: D('The imaginary line around the middle of the Earth.'), population: D('The number of people living in a place.'), culture: D('The customs, beliefs, food and art of a group of people.'), government: D('The group of people who lead and make laws for a country.'), democracy: D('A system where people vote to choose their leaders.'), economy: D('The way a country makes, buys and sells goods and services.'), citizen: D('A person who belongs to a country.'), century: D('A period of 100 years.'), ancient: D('Very old; from a long time ago.', 'old, historic', 'modern'), civilisation: D('A well-organised society with cities, laws and culture.'), pacific: D('The largest ocean on Earth. Also means peaceful.'),
    happy: D('Feeling pleased or joyful.', 'glad, cheerful, joyful', 'sad, unhappy'), sad: D('Feeling unhappy.', 'unhappy, gloomy', 'happy'), big: D('Large in size.', 'large, huge, enormous', 'small, tiny'), small: D('Little in size.', 'little, tiny, minute', 'big, large'), fast: D('Moving quickly.', 'quick, rapid, speedy', 'slow'), slow: D('Not fast.', 'sluggish, gradual', 'fast, quick'), begin: D('To start.', 'start, commence', 'end, finish'), end: D('The last part, or to finish.', 'finish, conclude', 'begin, start'), easy: D('Not difficult.', 'simple, effortless', 'hard, difficult'), difficult: D('Hard to do or understand.', 'hard, challenging', 'easy'), brave: D('Ready to face danger or pain.', 'courageous, bold', 'cowardly'), kind: D('Friendly, generous and caring.', 'caring, gentle', 'cruel, unkind'), important: D('Having great value or meaning.', 'significant, vital', 'trivial'), beautiful: D('Very pleasing to look at.', 'lovely, attractive', 'ugly'), help: D('To make something easier for someone.', 'assist, support', 'hinder'), cat: D('A small furry animal often kept as a pet.', 'feline'), dog: D('A common pet and working animal.', 'canine'), school: D('A place where people learn.'), friend: D('A person you know well and like.', 'companion, mate', 'enemy')
  };
  const myWords = () => load(WORD_KEY, {});
  function dictTool(w) {
    const orig = $('lookupWord').onclick, out = $('dictAnswer');
    const show = (word, d) => { out.textContent = `${word}\nDefinition: ${d[0]}\nSynonyms: ${d[1] || 'Not listed'}\nAntonyms: ${d[2] || 'Not listed'}`; };
    const lookup = () => {
      const word = $('dictWord').value.trim().toLowerCase(); if (!word) { out.textContent = 'Type a word first.'; return; }
      const mine = myWords();
      if (mine[word]) return show(word, [mine[word], '', '']);
      orig();
      if (!/^Word not in/.test(out.textContent)) return;
      if (EXTRA[word]) return show(word, EXTRA[word]);
      const keys = [...Object.keys(mine), ...Object.keys(EXTRA)].filter(k => k.slice(0, 2) === word.slice(0, 2)).slice(0, 6);
      out.textContent = `“${word}” is not in the offline dictionary yet.\nAdd it with your own definition below.` + (keys.length ? `\n\nSimilar words: ${keys.join(', ')}` : '');
    };
    $('lookupWord').onclick = lookup; $('dictWord').onkeydown = e => { if (e.key === 'Enter') lookup(); };
    w.insertAdjacentHTML('beforeend', `<h4>Add your own word</h4><input id="hubWord" placeholder="Word"><textarea id="hubDef" rows="2" placeholder="Your definition"></textarea><button type="button" id="hubSaveWord">Save word</button><div id="hubWordList" class="tool-result"></div>`);
    const draw = () => { const m = myWords(); $('hubWordList').innerHTML = Object.keys(m).sort().map(k => `<p><b>${esc(k)}</b>: ${esc(m[k])} <button type="button" data-hubdelword="${esc(k)}">Delete</button></p>`).join('') || 'No words of your own yet.'; };
    $('hubSaveWord').onclick = () => { const k = $('hubWord').value.trim().toLowerCase(), v = $('hubDef').value.trim(); if (!k || !v) return; const m = myWords(); m[k] = v; if (store(WORD_KEY, m)) { $('hubWord').value = ''; $('hubDef').value = ''; draw(); } };
    $('hubWordList').onclick = e => { const b = e.target.closest('[data-hubdelword]'); if (b) { const m = myWords(); delete m[b.dataset.hubdelword]; store(WORD_KEY, m); draw(); } };
    draw();
  }

  // ---------- Practice test: fill-in-the-blank questions with an answer key ----------
  const STOP = new Set('because between through during before after again against should would could their there these those about which where while being other under until above below further really almost without within'.split(' '));
  function quizTool() {
    $('makeQuiz').onclick = () => {
      const d = load(DOC_KEY, [])[$('quizDoc').value], out = $('quizResult');
      if (!d) { out.textContent = 'Save a document in the Documents tool first.'; return; }
      let s = d.text.split(/(?<=[.!?])\s+/).map(x => x.replace(/\s+/g, ' ').trim()).filter(x => x.length >= 25 && x.length <= 240);
      if (s.length < 5) s = d.text.split(/(?<=[.!?])\s+/).map(x => x.trim()).filter(x => x.length >= 15 && x.length <= 240);
      s = s.sort(() => Math.random() - .5).slice(0, 5);
      const qs = s.map(x => {
        const words = (x.match(/[A-Za-z]{5,}/g) || []).filter(v => !STOP.has(v.toLowerCase())).sort((a, b) => b.length - a.length);
        if (!words.length) return null;
        const ans = words[0];
        return { q: x.replace(ans, '_____'), a: ans };
      }).filter(Boolean);
      if (!qs.length) { out.textContent = 'This document is too short to make questions. Save a longer text.'; return; }
      out.innerHTML = `<ol>${qs.map(x => `<li>${esc(x.q)}</li>`).join('')}</ol><details><summary>Show answers</summary><ol>${qs.map(x => `<li>${esc(x.a)}</li>`).join('')}</ol></details>`;
    };
  }

  // ---------- Voice typing: tries on-device recognition when offline ----------
  function voiceTool() {
    const btn = $('startDictation'); let rec = null;
    btn.onclick = () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition, out = $('voiceResult');
      if (!SR) { out.textContent = 'Speech recognition is not supported by this browser. You can still type your message.'; return; }
      if (rec) { rec.stop(); return; }
      rec = new SR(); rec.lang = navigator.language || 'en-US'; rec.interimResults = true;
      try { if (!navigator.onLine) rec.processLocally = true; } catch { }
      rec.onresult = e => { out.textContent = [...e.results].map(r => r[0].transcript).join(' '); };
      rec.onerror = e => { out.textContent = `Could not listen (${e.error}).` + (!navigator.onLine ? ' Offline speech needs an on-device language pack for your language in your browser or phone settings.' : ''); };
      rec.onend = () => { rec = null; btn.textContent = 'Start listening'; };
      try { rec.start(); btn.textContent = 'Stop listening'; out.textContent = 'Listening…'; } catch { rec = null; out.textContent = 'Could not start the microphone.'; }
    };
  }

  // ---------- Homework helper: understand "x", "times", "plus" and so on ----------
  function homeworkTool() {
    const orig = $('v7homeworkSolve').onclick, ta = $('v7homeworkInput');
    $('v7homeworkSolve').onclick = () => {
      const raw = ta.value;
      ta.value = raw.replace(/(\d)\s*[x×]\s*(?=\d)/gi, '$1*').replace(/\b(multiplied by|times)\b/gi, '*').replace(/\bplus\b/gi, '+').replace(/\bminus\b/gi, '-').replace(/\b(divided by|over)\b/gi, '/').replace(/^\s*(what is|what's|calculate|solve)\s+/i, '');
      try { orig(); } finally { ta.value = raw; }
    };
  }

  // ---------- Image tools (all on this device) ----------
  function imageTool(w) {
    w.innerHTML = `<h3>Image tools</h3><input id="hubImgFile" type="file" accept="image/*"><div id="hubImgInfo" class="tool-result">Choose a picture to start.</div>
      <canvas id="hubImgCanvas" hidden></canvas><div id="hubImgPalette" class="hub-swatches"></div>
      <div class="hub-row"><label>Brightness <input id="hubBri" type="range" min="40" max="160" value="100"></label><label>Contrast <input id="hubCon" type="range" min="40" max="160" value="100"></label></div>
      <div class="hub-row"><label><input id="hubGray" type="checkbox"> Black &amp; white</label><label><input id="hubInv" type="checkbox"> Invert</label><button type="button" id="hubRot">Rotate 90°</button><button type="button" id="hubReset">Reset</button><button type="button" id="hubSavePng">Download PNG</button></div>`;
    const cv = $('hubImgCanvas'), ctx = cv.getContext('2d', { willReadFrequently: true });
    let base = null;
    const render = () => {
      if (!base) return;
      cv.width = base.width; cv.height = base.height; ctx.drawImage(base, 0, 0);
      const img = ctx.getImageData(0, 0, cv.width, cv.height), p = img.data;
      const br = $('hubBri').value / 100, ct = $('hubCon').value / 100, gray = $('hubGray').checked, inv = $('hubInv').checked;
      for (let i = 0; i < p.length; i += 4) {
        let r = p[i], g = p[i + 1], b = p[i + 2];
        if (gray) r = g = b = .299 * r + .587 * g + .114 * b;
        r = (r * br - 128) * ct + 128; g = (g * br - 128) * ct + 128; b = (b * br - 128) * ct + 128;
        if (inv) { r = 255 - r; g = 255 - g; b = 255 - b; }
        p[i] = r < 0 ? 0 : r > 255 ? 255 : r; p[i + 1] = g < 0 ? 0 : g > 255 ? 255 : g; p[i + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
      }
      ctx.putImageData(img, 0, 0);
    };
    const palette = () => {
      const c = base.getContext('2d').getImageData(0, 0, base.width, base.height).data, count = {}, step = Math.max(1, Math.floor(c.length / 4 / 20000)) * 4;
      for (let i = 0; i < c.length; i += step) { if (c[i + 3] < 128) continue; const k = (c[i] >> 5) + ',' + (c[i + 1] >> 5) + ',' + (c[i + 2] >> 5); count[k] = (count[k] || 0) + 1; }
      $('hubImgPalette').innerHTML = Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k]) => {
        const [r, g, b] = k.split(',').map(n => n * 32 + 16), hex = '#' + [r, g, b].map(n => n.toString(16).padStart(2, '0')).join('');
        return `<div class="hub-swatch" style="background:${hex};color:${(r * .3 + g * .59 + b * .11) > 140 ? '#000' : '#fff'}">${hex}</div>`;
      }).join('');
    };
    $('hubImgFile').onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      const url = URL.createObjectURL(f), im = new Image();
      im.onload = () => {
        const s = Math.min(1, 1600 / Math.max(im.width, im.height));
        base = document.createElement('canvas'); base.width = Math.round(im.width * s); base.height = Math.round(im.height * s);
        base.getContext('2d').drawImage(im, 0, 0, base.width, base.height);
        $('hubImgInfo').textContent = `${f.name}\nType: ${f.type || 'unknown'}\nFile size: ${(f.size / 1024).toFixed(1)} KB\nOriginal size: ${im.width} × ${im.height} px` + (s < 1 ? `\nShown at: ${base.width} × ${base.height} px` : '');
        cv.hidden = false; palette(); render(); URL.revokeObjectURL(url);
      };
      im.onerror = () => { $('hubImgInfo').textContent = 'This picture could not be opened.'; URL.revokeObjectURL(url); };
      im.src = url;
    };
    ['hubBri', 'hubCon', 'hubGray', 'hubInv'].forEach(id => $(id).oninput = render);
    $('hubRot').onclick = () => { if (!base) return; const r = document.createElement('canvas'); r.width = base.height; r.height = base.width; const c = r.getContext('2d'); c.translate(r.width / 2, r.height / 2); c.rotate(Math.PI / 2); c.drawImage(base, -base.width / 2, -base.height / 2); base = r; render(); };
    $('hubReset').onclick = () => { $('hubBri').value = 100; $('hubCon').value = 100; $('hubGray').checked = false; $('hubInv').checked = false; render(); };
    $('hubSavePng').onclick = () => { if (!base) return; const a = document.createElement('a'); a.download = 'dax-image.png'; a.href = cv.toDataURL('image/png'); a.click(); };
  }

  // ---------- Translation: built-in phrasebook ----------
  const LANGS = { es: 'Spanish', fr: 'French', fj: 'Fijian', hi: 'Hindi (romanised)' };
  const PB = [ // English, Spanish, French, Fijian, Hindi
    ['hello', 'hola', 'bonjour', 'bula', 'namaste'], ['good morning', 'buenos días', 'bonjour', 'ni sa yadra', 'suprabhat'], ['goodbye', 'adiós', 'au revoir', 'moce', 'alvida'],
    ['please', 'por favor', "s'il vous plaît", 'yalo vinaka', 'kripya'], ['thank you', 'gracias', 'merci', 'vinaka', 'dhanyavaad'], ['thank you very much', 'muchas gracias', 'merci beaucoup', 'vinaka vakalevu', 'bahut dhanyavaad'],
    ['yes', 'sí', 'oui', 'io', 'haan'], ['no', 'no', 'non', 'sega', 'nahin'], ['sorry', 'lo siento', 'désolé', 'vosoti au', 'maaf kijiye'], ['welcome', 'bienvenido', 'bienvenue', 'bula vinaka', 'swagat hai'],
    ['how are you', '¿cómo estás?', 'comment ça va ?', 'o sa vakacava', 'aap kaise hain'], ['what is your name', '¿cómo te llamas?', "comment tu t'appelles ?", 'o cei na yacamu', 'aapka naam kya hai'],
    ['my name is', 'me llamo', "je m'appelle", 'na yacaqu o', 'mera naam'], ['i do not understand', 'no entiendo', 'je ne comprends pas', '', 'mujhe samajh nahin aaya'], ['help', 'ayuda', 'aide', 'vukei', 'madad'],
    ['happy birthday', 'feliz cumpleaños', 'joyeux anniversaire', '', 'janamdin mubarak'], ['water', 'agua', 'eau', 'wai', 'paani'], ['food', 'comida', 'nourriture', 'kakana', 'khana'], ['house', 'casa', 'maison', 'vale', 'ghar'],
    ['school', 'escuela', 'école', 'vale ni vuli', 'vidyalaya'], ['teacher', 'profesor', 'professeur', 'qasenivuli', 'shikshak'], ['student', 'estudiante', 'élève', 'gonevuli', 'vidyarthi'], ['book', 'libro', 'livre', 'ivola', 'kitaab'],
    ['friend', 'amigo', 'ami', 'itokani', 'dost'], ['family', 'familia', 'famille', 'matavuvale', 'parivaar'], ['mother', 'madre', 'mère', 'tina', 'maa'], ['father', 'padre', 'père', 'tama', 'pitaa'],
    ['good', 'bueno', 'bon', 'vinaka', 'accha'], ['big', 'grande', 'grand', 'levu', 'bada'], ['small', 'pequeño', 'petit', 'lailai', 'chhota'], ['happy', 'feliz', 'heureux', 'marau', 'khush'],
    ['sun', 'sol', 'soleil', 'siga', 'suraj'], ['sea', 'mar', 'mer', 'waitui', 'samudra'], ['day', 'día', 'jour', 'siga', 'din'], ['night', 'noche', 'nuit', 'bogi', 'raat'], ['today', 'hoy', "aujourd'hui", 'nikua', 'aaj'], ['tomorrow', 'mañana', 'demain', '', 'kal'],
    ['red', 'rojo', 'rouge', 'damudamu', 'laal'], ['white', 'blanco', 'blanc', 'vulavula', 'safed'], ['black', 'negro', 'noir', 'loaloa', 'kaala'], ['blue', 'azul', 'bleu', '', 'neela'], ['green', 'verde', 'vert', '', 'hara'],
    ['one', 'uno', 'un', 'dua', 'ek'], ['two', 'dos', 'deux', 'rua', 'do'], ['three', 'tres', 'trois', 'tolu', 'teen'], ['four', 'cuatro', 'quatre', 'va', 'chaar'], ['five', 'cinco', 'cinq', 'lima', 'paanch'],
    ['six', 'seis', 'six', 'ono', 'chhe'], ['seven', 'siete', 'sept', 'vitu', 'saat'], ['eight', 'ocho', 'huit', 'walu', 'aath'], ['nine', 'nueve', 'neuf', 'ciwa', 'nau'], ['ten', 'diez', 'dix', 'tini', 'das']
  ];
  function translateTool(w) {
    w.innerHTML = `<h3>Offline translation</h3><div class="hub-row"><select id="hubTrLang">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select><select id="hubTrDir"><option value="from">English → language</option><option value="to">Language → English</option></select></div>
      <input id="hubTrIn" placeholder="Type a word or short phrase"><button type="button" id="hubTrGo">Translate</button><button type="button" id="hubTrAll">Show all phrases</button><div id="hubTrOut" class="tool-result"></div>`;
    const col = () => ({ es: 1, fr: 2, fj: 3, hi: 4 }[$('hubTrLang').value]);
    const norm = s => s.toLowerCase().replace(/[¿?¡!.,]/g, '').replace(/\s+/g, ' ').trim();
    const dir = () => $('hubTrDir').value;
    const find = t => { const from = dir() === 'from' ? 0 : col(), to = dir() === 'from' ? col() : 0; const row = PB.find(r => norm(r[from]) === t); return row ? row[to] : ''; };
    const go = () => {
      const t = norm($('hubTrIn').value), out = $('hubTrOut'); if (!t) { out.textContent = 'Type something to translate.'; return; }
      const whole = find(t); if (whole) { out.textContent = whole; return; }
      const parts = t.split(' ').map(x => find(x) || `[${x}?]`);
      out.textContent = parts.join(' ') + (parts.some(x => x[0] === '[') ? '\n\nWords in [?] are not in the offline phrasebook. This is word-by-word, so grammar may be off.' : '\n\nWord-by-word result, so grammar may be off.');
    };
    $('hubTrGo').onclick = go; $('hubTrIn').onkeydown = e => { if (e.key === 'Enter') go(); };
    $('hubTrAll').onclick = () => { $('hubTrOut').textContent = PB.filter(r => r[col()]).map(r => `${r[0]}  →  ${r[col()]}`).join('\n') + '\n\nFijian and Hindi are written in English letters. Check with a teacher or fluent speaker for formal use.'; };
    // Hear the translation, and speak a word to translate it.
    w.insertAdjacentHTML('beforeend', `<div class="tool-actions"><button type="button" id="hubHear">🔊 Hear translation</button><button type="button" id="hubSpeakIn">🎤 Speak a word</button><span id="hubSpeakMsg" class="hub-msg" role="status"></span></div>`);
    const speechCode = () => window.daxSpeech.codeFor(dir() === 'from' ? $('hubTrLang').value : 'en');
    const inCode = () => window.daxSpeech.codeFor(dir() === 'from' ? 'en' : $('hubTrLang').value);
    $('hubHear').onclick = () => { const t = $('hubTrOut').textContent.split('\n')[0].trim(); if (!t || t.startsWith('Type')) { $('hubSpeakMsg').textContent = 'Translate something first.'; return; } window.daxSpeech.speak(t, speechCode()); };
    $('hubSpeakIn').onclick = () => { $('hubSpeakMsg').textContent = 'Listening… say the word.'; window.daxSpeech.listen(inCode(), alts => { $('hubTrIn').value = alts[0]; $('hubSpeakMsg').textContent = `Heard: ${alts[0]}`; $('hubTrGo').click(); }, err => { $('hubSpeakMsg').textContent = err; }); };
  }
})();
