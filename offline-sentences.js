(() => {
  "use strict";
  const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");
  const PAGE_SIZE = 10;
  let records = [], filtered = [], page = 1, loaded = false, loading = false;
  const $ = id => document.getElementById(id);
  const clean = value => String(value || "").replace(/\s+/g, " ").trim();
  const firstSentence = value => {
    const text = clean(value);
    if (!text) return "";
    const match = text.match(/^.*?[.!?](?=\s|$)/);
    return clean(match ? match[0] : text);
  };
  const categoryFor = (title, keywords, subject) => {
    const s = (title + " " + (keywords || "") + " " + (subject || "")).toLowerCase();
    if (/history|empire|war|ancient|civilisation|civilization|kingdom|revolution|president|dynasty|roman|egypt/.test(s)) return "History";
    if (/planet|space|astronomy|physics|chemistry|biology|animal|plant|earth|science|energy|weather|ocean|body|cell/.test(s)) return "Science";
    if (/country|continent|city|river|mountain|island|geography|climate|capital|fiji|africa|europe|asia/.test(s)) return "Geography";
    if (/computer|internet|technology|robot|software|programming|artificial intelligence|digital/.test(s)) return "Technology";
    if (/math|number|fraction|algebra|geometry|equation/.test(s)) return "Maths";
    if (/language|grammar|writing|reading|word|literature|poem/.test(s)) return "Language";
    return "General Knowledge";
  };
  function status(message) {
    const node = $("sentenceStatus");
    if (node) node.textContent = message;
  }
  function makeRecords(topic) {
    // Keep real encyclopedia headwords only; generated study-page titles are not headwords.
    const title = clean(topic.title);
    if (!title || title.length > 100 || title.includes(":") ||
        /[—–]\s*(basic facts|overview|meaning|examples|characteristics|uses)/i.test(title) ||
        /\b(and examples|and its uses|in everyday life|in communication)\b/i.test(title)) return [];
    const fields = [
      ["text", "What is " + title + "?"],
      ["definition", "What is " + title + "?"],
      ["characteristics", "What are the main characteristics of " + title + "?"],
      ["background", "What is the background of " + title + "?"],
      ["history", "What is the history of " + title + "?"]
    ];
    const output = [];
    const local = new Set();
    for (const [field, question] of fields) {
      const raw = clean(topic[field]);
      const answer = firstSentence(raw);
      if (answer.length < 35 || answer.length > 500) continue;
      // Reject generated descriptions and study-page filler; retain concise factual statements.
      if (/^(this (entry|study entry|learning topic)|this section|connections focuses|everyday examples focuses|features focuses|importance focuses|history and development focuses)/i.test(answer)) continue;
      if (/\b(this entry explains the term as part of the offline learning reference|this learning topic explores|helps organise the topic|helps organize the topic|this part explores)\b/i.test(answer)) continue;
      if (/\bis a (basic|important|useful) topic that can be explored\b/i.test(answer)) continue;
      if (/^(it looks at how the idea or word can be recognised|it explores how the topic relates)/i.test(answer)) continue;
      const key = (question + " " + answer).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      if (local.has(key)) continue;
      local.add(key);
      output.push({ key, title, question, answer, category: categoryFor(title, topic.keywords, topic.subject) });
    }
    return output;
  }
  async function loadData() {
    if (loaded || loading) return;
    loading = true;
    status("Loading the A–Z offline question-and-answer library…");
    const seen = new Set();
    let failed = 0;
    try {
      for (const letter of LETTERS) {
        let response;
        try { response = await fetch("/encyclopedia-" + letter + ".json"); }
        catch { failed++; continue; }
        if (!response.ok) { failed++; continue; }
        let data;
        try { data = await response.json(); }
        catch { failed++; continue; }
        for (const topic of (Array.isArray(data.topics) ? data.topics : [])) {
          for (const record of makeRecords(topic)) {
            if (seen.has(record.key)) continue;
            seen.add(record.key);
            records.push(record);
          }
        }
      }
      records.sort((a, b) => a.title.localeCompare(b.title));
      // The library is capped at 10,000 distinct factual Q&A cards.
      records = records.slice(0, 10000);
      loaded = true;
      status(records.length.toLocaleString() + " distinct offline question-and-answer pairs loaded from factual main-entry fields (definition, characteristics, background and history; section-template cards excluded). " +
        Math.ceil(records.length / PAGE_SIZE).toLocaleString() + " pages available at 10 per page." +
        (failed ? " " + failed + " letter pack(s) could not be opened." : ""));
      render();
    } catch (error) {
      status("The offline library could not be read. Reopen Dax after its encyclopedia packs are available.");
    } finally { loading = false; }
  }
  function render() {
    const query = clean($("sentenceSearch") && $("sentenceSearch").value).toLowerCase();
    const category = ($("sentenceCategory") && $("sentenceCategory").value) || "All";
    filtered = records.filter(r => (category === "All" || r.category === category) &&
      (!query || (r.question + " " + r.answer).toLowerCase().includes(query)));
    const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    page = Math.max(1, Math.min(page, pages));
    const list = $("sentenceList");
    if (!list) return;
    list.replaceChildren();
    const start = (page - 1) * PAGE_SIZE;
    filtered.slice(start, start + PAGE_SIZE).forEach((record, index) => {
      const card = document.createElement("article"); card.className = "sentence-card";
      const meta = document.createElement("small");
      meta.textContent = (start + index + 1).toLocaleString() + ". " + record.category;
      const question = document.createElement("h3"); question.textContent = record.question;
      const label = document.createElement("strong"); label.textContent = "Answer";
      const answer = document.createElement("p"); answer.textContent = record.answer;
      const use = document.createElement("button"); use.type = "button"; use.className = "primary";
      use.textContent = "Send question to chat";
      use.addEventListener("click", () => {
        const input = $("message"), form = $("chatForm");
        if (input) { input.value = record.question; input.dispatchEvent(new Event("input", { bubbles: true })); }
        $("sentenceBrowserDialog") && $("sentenceBrowserDialog").close();
        if (input) input.focus();
        if (form) form.requestSubmit();
      });
      card.append(meta, question, label, answer, use); list.append(card);
    });
    $("sentencePageInfo").textContent = filtered.length
      ? "Page " + page.toLocaleString() + " of " + pages.toLocaleString() + " · " + filtered.length.toLocaleString() + " questions"
      : "No matching questions";
    const pageNumbers = $("sentencePageNumbers");
    if (pageNumbers) {
      pageNumbers.replaceChildren();
      const firstNumber = Math.max(1, Math.min(page - 2, pages - 4));
      const lastNumber = Math.min(pages, firstNumber + 4);
      for (let number = firstNumber; number <= lastNumber; number++) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = String(number);
        button.setAttribute("aria-label", "Go to page " + number);
        button.setAttribute("aria-current", number === page ? "page" : "false");
        button.disabled = number === page;
        button.addEventListener("click", () => { page = number; render(); });
        pageNumbers.append(button);
      }
    }
    $("sentencePrev").disabled = page <= 1;
    $("sentenceNext").disabled = page >= pages;
    $("sentenceFirst").disabled = page <= 1;
    $("sentenceLast").disabled = page >= pages;
    $("sentencePageInput").value = String(page);
    $("sentencePageInput").max = String(pages);
    $("sentencePageInput").disabled = !filtered.length;
  }
  function goToPage() {
    const input = $("sentencePageInput");
    const requested = Number.parseInt(input.value, 10);
    if (!Number.isFinite(requested)) { input.value = String(page); return; }
    page = requested; render();
  }
  function open() {
    const dialog = $("sentenceBrowserDialog");
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    if (!loaded) loadData(); else render();
  }
  function install() {
    if ($("sentenceBrowserDialog")) return;
    const button = document.createElement("button");
    button.type = "button"; button.className = "side-row"; button.id = "browseSentencesBtn";
    button.textContent = "📚 Offline Sentences: Questions & Answers";
    const anchor = $("offlineToolsBtn");
    if (anchor && anchor.parentNode) anchor.insertAdjacentElement("afterend", button);
    button.addEventListener("click", open);
    const dialog = document.createElement("dialog");
    dialog.id = "sentenceBrowserDialog"; dialog.className = "settings-dialog sentence-browser";
    dialog.innerHTML =
      '<div class="settings-inner">' +
      '<div class="dialog-head"><div><span class="eyebrow">OFFLINE KNOWLEDGE</span><h2>Offline Sentences: Questions &amp; Answers</h2></div><button type="button" class="close" id="sentenceClose" aria-label="Close">×</button></div>' +
      '<p class="muted">Each card shows a sentence-style question and its answer only — no separate topic description. Search the questions or answers, filter by subject, or move directly between pages. Works offline when the encyclopedia packs are cached.</p>' +
      '<div class="sentence-controls"><input id="sentenceSearch" type="search" placeholder="Search questions, answers or topics…" aria-label="Search questions and answers">' +
      '<select id="sentenceCategory" aria-label="Filter category"><option>All</option><option>Science</option><option>History</option><option>Geography</option><option>Technology</option><option>Maths</option><option>Language</option><option>General Knowledge</option></select>' +
      '<button type="button" id="sentenceRandom">🎲 Random question</button></div>' +
      '<p id="sentenceStatus" class="who" role="status">Ready to load offline questions and answers.</p>' +
      '<div id="sentenceList" class="sentence-list"></div>' +
      '<nav class="sentence-pagination" aria-label="Question pages"><button type="button" id="sentenceFirst">First</button><button type="button" id="sentencePrev">← Previous</button>' +
      '<span id="sentencePageInfo">Page 1</span><div id="sentencePageNumbers" class="sentence-page-numbers" aria-label="Nearby page numbers"></div><label class="sentence-jump">Go to page <input id="sentencePageInput" type="number" min="1" value="1" inputmode="numeric"></label>' +
      '<button type="button" id="sentenceGo">Go</button><button type="button" id="sentenceNext">Next →</button><button type="button" id="sentenceLast">Last</button></nav></div>';
    document.body.append(dialog);
    $("sentenceClose").addEventListener("click", () => dialog.close());
    $("sentenceSearch").addEventListener("input", () => { page = 1; render(); });
    $("sentenceCategory").addEventListener("change", () => { page = 1; render(); });
    $("sentencePrev").addEventListener("click", () => { page--; render(); });
    $("sentenceNext").addEventListener("click", () => { page++; render(); });
    $("sentenceFirst").addEventListener("click", () => { page = 1; render(); });
    $("sentenceLast").addEventListener("click", () => { page = Math.ceil(filtered.length / PAGE_SIZE); render(); });
    $("sentenceGo").addEventListener("click", goToPage);
    $("sentencePageInput").addEventListener("keydown", event => { if (event.key === "Enter") goToPage(); });
    $("sentenceRandom").addEventListener("click", () => {
      if (!filtered.length) return;
      page = Math.floor(Math.random() * filtered.length / PAGE_SIZE) + 1; render();
    });
  }
  const style = document.createElement("style");
  style.textContent = '.sentence-browser{width:min(960px,96vw);max-width:960px;max-height:94vh}' +
    '.sentence-page-numbers{display:flex;gap:5px;align-items:center;justify-content:center;flex-wrap:wrap}' +
    '.sentence-page-numbers button{min-width:34px;padding:6px 9px}' +
    '.sentence-page-numbers button[aria-current="page"]{font-weight:700;outline:2px solid currentColor}' +
    '.sentence-controls{display:grid;grid-template-columns:minmax(0,1fr) 170px auto;gap:8px;margin:14px 0}' +
    '.sentence-controls input,.sentence-controls select,.sentence-controls button,.sentence-pagination button,.sentence-jump input{min-width:0;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--panel2);color:var(--text)}' +
    '.sentence-list{display:grid;gap:9px;max-height:53vh;overflow:auto;overscroll-behavior:contain}' +
    '.sentence-card{border:1px solid var(--line);border-radius:12px;padding:13px;background:var(--panel)}' +
    '.sentence-card small{color:var(--muted)}.sentence-card h3{font-size:16px;margin:9px 0}.sentence-card p{line-height:1.5;margin:6px 0 10px}.sentence-card button{padding:8px 11px}' +
    '.sentence-pagination{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:7px;margin-top:12px}' +
    '.sentence-pagination span{font-size:12px;text-align:center}.sentence-pagination button:disabled{opacity:.4;cursor:not-allowed}.sentence-jump{display:flex;align-items:center;gap:5px;font-size:12px}.sentence-jump input{width:76px}' +
    '@media(max-width:600px){.sentence-controls{grid-template-columns:1fr 1fr}.sentence-controls input{grid-column:1/-1}.sentence-pagination{gap:5px}.sentence-pagination button{padding:8px;font-size:12px}}';
  document.head.append(style);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install);
  else install();
})();