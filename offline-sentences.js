(() => {
  const letters = "abcdefghijklmnopqrstuvwxyz".split("");
  const TARGET = 10000, PAGE_SIZE = 10;
  let records = [], page = 1, filtered = [], loaded = false, loading = false;
  const $ = id => document.getElementById(id);
  const categoryFor = (title, keywords = "") => {
    const s = (title + " " + keywords).toLowerCase();
    if (/history|empire|war|ancient|civilisation|civilization|kingdom|revolution|president|dynasty/.test(s)) return "History";
    if (/planet|space|astronomy|physics|chemistry|biology|animal|plant|earth|science|energy|weather|ocean|human body/.test(s)) return "Science";
    if (/country|continent|city|river|mountain|island|geography|climate|capital|fiji|africa|europe|asia/.test(s)) return "Geography";
    if (/computer|internet|technology|robot|software|programming|artificial intelligence|digital/.test(s)) return "Technology";
    if (/math|number|fraction|algebra|geometry|equation/.test(s)) return "Maths";
    if (/language|grammar|writing|reading|word|literature|poem/.test(s)) return "Language";
    return "General Knowledge";
  };
  const firstSentence = text => {
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) return "";
    const m = clean.match(/^.*?[.!?](?=\s|$)/);
    return (m ? m[0] : clean).trim();
  };
  async function loadData() {
    if (loaded || loading) return;
    loading = true; status("Loading the offline sentence library…");
    const seen = new Set();
    try {
      for (const letter of letters) {
        const response = await fetch("/encyclopedia-" + letter + ".json");
        if (!response.ok) continue;
        const data = await response.json();
        for (const topic of (data.topics || [])) {
          const sentence = firstSentence(topic.text || topic.longText || topic.detailedText);
          const key = sentence.toLowerCase();
          if (sentence.length < 35 || sentence.length > 360 || seen.has(key)) continue;
          seen.add(key);
          records.push({ sentence, title: topic.title || "Knowledge", category: categoryFor(topic.title || "", topic.keywords || "") });
          if (records.length >= TARGET) break;
        }
        if (records.length >= TARGET) break;
      }
      loaded = true;
      status(records.length >= TARGET ? "10,000 offline sentences ready." : records.length + " offline sentences found. More encyclopedia packs may be needed.");
      render();
    } catch (err) {
      status("Could not load the offline library yet. Open Dax once while connected so its knowledge packs can be cached.");
    } finally { loading = false; }
  }
  function status(message) { const node = $("sentenceStatus"); if (node) node.textContent = message; }
  function open() {
    const dialog = $("sentenceBrowserDialog");
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    if (!loaded) loadData();
    else render();
  }
  function render() {
    const query = ($("sentenceSearch")?.value || "").trim().toLowerCase();
    const category = $("sentenceCategory")?.value || "All";
    filtered = records.filter(r => (category === "All" || r.category === category) &&
      (!query || (r.sentence + " " + r.title).toLowerCase().includes(query)));
    const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    page = Math.min(Math.max(1, page), pages);
    const list = $("sentenceList"); if (!list) return;
    list.replaceChildren();
    filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).forEach((r, i) => {
      const card = document.createElement("article"); card.className = "sentence-card";
      const meta = document.createElement("small"); meta.textContent = r.category + " · " + r.title;
      const body = document.createElement("p"); body.textContent = r.sentence;
      const use = document.createElement("button"); use.type = "button"; use.className = "primary"; use.textContent = "Use in chat";
      use.addEventListener("click", () => {
        const input = $("message"); const form = $("chatForm");
        if (input) { input.value = r.sentence; input.dispatchEvent(new Event("input", { bubbles: true })); }
        $("sentenceBrowserDialog")?.close();
        input?.focus();
        if (form) form.requestSubmit();
      });
      card.append(meta, body, use); list.append(card);
    });
    $("sentencePageInfo").textContent = filtered.length ? "Page " + page + " of " + pages + " · " + filtered.length.toLocaleString() + " sentences" : "No matching sentences";
    $("sentencePrev").disabled = page <= 1;
    $("sentenceNext").disabled = page >= pages;
  }
  function install() {
    if ($("sentenceBrowserDialog")) return;
    const button = document.createElement("button");
    button.type = "button"; button.className = "side-row"; button.id = "browseSentencesBtn";
    button.textContent = "📚 Browse 10,000 Offline Sentences";
    const anchor = $("offlineToolsBtn");
    if (anchor?.parentNode) anchor.insertAdjacentElement("afterend", button);
    button.addEventListener("click", open);
    const dialog = document.createElement("dialog"); dialog.id = "sentenceBrowserDialog"; dialog.className = "settings-dialog sentence-browser";
    dialog.innerHTML = '<div class="settings-inner"><div class="dialog-head"><div><span class="eyebrow">OFFLINE KNOWLEDGE</span><h2>Browse 10,000 Offline Sentences</h2></div><button type="button" class="close" id="sentenceClose" aria-label="Close">×</button></div><p class="muted">Browse sentences extracted from Dax’s offline encyclopedia. Search, filter by topic, or jump to a random sentence.</p><div class="sentence-controls"><input id="sentenceSearch" type="search" placeholder="Search sentences or topics…" aria-label="Search sentences"><select id="sentenceCategory" aria-label="Filter category"><option>All</option><option>Science</option><option>History</option><option>Geography</option><option>Technology</option><option>Maths</option><option>Language</option><option>General Knowledge</option></select><button type="button" id="sentenceRandom">🎲 Random</button></div><p id="sentenceStatus" class="who" role="status">Ready to load offline sentences.</p><div id="sentenceList" class="sentence-list"></div><div class="sentence-pagination"><button type="button" id="sentencePrev">← Previous</button><strong id="sentencePageInfo">Page 1</strong><button type="button" id="sentenceNext">Next →</button></div></div>';
    document.body.append(dialog);
    $("sentenceClose").addEventListener("click", () => dialog.close());
    $("sentenceSearch").addEventListener("input", () => { page = 1; render(); });
    $("sentenceCategory").addEventListener("change", () => { page = 1; render(); });
    $("sentencePrev").addEventListener("click", () => { page--; render(); });
    $("sentenceNext").addEventListener("click", () => { page++; render(); });
    $("sentenceRandom").addEventListener("click", () => {
      if (!records.length) return;
      const item = records[Math.floor(Math.random() * records.length)];
      $("sentenceSearch").value = ""; $("sentenceCategory").value = "All"; page = Math.floor(records.indexOf(item) / PAGE_SIZE) + 1; render();
    });
  }
  const style = document.createElement("style");
  style.textContent = '.sentence-browser{width:min(900px,96vw);max-width:900px}.sentence-controls{display:grid;grid-template-columns:minmax(0,1fr) 170px auto;gap:8px;margin:14px 0}.sentence-controls input,.sentence-controls select,.sentence-controls button,.sentence-pagination button{min-width:0;padding:11px;border:1px solid var(--line);border-radius:10px;background:var(--panel2);color:var(--text)}.sentence-list{display:grid;gap:9px;max-height:48vh;overflow:auto}.sentence-card{border:1px solid var(--line);border-radius:12px;padding:12px;background:var(--panel)}.sentence-card small{color:var(--muted)}.sentence-card p{line-height:1.5;margin:8px 0}.sentence-card button{padding:7px 11px}.sentence-pagination{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px}.sentence-pagination strong{font-size:12px;text-align:center}.sentence-pagination button:disabled{opacity:.4;cursor:not-allowed}@media(max-width:600px){.sentence-controls{grid-template-columns:1fr 1fr}.sentence-controls input{grid-column:1/-1}.sentence-pagination strong{font-size:10px}}';
  document.head.append(style);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install); else install();
})();