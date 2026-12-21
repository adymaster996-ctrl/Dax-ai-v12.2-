// Dax AI offline study tools. Everything runs on this device with no internet.
// Thesaurus, subject libraries (filtered from the encyclopedia), formula library,
// flashcards, quiz, revision notes and a basic grammar checker.
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s || '').toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9' -]/g, ' ').replace(/\s+/g, ' ').trim();
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || JSON.stringify(d)); } catch { return d; } };
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { alert('Device storage is full. Delete something and try again.'); return false; } };
  const CARDS = 'dax_flashcards_v1', NOTES = 'dax_revision_notes_v1';
  const helpBox = t => `<details class="tool-help" open><summary>How to use</summary><ol>${t.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><p class="tool-help-note">✔ Works with no internet. Your data stays on this device.</p></details>`;

  const THESAURUS = {}; // filled from thesaurus.json
  let FORMULAS = [];
  const getJson = u => fetch(u, { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null);
  getJson('/thesaurus.json').then(d => { if (d && d.words) d.words.forEach(w => { THESAURUS[w.word] = w; }); });
  getJson('/formulas.json').then(d => { if (d && d.formulas) FORMULAS = d.formulas; });

  const TOOLS = [
    ['thesaurus', '🔁', 'Thesaurus', 'Synonyms and antonyms'],
    ['libraries', '🏛️', 'Subject libraries', 'Science, history, space and more'],
    ['formulas', '➗', 'Formula library', 'Maths formulas with examples'],
    ['flashcards', '🃏', 'Flashcards', 'Make and review cards'],
    ['quizgen', '❓', 'Quiz maker', 'Test yourself with your cards'],
    ['grammar', '✏️', 'Grammar checker', 'Basic spelling and grammar rules'],
  ];

  // Subject libraries: filter the encyclopedia by subject keywords.
  const SUBJECTS = {
    'Science': ['science', 'cell', 'atom', 'energy', 'force', 'gravity', 'evaporation', 'condensation', 'magnet', 'electricity', 'photosynthesis', 'solid', 'liquid', 'gas', 'chemistry', 'enzyme', 'friction', 'molecule', 'element', 'compound', 'oxygen', 'carbon', 'hydrogen', 'iron', 'heat', 'light', 'sound', 'dna', 'mineral', 'rock', 'volcano'],
    'History': ['history', 'ancient', 'roman', 'greece', 'egypt', 'viking', 'stone age', 'bronze age', 'world war', 'industrial', 'silk road', 'aztec', 'inca', 'printing press', 'empire', 'civilisation', 'medieval', 'pharaoh'],
    'Geography': ['geography', 'continent', 'ocean', 'mountain', 'river', 'desert', 'island', 'country', 'capital', 'equator', 'lake', 'climate', 'hemisphere', 'time zone', 'tundra', 'glacier', 'delta'],
    'Space': ['space', 'planet', 'star', 'sun', 'moon', 'galaxy', 'black hole', 'asteroid', 'orbit', 'solar', 'mars', 'jupiter', 'saturn', 'neptune', 'uranus', 'venus', 'mercury', 'telescope', 'astronaut', 'eclipse', 'nebula', 'universe', 'aurora', 'comet'],
    'Animals': ['animal', 'mammal', 'bird', 'reptile', 'insect', 'fish', 'lion', 'elephant', 'dolphin', 'penguin', 'bear', 'wolf', 'frog', 'snake', 'shark', 'whale', 'ape', 'cat', 'dog', 'bat', 'bee', 'spider', 'owl', 'eagle', 'amphibian', 'lizard'],
    'Human body': ['heart', 'brain', 'blood', 'lungs', 'skeleton', 'digestive', 'body', 'immune', 'bone', 'muscle', 'nervous', 'insulin', 'kidney', 'cell'],
    'Technology': ['computer', 'internet', 'robot', 'telephone', 'light bulb', 'car', 'bicycle', 'rocket', 'artificial', 'battery', 'radio', 'solar power', 'clock', 'invention', 'engine', 'electric car', 'wind turbine']
  };
  const allTopics = () => {
    const pack = load('dax_knowledge_pack_v1', {});
    const built = (window.daxKnowledge && window.daxKnowledge.allTopics) ? window.daxKnowledge.allTopics() : [];
    return [...built, ...((pack.topics || []).map(x => ({ title: x.title, text: x.text, kw: x.keywords || '' })))];
  };


  // Grammar checker: simple rules, not a full checker.
  function grammar(text) {
    const issues = [];
    let fixed = text;
    if (/  +/.test(fixed)) { issues.push('Remove the double spaces.'); fixed = fixed.replace(/ {2,}/g, ' '); }
    if (/\bi\b/.test(fixed)) { issues.push('Capital "I" when you mean yourself.'); fixed = fixed.replace(/\bi\b/g, 'I'); }
    const sentences = fixed.split(/(?<=[.!?])\s+/);
    const fixedS = sentences.map(s => { const t = s.trim(); return t ? t[0].toUpperCase() + t.slice(1) : t; });
    if (fixedS.join(' ') !== sentences.join(' ')) issues.push('Start each sentence with a capital letter.');
    fixed = fixedS.join(' ');
    if (fixed.trim() && !/[.!?]["']?$/.test(fixed.trim())) { issues.push('Add a full stop at the end.'); fixed = fixed.trim() + '.'; }
    const repeat = fixed.match(/\b(\w+)\s+\1\b/i);
    if (repeat) issues.push(`Repeated word: "${repeat[1]} ${repeat[1]}".`);
    const common = [[/\brecieve\b/gi, 'receive'], [/\bteh\b/gi, 'the'], [/\bbecuase\b/gi, 'because'], [/\bdefinately\b/gi, 'definitely'], [/\bseperate\b/gi, 'separate'], [/\boccured\b/gi, 'occurred'], [/\buntill\b/gi, 'until'], [/\byour welcome\b/gi, "you're welcome"], [/\bthere going\b/gi, "they're going"], [/\bcould of\b/gi, 'could have'], [/\bshould of\b/gi, 'should have']];
    for (const [re, rep] of common) if (re.test(fixed)) { issues.push(`Check spelling or wording: "${rep}".`); fixed = fixed.replace(re, rep); }
    return { fixed, issues };
  }

  function render(id) {
    const w = $('offlineToolWorkspace'); if (!w) return;
    const shell = (title, help, body) => { w.innerHTML = `<h3>${title}</h3>${helpBox(help)}${body}`; bind(w); };
    if (id === 'thesaurus') {
      shell('Thesaurus', { steps: ['Type a word.', 'Read its synonyms (similar words) and antonyms (opposites).'] }, `<input id="stQ" placeholder="Type a word"><button type="button" id="stGo">Look up</button><div id="stOut" class="tool-result"></div>`);
      const go = () => { const k = norm($('stQ').value); const e = THESAURUS[k]; $('stOut').textContent = !k ? 'Type a word first.' : e ? `${k}\nSynonyms: ${e.synonyms.join(', ')}\nAntonyms: ${e.antonyms.length ? e.antonyms.join(', ') : 'Not listed'}` : `"${k}" is not in the offline thesaurus yet.`; };
      $('stGo').onclick = go; $('stQ').onkeydown = e => { if (e.key === 'Enter') go(); };
    }
    if (id === 'libraries') {
      shell('Subject libraries', { steps: ['Tap a subject to see its topics.', 'Tap a topic to read it.', 'Topics come from the Encyclopedia list.'] }, `<div class="hub-row">${Object.keys(SUBJECTS).map(s => `<button type="button" data-subj="${esc(s)}">${esc(s)}</button>`).join('')}</div><input id="stQ" type="search" placeholder="Filter topics"><div id="stList" class="tool-result">Choose a subject.</div>`);
      let current = null;
      const draw = () => {
        if (!current) return;
        const q = norm($('stQ').value), kws = SUBJECTS[current];
        const hits = allTopics().filter(t => { const hay = norm(t.title + ' ' + (t.kw || '') + ' ' + t.text); return kws.some(k => hay.includes(k)) && (!q || norm(t.title).includes(q)); });
        const uniq = [...new Map(hits.map(t => [norm(t.title), t])).values()].sort((a, b) => a.title.localeCompare(b.title));
        $('stList').innerHTML = uniq.length ? `<p><b>${uniq.length}</b> topics in ${esc(current)}</p>` + uniq.map(t => `<details><summary>${esc(t.title)}</summary><p>${esc(t.text)}</p></details>`).join('') : 'No topics match. Try another filter or subject.';
      };
      w.querySelectorAll('[data-subj]').forEach(b => b.onclick = () => { current = b.dataset.subj; draw(); });
      $('stQ').oninput = draw;
    }
    if (id === 'formulas') {
      shell('Formula library', { steps: ['Type a topic such as area, speed or percentage.', 'Read the formula and the worked example.'] }, `<input id="stQ" type="search" placeholder="Search formulas"><div id="stList" class="tool-result"></div>`);
      const draw = () => { const q = norm($('stQ').value); const hits = FORMULAS.filter(f => !q || norm(f.name + ' ' + f.keywords).includes(q)); $('stList').innerHTML = hits.length ? hits.map(f => `<p><b>${esc(f.name)}</b><br>${esc(f.formula)}<br><i>${esc(f.example)}</i></p>`).join('') : 'No formulas match. Try a different word.'; };
      $('stQ').oninput = draw; draw();
    }
    if (id === 'flashcards') {
      const cards = load(CARDS, []);
      shell('Flashcards', { steps: ['Type a question and its answer, then tap Add card.', 'Tap Review to test yourself. Tap Show answer to check.', 'Cards are saved on this device.'] },
        `<input id="stQ" placeholder="Question"><input id="stA" placeholder="Answer"><button type="button" id="stAdd">Add card</button>
         <h4>Review</h4><div id="stCard" class="tool-result">Tap Review to start.</div><button type="button" id="stReview">Review</button><button type="button" id="stShow">Show answer</button>
         <h4>Your cards (${cards.length})</h4><div id="stList" class="tool-result"></div>`);
      let idx = -1, showing = false;
      const list = () => { const c = load(CARDS, []); $('stList').innerHTML = c.length ? c.map((x, i) => `<p>${esc(x.q)} → ${esc(x.a)} <button type="button" data-del="${i}">Delete</button></p>`).join('') : 'No cards yet.'; };
      $('stAdd').onclick = () => { const q = $('stQ').value.trim(), a = $('stA').value.trim(); if (!q || !a) { alert('Type a question and an answer.'); return; } const c = load(CARDS, []); c.push({ q, a }); if (store(CARDS, c)) { $('stQ').value = ''; $('stA').value = ''; list(); } };
      $('stReview').onclick = () => { const c = load(CARDS, []); if (!c.length) { $('stCard').textContent = 'Add a card first.'; return; } idx = (idx + 1) % c.length; showing = false; $('stCard').textContent = c[idx].q; };
      $('stShow').onclick = () => { const c = load(CARDS, []); if (idx < 0 || !c[idx]) return; showing = !showing; $('stCard').textContent = showing ? `${c[idx].q}\n\nAnswer: ${c[idx].a}` : c[idx].q; };
      list();
      w.addEventListener('click', e => { const b = e.target.closest('[data-del]'); if (!b) return; const c = load(CARDS, []); c.splice(Number(b.dataset.del), 1); store(CARDS, c); render('flashcards'); });
    }
    if (id === 'quizgen') {
      const cards = load(CARDS, []);
      shell('Quiz maker', { steps: ['Make flashcards first, in the Flashcards tool.', 'Tap Start quiz and type each answer.', 'Tap Check to see your score.'] },
        `<p>${cards.length} cards available.</p><button type="button" id="stStart">Start quiz</button><div id="stCard" class="tool-result"></div><input id="stA" placeholder="Your answer"><button type="button" id="stCheck">Check</button><div id="stScore" class="tool-result"></div>`);
      let qs = [], i = 0, score = 0;
      const ask = () => { $('stCard').textContent = i < qs.length ? `Question ${i + 1} of ${qs.length}: ${qs[i].q}` : `Quiz finished. Score: ${score} out of ${qs.length}.`; $('stA').value = ''; };
      $('stStart').onclick = () => { const c = load(CARDS, []); if (!c.length) { $('stCard').textContent = 'Add flashcards first.'; return; } qs = [...c].sort(() => Math.random() - .5); i = 0; score = 0; $('stScore').textContent = ''; ask(); };
      $('stCheck').onclick = () => { if (i >= qs.length) return; const ok = norm($('stA').value) === norm(qs[i].a) || (norm(qs[i].a).length > 3 && norm($('stA').value).includes(norm(qs[i].a))); if (ok) score++; $('stScore').textContent = (ok ? 'Correct! ' : `Not quite. Answer: ${qs[i].a}`) + ` Score: ${score}`; i++; setTimeout(() => { if ($("stCard")) ask(); }, 600); };
    }
    if (id === 'revnotes') {
      shell('Revision notes', { steps: ['Paste a passage of text and give it a title.', 'Tap Make notes to get the key sentences as points.', 'Tap Save to keep them, then find them later with the search box.'] },
        `<input id="stT" placeholder="Title"><textarea id="stText" rows="5" placeholder="Paste your text here"></textarea><button type="button" id="stMake">Make notes</button><button type="button" id="stSave">Save</button><div id="stOut" class="tool-result"></div><h4>Saved notes</h4><input id="stQ" type="search" placeholder="Search saved notes"><div id="stList" class="tool-result"></div>`);
      let draft = '';
      $('stMake').onclick = () => {
        const t = $('stText').value.trim(); if (!t) { $('stOut').textContent = 'Paste some text first.'; return; }
        const sents = t.split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(s => s.length > 25);
        const counts = {}; (norm(t).match(/[a-z]{4,}/g) || []).forEach(w => counts[w] = (counts[w] || 0) + 1);
        const scored = sents.map((s, i) => ({ s, i, score: (norm(s).match(/[a-z]{4,}/g) || []).reduce((a, w) => a + (counts[w] > 1 ? counts[w] : 0), 0) / Math.max(1, s.split(' ').length) }));
        const top = scored.sort((a, b) => b.score - a.score).slice(0, Math.min(6, Math.max(3, Math.ceil(sents.length / 3)))).sort((a, b) => a.i - b.i);
        draft = top.map(x => '• ' + x.s).join('\n');
        $('stOut').textContent = draft || 'The text is too short. Add a few full sentences.';
      };
      $('stSave').onclick = () => { const title = $('stT').value.trim() || 'Untitled'; if (!draft) { alert('Make notes first.'); return; } const n = load(NOTES, []); n.push({ title, body: draft, date: new Date().toLocaleDateString() }); if (store(NOTES, n)) { $('stOut').textContent = 'Saved.'; draw(); } };
      const draw = () => { const q = norm($('stQ').value); const n = load(NOTES, []).filter(x => !q || norm(x.title + ' ' + x.body).includes(q)); $('stList').innerHTML = n.length ? n.map(x => `<details><summary>${esc(x.title)} (${esc(x.date)})</summary><pre>${esc(x.body)}</pre></details>`).join('') : 'No saved notes yet.'; };
      $('stQ').oninput = draw; draw();
    }
    if (id === 'grammar') {
      shell('Grammar checker', { steps: ['Paste or type your text.', 'Tap Check to see the problems and a corrected version.', 'This checks basic rules only. It is not a full grammar checker.'] }, `<textarea id="stText" rows="5" placeholder="Type or paste your text"></textarea><button type="button" id="stGo">Check</button><div id="stOut" class="tool-result"></div>`);
      $('stGo').onclick = () => { const t = $('stText').value; if (!t.trim()) { $('stOut').textContent = 'Type some text first.'; return; } const r = grammar(t); $('stOut').textContent = (r.issues.length ? 'Things to check:\n• ' + r.issues.join('\n• ') : 'No basic problems found.') + '\n\nCorrected text:\n' + r.fixed; };
    }
  }
  function bind(w) { w.querySelectorAll('.hub-row').forEach(() => { }); }

  function install() {
    const panel = $('offlineToolsPanel'); if (!panel || panel.dataset.studyInstalled) return;
    panel.dataset.studyInstalled = '1';
    const grid = panel.querySelector('.offline-tool-grid'); if (!grid) return;
    TOOLS.forEach(([id, emoji, name, desc]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.studyTool = id; b.innerHTML = `${emoji}<b>${name}</b><small>${desc}</small>`; grid.append(b); });
    grid.addEventListener('click', e => { const b = e.target.closest('[data-study-tool]'); if (b) render(b.dataset.studyTool); });
  }
  new MutationObserver(install).observe(document.body, { childList: true, subtree: true });
  window.daxStudy = { grammar };
})();
