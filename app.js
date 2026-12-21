const $ = (id) => document.getElementById(id);
const form = $("chatForm"), input = $("message"), conversation = $("conversation");
const welcome = $("welcome"), sendBtn = $("sendBtn"), dialog = $("setupDialog");

let me = { type: "user", remaining: null, unlimited: true };
let netOnline = navigator.onLine;   // real connection state (wifi AND server reachable); see "Connection detection" below
let forceOffline = false; try { forceOffline = localStorage.getItem("dax_force_offline") === "1"; } catch {}   // manual Offline mode switch
const isOnline = () => !forceOffline && netOnline && navigator.onLine;
window.daxIsOnline = () => isOnline(); let chats = [];               // [{id, title, updated}]
let current = newChat();      // {id, title, messages:[{role, content}], updated}

function rid() { return Array.from(crypto.getRandomValues(new Uint8Array(9)), b => b.toString(16).padStart(2, "0")).join(""); }
function newChat() { return { id: rid(), title: "New chat", messages: [], updated: Date.now() }; }
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
const scrollEnd = () => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });

// ---------- Storage: chats are saved on THIS device (localStorage). Use Save/Load backup to copy them. ----------
const ME_CACHE = "dax_me_cache";
const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

// Personality, appearance and task assistant settings are stored locally.
const PREF_KEY = "dax_v6_preferences";
const TASK_KEY = "dax_v6_tasks";
const preferences = Object.assign({ personality: "friendly", responseDetail: "adaptive", theme: "midnight", accent: "", textSize: "medium" }, lsGet(PREF_KEY, {}));
const readTasks = () => { const v = lsGet(TASK_KEY, []); return Array.isArray(v) ? v : []; };
const writeTasks = v => lsSet(TASK_KEY, v.slice(0, 100));
const HEX = /^#[0-9a-fA-F]{6}$/;
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); const c = s => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f))); return "#" + [16, 8, 0].map(s => c(s).toString(16).padStart(2, "0")).join(""); }
function applyPreferences() {
  document.body.dataset.theme = preferences.theme;
  document.body.dataset.textsize = preferences.textSize || "medium";
  const accent = HEX.test(preferences.accent) ? preferences.accent : "";
  if (accent) { document.body.style.setProperty("--brand", accent); document.body.style.setProperty("--brand2", shade(accent, .62)); document.body.style.setProperty("--brand-soft", shade(accent, 1.25)); }
  else { ["--brand", "--brand2", "--brand-soft"].forEach(k => document.body.style.removeProperty(k)); }
  const p = $("personalitySelect"), d = $("detailSelect"), t = $("themeSelect"), z = $("textSizeSelect");
  if (p) p.value = preferences.personality;
  if (d) d.value = preferences.responseDetail;
  if (t) t.value = preferences.theme;
  if (z) z.value = preferences.textSize || "medium";
  document.querySelectorAll("#accentSwatches .swatch[data-color]").forEach(b => b.setAttribute("aria-checked", String(b.dataset.color === accent)));
  const cu = $("accentCustom"); if (cu && accent) cu.value = accent;
  const custom = document.querySelector("#accentSwatches .custom");
  if (custom) custom.classList.toggle("on", Boolean(accent) && ![...document.querySelectorAll("#accentSwatches .swatch[data-color]")].some(b => b.dataset.color === accent));
  const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = preferences.theme === "light" ? "#f4f5fa" : "#07070d";
}
function savePreference(key, value) { preferences[key] = value; lsSet(PREF_KEY, preferences); applyPreferences(); }
function renderTasks() {
  const host = $("taskList"); if (!host) return;
  host.innerHTML = "";
  const tasks = readTasks();
  if (!tasks.length) { host.appendChild(el("small", "task-empty", "No tasks yet. Add one below or tell Dax: add task: revise fractions.")); return; }
  tasks.forEach(task => {
    const row = el("div", "task-row"), label = el("label", "task-label"), check = el("input");
    check.type = "checkbox"; check.checked = Boolean(task.done);
    check.addEventListener("change", () => { const all = readTasks(); const item = all.find(x => x.id === task.id); if (item) item.done = check.checked; writeTasks(all); renderTasks(); });
    const taskText = el("span", "task-text", task.text);
    if (task.done) taskText.classList.add("done");
    label.append(check, taskText);
    const del = el("button", "task-delete", "×"); del.type = "button"; del.title = "Delete task";
    del.addEventListener("click", () => { writeTasks(readTasks().filter(x => x.id !== task.id)); renderTasks(); });
    row.append(label, del); host.appendChild(row);
  });
}
function addTask(text) {
  const value = cleanTask(text); if (!value) return false;
  const tasks = readTasks(); tasks.unshift({ id: rid(), text: value, done: false, created: Date.now() }); writeTasks(tasks); renderTasks(); return true;
}
function cleanTask(value) { return String(value || "").replace(/\s+/g, " ").trim().slice(0, 180); }
function taskCommand(raw) {
  const text = String(raw || "").trim();
  let m = text.match(/^(?:add|create|remember) task\s*[:\-]?\s*(.+)$/i);
  if (m) return addTask(m[1]) ? `Added to your task list: ${cleanTask(m[1])}` : "Tell me what task to add.";
  if (/^(?:show|list|view) (?:my )?tasks$|^my tasks$/i.test(text)) {
    const tasks = readTasks(); if (!tasks.length) return "Your task list is empty. Try: add task: revise fractions.";
    return "Your tasks:\n" + tasks.map((x,i)=>`${i+1}. ${x.done ? "[Done]" : "[ ]"} ${x.text}`).join("\n");
  }
  m = text.match(/^(?:complete|finish|done with) task\s*[:\-]?\s*(.+)$/i);
  if (m) { const q=m[1].toLowerCase(), tasks=readTasks(); const item=tasks.find(x=>x.text.toLowerCase()===q || x.text.toLowerCase().includes(q)); if(!item) return `I couldn't find a task matching “${m[1]}”. Say “show my tasks” to see your list.`; item.done=true; writeTasks(tasks); renderTasks(); return `Marked as complete: ${item.text}`; }
  return null;
}
// Guests keep their old key so existing chats stay; each account gets its own key on this device.
const chatsKey = () => me.type === "guest" ? "dax_ai_guest_chats_v1" : "dax_chats_v2:" + (me.email || "user");
const lsAll = () => { const a = lsGet(chatsKey(), []); return Array.isArray(a) ? a : []; };
function lsSave(arr) {
  try {
    localStorage.setItem(chatsKey(), JSON.stringify(arr)); return true;
  }
  catch { alert("This device's storage is full, so the chat could not be saved. Use Save backup, then delete some old chats."); return false; }
}

async function listChats() {
  return lsAll().map(c => ({ id: c.id, title: c.title, updated: c.updated, pinned: !!c.pinned, folder: c.folder || "", blob: (c.title + " " + (c.messages || []).map(m => m.content).join(" ")).toLowerCase().slice(0, 30000) }))
    .sort((a, b) => (b.pinned - a.pinned) || (b.updated - a.updated));
}
async function togglePin(id) {
  const all = lsAll(), c = all.find(x => x.id === id); if (!c) return;
  c.pinned = !c.pinned; lsSave(all);
  if (current.id === id) current.pinned = c.pinned;
  toast(c.pinned ? "Chat pinned." : "Chat unpinned.");
  await refreshList();
}
async function loadChat(id) { window.daxTemporaryChat = false; return lsAll().find(c => c.id === id) || null; }
const privateChatKey = () => "dax_private_chat_v1:" + (me.type === "guest" ? "guest" : (me.email || "user"));
async function saveChat(chat, opts = {}) {
  if (window.daxTemporaryChat) return;
  if (opts.touch !== false) chat.updated = Date.now();
  if (window.daxPrivateChat) {
    // Private mode uses a separate on-device store and never appears in normal Chat History.
    try { localStorage.setItem(privateChatKey(), JSON.stringify(chat)); }
    catch { toast("Private chat could not be saved: device storage is full."); }
    return;
  }
  const all = lsAll().filter(c => c.id !== chat.id);
  all.unshift(chat); lsSave(all);
}
async function deleteChat(id) { lsSave(lsAll().filter(c => c.id !== id)); }
const saveChatSafe = saveChat;

// ---------- Backup: download all chats as a file, or load them back ----------
const isThumb = (s) => typeof s === "string" && s.length < 120000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s);
function cleanChat(c) {
  if (!c || typeof c.id !== "string" || !/^[a-zA-Z0-9_-]{6,40}$/.test(c.id) || !Array.isArray(c.messages)) return null;
  const messages = c.messages.filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map(m => ({ role: m.role, content: m.content.slice(0, 20000), ...(isThumb(m.image) ? { image: m.image } : {}), ...(typeof m.fileName === "string" ? { fileName: m.fileName.slice(0, 100) } : {}), ...(typeof m.id === "string" && /^[a-f0-9]{18}$/.test(m.id) ? { id: m.id } : {}), ...(m.feedback === "up" || m.feedback === "down" ? { feedback: m.feedback } : {}) }));
  return { id: c.id, title: String(c.title || "Chat").slice(0, 80), updated: Number(c.updated) || Date.now(), messages, ...(c.pinned === true ? { pinned: true } : {}), ...(typeof c.folder === "string" ? { folder: c.folder.slice(0,40) } : {}) };
}
function saveBackup() {
  const data = { app: "dax-ai", version: 6, exported: new Date().toISOString(), email: me.email || null, account: me.email ? lsGet("dax_account:" + me.email, null) : null, chats: lsAll(), memory: window.daxMemory?.facts?.() || [], preferences, tasks: readTasks(), timetable: readTimetable(), assistants: (() => { try { return JSON.parse(localStorage.getItem("dax_v10_custom_assistants") || "[]"); } catch { return []; } })(), activeAssistant: localStorage.getItem("dax_v10_active_assistant") || "" };
  const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
  const a = el("a"); a.href = url; a.download = `dax-ai-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  ["saveAllBtn", "backupSave"].forEach(id => { const b = $(id), lbl = b.querySelector(".lbl") || b, t = lbl.textContent; lbl.textContent = id === "saveAllBtn" ? "✓ Saved" : "✓ Saved to your device"; setTimeout(() => { lbl.textContent = t; }, 2200); });
}
async function loadBackup(file) {
  try {
    const data = JSON.parse(await file.text());
    if (data?.app !== "dax-ai" || !Array.isArray(data.chats)) throw new Error("bad file");
    const acc = data.account;
    if (data.email && acc && /^[a-f0-9]{32}$/.test(acc.salt) && /^[a-f0-9]{128}$/.test(acc.hash))
      lsSet("dax_account:" + String(data.email).toLowerCase(), { salt: acc.salt, hash: acc.hash, created: acc.created });
    const byId = new Map(lsAll().map(c => [c.id, c]));
    let added = 0;
    for (const raw of data.chats) {
      const c = cleanChat(raw); if (!c) continue;
      const old = byId.get(c.id);
      if (!old || c.updated > old.updated) { byId.set(c.id, c); added++; }
    }
    lsSave([...byId.values()].sort((a, b) => b.updated - a.updated));
    if (Array.isArray(data.memory)) { for (const fact of data.memory.slice(0, 50)) window.daxMemory?.saveFact?.(fact); }
    if (data.preferences && typeof data.preferences === "object") {
      for (const key of ["personality", "responseDetail", "theme", "textSize"]) if (typeof data.preferences[key] === "string") preferences[key] = data.preferences[key];
      if (typeof data.preferences.accent === "string" && (data.preferences.accent === "" || HEX.test(data.preferences.accent))) preferences.accent = data.preferences.accent;
      lsSet(PREF_KEY, preferences); applyPreferences();
    }
    if (Array.isArray(data.tasks)) writeTasks(data.tasks.filter(x => x && typeof x.text === "string").slice(0, 100));
    if (Array.isArray(data.timetable)) writeTimetable(data.timetable);
    if (Array.isArray(data.assistants)) { const safe = data.assistants.filter(a => a && typeof a.name === "string" && typeof a.instructions === "string").map(a => ({ id: String(a.id || rid()), name: a.name.slice(0,60), emoji: String(a.emoji || "🤖").slice(0,4), description: String(a.description || "").slice(0,500), instructions: a.instructions.slice(0,6000), updated: Number(a.updated) || Date.now() })); lsSet("dax_v10_custom_assistants", safe); if (typeof data.activeAssistant === "string") lsSet("dax_v10_active_assistant", data.activeAssistant); }
    renderTasks(); renderTimetable();
    await refreshList();
    alert(`Backup loaded. ${added} chat${added === 1 ? "" : "s"} added or updated.`);
  } catch { alert("That doesn't look like a Dax AI backup file."); }
}

// ---------- Offline timetable and local storage manager ----------
const TIMETABLE_KEY = "dax_v7_timetable";
const readTimetable = () => { const a = lsGet(TIMETABLE_KEY, []); return Array.isArray(a) ? a : []; };
const writeTimetable = a => lsSet(TIMETABLE_KEY, a.slice(0, 100));
function renderTimetable() {
  const host = $("timetableList"); if (!host) return; host.innerHTML = "";
  const days = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
  const items = readTimetable().sort((a,b) => days.indexOf(a.day)-days.indexOf(b.day) || String(a.time).localeCompare(String(b.time)));
  if (!items.length) { host.appendChild(el("small", "task-empty", "No timetable entries yet.")); return; }
  items.forEach(item => { const row=el("div","task-row"), label=el("span","task-text",`${item.day} · ${item.time} · ${item.subject}`), del=el("button","task-delete","×"); del.type="button"; del.title="Delete timetable entry"; del.addEventListener("click",()=>{writeTimetable(readTimetable().filter(x=>x.id!==item.id));renderTimetable();}); row.append(label,del); host.appendChild(row); });
}
function addTimetableEntry() {
  const day=$("timetableDay").value, time=$("timetableTime").value.trim(), subject=$("timetableSubject").value.trim();
  if (!time || !subject) return toast("Enter a time and subject first.");
  const items=readTimetable(); items.push({id:rid(),day,time:time.slice(0,30),subject:subject.slice(0,70)}); writeTimetable(items); $("timetableTime").value=""; $("timetableSubject").value=""; renderTimetable(); toast("Timetable entry saved offline.");
}


// ---------- Rendering ----------
let chatQuery = "", pinnedOnly = false, folderQuery = "";
function renderList() {
  const list = $("chatList"); list.innerHTML = "";
  if (!chats.length) { list.appendChild(el("div", "chat-empty", "No saved chats yet.")); return; }
  const q = chatQuery.trim().toLowerCase();
  const folderSelect = $("folderFilter");
  if (folderSelect) { const selected = folderSelect.value; const folders = [...new Set(lsAll().map(c => (c.folder || "").trim()).filter(Boolean))].sort((a,b) => a.localeCompare(b)); folderSelect.innerHTML = '<option value="">All folders</option>' + folders.map(f => `<option value="${f.replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]))}">${f.replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]))}</option>`).join(""); folderSelect.value = folders.includes(selected) ? selected : ""; folderQuery = folderSelect.value; }
  const shown = chats.filter(c => (!pinnedOnly || c.pinned) && (!q || c.blob.includes(q)) && (!folderQuery || (c.folder || "") === folderQuery));
  if (!shown.length) { list.appendChild(el("div", "chat-empty", pinnedOnly && !q ? "No pinned chats yet. Tap the pin on a chat." : "No chats match your search.")); return; }
  const addRow = c => {
    const row = el("div", "chat-item" + (c.id === current.id ? " active" : "") + (c.pinned ? " pinned" : ""));
    if (c.folder) row.title = "Folder: " + c.folder;
    const open = el("button", "open", c.title); open.type = "button"; open.title = c.title;
    open.addEventListener("click", () => openChat(c.id));
    const pin = el("button", "pin"); pin.type = "button"; pin.setAttribute("aria-pressed", String(!!c.pinned));
    pin.setAttribute("aria-label", c.pinned ? "Unpin chat" : "Pin chat"); pin.title = c.pinned ? "Unpin chat" : "Pin chat";
    pin.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6l-1 6 3 3v2H7v-2l3-3zM12 14v7"/></svg>';
    pin.addEventListener("click", e => { e.stopPropagation(); togglePin(c.id); });
    const del = el("button", "del", "✕"); del.type = "button"; del.setAttribute("aria-label", "Delete chat");
    del.addEventListener("click", async e => {
      e.stopPropagation();
      if (!confirm("Delete this chat?")) return;
      await deleteChat(c.id);
      if (c.id === current.id) { current = newChat(); renderConversation(); }
      await refreshList();
    });
    const rename = el("button", "act", "✎"); rename.type = "button"; rename.title = "Rename chat"; rename.setAttribute("aria-label", "Rename chat");
    rename.addEventListener("click", e => { e.stopPropagation(); const next = prompt("Rename this chat:", c.title); if (next === null) return; const title = next.trim().slice(0, 80); if (!title) return toast("Chat name cannot be empty."); const all = lsAll(), target = all.find(x => x.id === c.id); if (target) { target.title = title; lsSave(all); } if (current.id === c.id) current.title = title; refreshList(); toast("Chat renamed."); });
    const folderBtn = el("button", "act", "▣"); folderBtn.type = "button"; folderBtn.title = "Move to folder";
    folderBtn.addEventListener("click", e => { e.stopPropagation(); const f = prompt("Folder name (e.g. School, Work, Personal, Projects). Leave blank to remove:", c.folder || ""); if (f === null) return; const all = lsAll(), target = all.find(x => x.id === c.id); if (target) { target.folder = f.trim().slice(0,40); if (!target.folder) delete target.folder; lsSave(all); } refreshList(); toast(f.trim() ? "Chat moved to " + f.trim() : "Chat removed from folder"); });
    row.append(open, rename, folderBtn, pin, del); list.appendChild(row);
  };
  const pinned = shown.filter(c => c.pinned), rest = shown.filter(c => !c.pinned);
  if (pinned.length && !pinnedOnly) list.appendChild(el("div", "list-label", "PINNED"));
  pinned.forEach(addRow);
  if (rest.length) { if (pinned.length) list.appendChild(el("div", "list-label", "ALL CHATS")); rest.forEach(addRow); }
}
async function refreshList() { chats = await listChats(); renderList(); }

// ---------- Icons, toast, small helpers ----------
const ICONS = {
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  refresh: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
  volume: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
  up: '<path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/>',
  down: '<path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
  edit: '<path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>'
};
const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
let toastTimer;
function toast(msg) {
  const t = $("toast"); t.textContent = msg; t.hidden = false;
  requestAnimationFrame(() => t.classList.add("show"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.classList.remove("show"); setTimeout(() => { if (!t.classList.contains("show")) t.hidden = true; }, 220); }, 2400);
}
let busy = false, abortCtl = null, speaking = null;
const attachCache = new Map();   // message id -> { photo, file } kept in memory so Regenerate/Edit can resend attachments
const canSpeak = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
const findMsg = (id) => current.messages.findIndex(m => m.id === id);
function ensureIds(chat) { for (const m of chat.messages) if (!m.id) m.id = rid(); }
function setBusy(on) {
  busy = on; sendBtn.disabled = on; sendBtn.hidden = on; $("stopBtn").hidden = !on;
  document.body.classList.toggle("is-busy", on);
}

// ---------- Rendering ----------
function appendUser(text, image, fileName, id) {
  const t = el("article", "turn"), row = el("div", "user-row"), b = el("div", "user-bubble");
  if (fileName) b.appendChild(el("span", "file-tag", "📄 " + fileName));
  if (image) { const im = el("img"); im.src = image; im.alt = "Attached photo"; b.appendChild(im); }
  if (text) b.appendChild(document.createTextNode(text));
  row.appendChild(b); t.appendChild(row); conversation.appendChild(t);
  if (id) addEditButton(t, id);
  return t;
}
function addEditButton(turn, id) {
  const row = turn.querySelector(".user-row"); if (!row || row.querySelector(".edit-btn")) return;
  row.dataset.mid = id;
  const b = el("button", "act edit-btn"); b.type = "button"; b.dataset.act = "edit";
  b.title = "Edit message"; b.setAttribute("aria-label", "Edit message"); b.innerHTML = icon("edit");
  row.appendChild(b);
}
function addActionBar(wrap, m) {
  wrap.dataset.mid = m.id;
  const bar = el("div", "msg-actions"); bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", "Response actions");
  bar.innerHTML =
    `<button type="button" class="act" data-act="copy" title="Copy" aria-label="Copy response">${icon("copy")}</button>` +
    `<button type="button" class="act" data-act="regen" title="Regenerate" aria-label="Regenerate response">${icon("refresh")}</button>` +
    `<button type="button" class="act" data-act="branch" title="Branch this conversation" aria-label="Branch this conversation">⑂</button>` +
    (canSpeak ? `<button type="button" class="act" data-act="speak" title="Read aloud" aria-label="Read aloud" aria-pressed="false">${icon("volume")}</button>` : "") +
    `<button type="button" class="act" data-act="up" title="Good response" aria-label="Good response" aria-pressed="${m.feedback === "up"}">${icon("up")}</button>` +
    `<button type="button" class="act dislike" data-act="down" title="Bad response / report" aria-label="Bad response / report" aria-pressed="${m.feedback === "down"}">${icon("down")}</button>` +
    `<button type="button" class="act" data-act="summarize" title="Summarize this answer" aria-label="Summarize this answer">${icon("list")}</button>` +
    `<button type="button" class="act" data-act="share" title="Share" aria-label="Share response">${icon("share")}</button>`;
  wrap.appendChild(bar);
}
// Show ``` fenced code as proper code blocks with a Copy button. Everything else stays plain text.
function renderRich(host, text) {
  const re = /```([\w+#.-]*)[ \t]*\n?([\s\S]*?)```/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) host.appendChild(document.createTextNode(text.slice(last, m.index)));
    const code = m[2].replace(/\n$/, "");
    if ((m[1] || "").toLowerCase() === "dax-chart") {
      try {
        const spec = JSON.parse(code);
        const allowed = new Set(["bar", "line", "pie", "doughnut"]);
        if (!allowed.has(spec.type) || !Array.isArray(spec.labels) || !Array.isArray(spec.datasets) || !spec.datasets.length) throw new Error("Invalid chart data");
        const labels = spec.labels.slice(0, 40).map(x => String(x).slice(0, 80));
        const datasets = spec.datasets.slice(0, 5).map(ds => ({
          label: String(ds.label || "Value").slice(0, 80),
          data: Array.isArray(ds.data) ? ds.data.slice(0, labels.length).map(Number) : [],
          borderWidth: 2,
          tension: 0.25
        }));
        if (datasets.some(ds => ds.data.length !== labels.length || ds.data.some(v => !Number.isFinite(v)))) throw new Error("Chart values do not match labels");
        const card = el("section", "dax-chart-card");
        card.appendChild(el("h3", "dax-chart-title", String(spec.title || "Dax data chart").slice(0, 120)));
        const canvasWrap = el("div", "dax-chart-canvas");
        const canvas = document.createElement("canvas");
        canvas.setAttribute("role", "img");
        canvas.setAttribute("aria-label", String(spec.title || "Data chart"));
        canvasWrap.appendChild(canvas); card.appendChild(canvasWrap);
        const table = el("table", "dax-chart-table");
        const head = document.createElement("tr");
        ["Category", ...datasets.map(ds => ds.label)].forEach(label => { const th = document.createElement("th"); th.textContent = label; head.appendChild(th); });
        const thead = document.createElement("thead"); thead.appendChild(head); table.appendChild(thead);
        const tbody = document.createElement("tbody");
        labels.forEach((label, i) => { const tr = document.createElement("tr"); const th = document.createElement("th"); th.textContent = label; tr.appendChild(th); datasets.forEach(ds => { const td = document.createElement("td"); td.textContent = String(ds.data[i]); tr.appendChild(td); }); tbody.appendChild(tr); });
        table.appendChild(tbody); card.appendChild(table);
        if (typeof window.Chart === "function") {
          const pie = spec.type === "pie" || spec.type === "doughnut";
          new window.Chart(canvas, { type: spec.type, data: { labels, datasets: datasets.map(ds => ({ ...ds, ...(pie ? {} : {}) })) }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: true, position: "bottom" }, title: { display: false } }, scales: pie ? {} : { y: { beginAtZero: true } } } });
          table.hidden = true;
        } else {
          card.appendChild(el("p", "dax-chart-note", "Chart library unavailable; showing the data table instead."));
        }
        host.appendChild(card);
      } catch {
        const box = el("div", "code-block");
        box.appendChild(el("div", "code-head", "Chart data"));
        const pre = el("pre"); pre.appendChild(el("code", null, code)); box.appendChild(pre); host.appendChild(box);
      }
    } else {
      const box = el("div", "code-block");
      const head = el("div", "code-head"); head.appendChild(el("span", "code-lang", m[1] || "code"));
      const btn = el("button", "code-copy", "Copy"); btn.type = "button";
      btn.addEventListener("click", async () => { await copyText(code); btn.textContent = "Copied"; setTimeout(() => { btn.textContent = "Copy"; }, 1400); });
      head.appendChild(btn);
      const pre = el("pre"); pre.appendChild(el("code", null, code));
      box.append(head, pre); host.appendChild(box);
    }
    last = re.lastIndex;
  }
  if (last < text.length) host.appendChild(document.createTextNode(text.slice(last)));
}
function appendAnswer(turn, m) {
  const wrap = el("div", "answer");
  wrap.appendChild(el("div", "answer-label", "✳ DAX AI · ANSWER"));
  if (m.content) {
    const content = el("div", "answer-content" + (m.error ? " error" : ""));
    const marker = "\n\nSources checked:\n";
    const at = m.content.indexOf(marker);
    if (at >= 0) {
      renderRich(content, m.content.slice(0, at));
      const sourceBox = el("div", "research-sources");
      sourceBox.appendChild(el("strong", "research-sources-title", "Sources checked"));
      m.content.slice(at + marker.length).split("\n").forEach(line => {
        const match = line.match(/^\s*\d+\.\s*(.*?)\s+—\s+(https?:\/\/\S+)\s*$/);
        if (!match) return;
        const link = el("a", "research-source", match[1]); link.href = match[2]; link.target = "_blank"; link.rel = "noopener noreferrer";
        sourceBox.appendChild(link);
      });
      content.appendChild(sourceBox);
    } else renderRich(content, m.content);
    wrap.appendChild(content);
  }
  if (m.warning) wrap.appendChild(el("div", "warning", m.warning));
  if (m.id && !m.error) addActionBar(wrap, m);
  if (m.id && !m.error) {
    const follow = el("div", "followups");
    ["Explain more", "Give an example", "Quiz me on this"].forEach(label => {
      const b = el("button", "followup", label); b.type = "button";
      b.addEventListener("click", () => { input.value = label + ": " + (m.content || "the previous answer").slice(0, 120); input.dispatchEvent(new Event("input")); input.focus(); });
      follow.appendChild(b);
    });
    wrap.appendChild(follow);
  }
  turn.appendChild(wrap);
}
function renderConversation(opts = {}) {
  stopSpeaking();
  ensureIds(current);
  conversation.innerHTML = "";
  welcome.hidden = current.messages.length > 0;
  for (let i = 0; i < current.messages.length; i++) {
    const m = current.messages[i];
    if (m.role === "user") { const t = appendUser(m.content, m.image, m.fileName, m.id); const n = current.messages[i + 1]; if (n && n.role === "assistant") { appendAnswer(t, n); i++; } }
    else { const t = el("article", "turn"); conversation.appendChild(t); appendAnswer(t, m); }
  }
  renderList();
  if (!opts.keepScroll) window.scrollTo(0, 0);
}
async function openChat(id) {
  const chat = await loadChat(id);
  if (!chat) return;
  current = chat; renderConversation();
  closeSidebar();
}

// ---------- Who / limits ----------
function renderWho() {
  const prefix = "";
  $("whoText").textContent = `${prefix}Unlimited Dax messages`;
  $("logoutBtn").textContent = "Clear this device's chat history";
  $("whoEmail").textContent = "No account required · chats stay in this browser profile";
}
// Keep a scrambled copy of the account on this device so it can be restored if the server forgets it.
async function rememberAccount() {
  if (me.type !== "user" || !me.email || !isOnline()) return;
  try { const r = await fetch("/api/account-record"); if (r.ok) lsSet("dax_account:" + me.email, await r.json()); } catch {}
}
async function loadMe() {
  me = { type: "guest", remaining: null, unlimited: true, email: null };
  try { if (!forceOffline) { const r = await fetch("/api/me"); if (r.ok) me = await r.json(); } } catch {}
  me.email = null; me.type = "guest"; renderWho(); lsSet(ME_CACHE, me);
}

async function checkHealth() {
  try {
    if (forceOffline) throw new Error("offline mode");
    const r = await fetch("/api/health");
    const d = await r.json();
    const ready = Boolean(d.configured?.gemini);
    ["gemini"].forEach(key => { const e = $("dot-" + key); if (e) e.classList.toggle("ready", Boolean(d.configured?.[key])); });
    if ($("statusTitle")) $("statusTitle").textContent = ready ? "Dax AI connected" : "AI not configured";
    if ($("statusText")) $("statusText").textContent = ready ? "Gemini ready" : "Add your Gemini key to the server";
    document.querySelector(".status-light")?.classList.toggle("ready", ready);
  } catch {
    if ($("statusTitle")) $("statusTitle").textContent = forceOffline ? "Offline mode is on" : navigator.onLine ? "Can't reach Dax's server" : "You're offline";
    if ($("statusText")) $("statusText").textContent = "Basic replies still work";
  }
}

// ---------- Sending ----------
function textHistory() {
  const recent = current.messages.slice(-10).map(m => ({ role: m.role, content: m.content }));
  const lastUserText = [...current.messages].reverse().find(m => m.role === "user")?.content || "";
  const memory = window.daxMemory?.context?.(lastUserText);
  if (memory) recent.unshift({ role: "assistant", content: memory });
  return recent;
}

// ---------- Photos: shrink on this device, send to Gemini, keep a small thumbnail in the chat ----------
const PHOTO_DEFAULT = "Scan this photo.";
let pendingPhoto = null;   // { data: base64 JPEG, thumb: small data URL }
function setPhoto(p) { pendingPhoto = p || null; $("photoPreview").hidden = !p; if (p) $("photoThumb").src = p.thumb; }
function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("bad image")); };
    img.src = url;
  });
}
function scaleJpeg(img, maxSide, quality) {
  const w0 = img.naturalWidth, h0 = img.naturalHeight, k = Math.min(1, maxSide / Math.max(w0, h0));
  const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w0 * k)); c.height = Math.max(1, Math.round(h0 * k));
  const ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", quality);
}
async function preparePhoto(file) {
  if (!file.type.startsWith("image/")) throw new Error("not an image");
  const img = await loadImage(file);
  let full = scaleJpeg(img, 1280, 0.85);
  if (full.length > 3000000) full = scaleJpeg(img, 1024, 0.7);
  return { data: full.split(",")[1], thumb: scaleJpeg(img, 200, 0.7) };
}
async function onPhotoPicked(e) {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try { setPhoto(await preparePhoto(f)); input.focus(); } catch { alert("Couldn't read that photo. Try a JPG or PNG."); }
}
$("photoInput").addEventListener("change", onPhotoPicked);
$("cameraInput").addEventListener("change", onPhotoPicked);

// ---------- Files: PDFs go to Gemini to read; text files are sent as text ----------
const FILE_DEFAULT = "Summarize this file.";
let pendingFile = null;   // { name, mimeType, data } for a PDF, or { name, text } for a text file
function setFile(f) { pendingFile = f || null; $("fileChip").hidden = !f; if (f) $("fileChipName").textContent = "📄 " + f.name; }
async function prepareFile(file) {
  const name = file.name.slice(0, 100);
  if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
    if (file.size > 2800000) throw new Error("That PDF is over 2.8 MB. Try a smaller one.");
    const data = await new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(String(r.result).split(",")[1]); r.onerror = reject; r.readAsDataURL(file); });
    return { name, mimeType: "application/pdf", data };
  }
  const videoTypes = ["video/mp4", "video/webm", "video/quicktime", "video/mpeg"];
  const videoType = videoTypes.includes(file.type) ? file.type : (/\.mp4$/i.test(name) ? "video/mp4" : /\.webm$/i.test(name) ? "video/webm" : /\.(mov|qt)$/i.test(name) ? "video/quicktime" : /\.mpeg$/i.test(name) ? "video/mpeg" : "");
  if (videoType) {
    if (file.size > 5800000) throw new Error("Videos can be up to 5.8 MB in this build. Try a shorter or compressed clip.");
    const data = await new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(String(r.result).split(",")[1]); r.onerror = reject; r.readAsDataURL(file); });
    return { name, mimeType: videoType, data };
  }
  if (file.size > 400000) throw new Error("Text files can be up to about 400 KB.");
  const text = await file.text();
  if (text.includes("\u0000")) throw new Error("That doesn't look like a PDF or text file.");
  return { name, text: text.slice(0, 40000) };
}
$("fileInput").addEventListener("change", async e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try { setFile(await prepareFile(f)); input.focus(); } catch (err) { alert(err.message || "Couldn't read that file."); }
});
$("fileRemove").addEventListener("click", () => setFile(null));

// Receive a video from the Face Tracker panel and prepare it for Gemini chat.
document.addEventListener("dax:send-video-to-chat", async event => {
  const detail = event.detail || {};
  if (!detail.file) return;
  try {
    const prepared = await prepareFile(detail.file);
    setFile(prepared);
    if (detail.prompt) input.value = detail.prompt;
    input.focus();
    input.dispatchEvent(new Event("input", { bubbles: true }));
    toast("Video attached. Review your question, then press Send.");
  } catch (err) { alert(err.message || "Couldn't attach that video."); }
});

// Browser speech recognition for dictating directly into the message box.
function startVoiceTyping() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return toast("Voice typing is not supported in this browser. Try Chrome.");
  const rec = new SR(); rec.lang = navigator.language || "en-US"; rec.interimResults = true; rec.continuous = false;
  const before = input.value; toast("Listening… speak your message.");
  rec.onresult = e => { let finalText = "", interim = ""; for (let i=e.resultIndex;i<e.results.length;i++) (e.results[i].isFinal ? finalText += e.results[i][0].transcript : interim += e.results[i][0].transcript); input.value = [before, finalText || interim].filter(Boolean).join(before ? " " : ""); input.focus(); };
  rec.onerror = e => toast(e.error === "not-allowed" ? "Allow microphone access to use voice typing." : "Voice typing stopped: " + e.error);
  rec.onend = () => { if (input.value.trim() !== before.trim()) toast("Voice text added to your message."); };
  try { rec.start(); } catch { toast("Voice typing is already starting. Try again in a moment."); }
}

// ---------- The + menu ----------
const plusBtn = $("plusBtn"), plusMenu = $("plusMenu");
function setPlus(open) { plusMenu.hidden = !open; plusBtn.setAttribute("aria-expanded", String(open)); }
plusBtn.addEventListener("click", e => { e.stopPropagation(); setPlus(plusMenu.hidden); });
document.addEventListener("click", e => { if (!plusMenu.hidden && !plusMenu.contains(e.target)) setPlus(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape") setPlus(false); });
plusMenu.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  setPlus(false);
  const act = b.dataset.act;
  if (act === "voice-type") startVoiceTyping();
  else if (act === "photo") $("photoInput").click();
  else if (act === "camera") $("cameraInput").click();
  else if (act === "file") $("fileInput").click();
  else if (act === "research") { $("style").value = "research"; input.focus(); toast("Deep Research Mode on."); }
  else if (act === "math-mode") { $("style").value = "math"; input.focus(); toast("Advanced Math on. Type your question in the message bar."); }
  else if (act === "coding") { $("style").value = "coding"; toast("Coding mode on. Ask for code, bugs or explanations."); input.focus(); }
  else if (act === "search-chats") openHistory({ search: true });
  else if (act === "pinned-chats") openHistory({ pinned: true });
  else if (act === "daily-knowledge") showDailyFact();
  else if (act === "export-txt") exportCurrentChat("txt");
  else if (act === "export-pdf") exportCurrentChat("pdf");
  else if (act === "template") { if (b.dataset.code) $("style").value = "coding"; input.value = b.dataset.text.replace(/\\n/g, "\n"); input.dispatchEvent(new Event("input")); input.focus(); }
});
$("photoRemove").addEventListener("click", () => setPhoto(null));

function restoreDraft(raw, photo, file) {
  input.value = [PHOTO_DEFAULT, FILE_DEFAULT].includes(raw) ? "" : raw;
  input.dispatchEvent(new Event("input")); setPhoto(photo); setFile(file);
}
async function offlineTurn(turn, text, photo, file, uid = rid(), aid = rid()) {
  let encyclopediaAnswer = null;
  if (!photo && !file && (/^(?:what is|what are|who is|where is|when was|define|explain|tell me about|what happened to)\s+/i.test(text.trim()) || /^what about (?:its|their|the) (?:history|background|characteristics|examples|definition)\??$/i.test(text.trim()))) {
    const topic = text.trim().replace(/^(?:what is|what are|who is|where is|when was|define|explain|tell me about|what happened to)\s+/i, "").replace(/[?.!]+$/, "");
    encyclopediaAnswer = await window.daxFindEncyclopediaTopic?.(topic);
  }
  const reply = { id: aid, role: "assistant", content: encyclopediaAnswer || window.daxOfflineReply(text, Boolean(photo || file), current.messages), warning: "Offline mode · using Dax’s built-in replies, saved chats and encyclopedia." };
  appendAnswer(turn, reply);
  current.messages.push({ id: uid, role: "user", content: text, ...(photo ? { image: photo.thumb } : {}), ...(file ? { fileName: file.name } : {}) }, reply);
  if (photo || file) attachCache.set(uid, { photo, file });
  addEditButton(turn, uid);
  if (current.title === "New chat") current.title = text.replace(/\s+/g, " ").slice(0, 40);
  await saveChatSafe(current);
  try { await refreshList(); } catch {}
  scrollEnd();
  return true;
}

// Builds the /api/chat request body.
function chatBody(text, history, photo, file) {
  const featurePrefix = window.daxFeaturePrefix || "";
  window.daxFeaturePrefix = "";
  const activeAssistant = window.daxStudio?.getActiveAssistant?.() || null;
  return JSON.stringify({
    message: featurePrefix + "If the user message is too unclear to answer reliably, ask one concise clarification question instead of guessing.\\n\\n" + text + (window.daxCustomInstructions ? "\\n\\nUser response preferences: " + window.daxCustomInstructions : "") + (window.daxLearningLevel ? "\\n\\nExplain at this learning level: " + window.daxLearningLevel : ""), style: $("style").value, history, personality: preferences.personality, responseDetail: preferences.responseDetail, assistant: activeAssistant,
    image: photo ? { mimeType: "image/jpeg", data: photo.data } : undefined,
    file: file ? (file.text !== undefined ? { name: file.name, text: file.text } : { name: file.name, mimeType: file.mimeType, data: file.data }) : undefined
  });
}

// Returns true when the message was answered and saved, false otherwise (error, stopped, ...).
async function sendMessage(raw, photo, file) {
  const text = raw;
  if (!text.trim() || busy) return false;
  window.daxMemory?.remember?.(text);

  welcome.hidden = true;
  const uid = rid(), aid = rid();
  const turn = appendUser(text, photo?.thumb, file?.name);
  // Local device clock works online and offline; no AI/API request is needed.
  if (/\b(what(?:'s| is) the time|tell me the time|current time|time now|what time is it|what(?:'s| is) today's date|what date is it|today's date)\b/i.test(text)) {
    const now = new Date();
    const timeText = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true }).format(now);
    const dateText = new Intl.DateTimeFormat(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" }).format(now);
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "device time zone";
    const reply = { id: aid, role: "assistant", content: `Your device's local time is ${timeText}.\nToday is ${dateText}.\nTime zone: ${zone}.`, warning: "Live device clock · works online and offline" };
    appendAnswer(turn, reply);
    current.messages.push({ id: uid, role: "user", content: text }, reply);
    addEditButton(turn, uid);
    if (current.title === "New chat") current.title = text.replace(/\s+/g, " ").slice(0, 40);
    await saveChatSafe(current);
    try { await refreshList(); } catch {}
    scrollEnd();
    return true;
  }
  if (!isOnline()) return offlineTurn(turn, text, photo, file, uid, aid);
  const loading = el("div", "loading"); loading.innerHTML = "<span></span><span></span><span></span>";
  loading.appendChild(document.createTextNode(" Asking your AI team…"));
  turn.appendChild(loading); scrollEnd();
  setBusy(true);
  const ctl = abortCtl = new AbortController();

  const historyBefore = textHistory();
  let sent = false;
  try {
    const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctl.signal, body: chatBody(text, historyBefore, photo, file) });
    if (response.status >= 502 && response.status <= 504) throw new TypeError("Server unavailable");   // server asleep or restarting
    const data = await response.json();
    loading.remove();
    const ok = response.ok && data.combined;
    if (!ok) {
      appendAnswer(turn, { content: data.error || `Request failed (${response.status}).`, error: true });
      restoreDraft(raw, photo, file);   // let them retry; failed turns aren't saved
    } else {
      const reply = { id: aid, role: "assistant", content: data.combined, warning: data.synthesisWarning || undefined };
      appendAnswer(turn, reply);
      current.messages.push({ id: uid, role: "user", content: text, ...(photo ? { image: photo.thumb } : {}), ...(file ? { fileName: file.name } : {}) }, reply);
      if (photo || file) attachCache.set(uid, { photo, file });
      addEditButton(turn, uid);
      if (current.title === "New chat") current.title = text.replace(/\s+/g, " ").slice(0, 40);
      me.remaining = data.remaining;
      renderWho();
      await saveChat(current);
      await refreshList();
      sent = true;
    }
  } catch (e) {
    loading.remove();
    if (e.name === "AbortError") {
      turn.remove(); restoreDraft(raw, photo, file);
      welcome.hidden = current.messages.length > 0;
      toast("Stopped.");
    } else if (!isOnline() || (e instanceof TypeError && !sent)) {
      setNet(false);   // the server can't be reached: switch to offline mode automatically
      sent = await offlineTurn(turn, text, photo, file, uid, aid);
    } else {
      appendAnswer(turn, { content: `Couldn't reach the app server. Make sure it is running, then try again. ${e.message}`, error: true });
      restoreDraft(raw, photo, file);
    }
  } finally {
    setBusy(false); abortCtl = null; input.focus(); scrollEnd();
  }
  return sent;
}

// ---------- V9 online productivity features ----------
const SHORTCUT_KEY = "dax_custom_shortcuts_v1";
const readShortcuts = () => { const v = lsGet(SHORTCUT_KEY, []); return Array.isArray(v) ? v : []; };
function renderShortcuts() {
  const host = $("shortcutList"); if (!host) return; host.innerHTML = "";
  readShortcuts().forEach((item, i) => {
    const row = el("div", "task-row"), label = el("span", "task-text", item.name + " — " + item.prompt.slice(0, 70));
    const use = el("button", "task-add-btn", "Use"); use.type = "button"; use.addEventListener("click", () => { input.value = item.prompt; input.focus(); settingsDialog.close(); });
    const del = el("button", "task-delete", "×"); del.type = "button"; del.addEventListener("click", () => { const a=readShortcuts(); a.splice(i,1); lsSet(SHORTCUT_KEY,a); renderShortcuts(); });
    row.append(label,use,del); host.appendChild(row);
  });
}
$("shortcutAdd")?.addEventListener("click", () => {
  const name=$("shortcutName").value.trim(), prompt=$("shortcutPrompt").value.trim();
  if (!name || !prompt) return toast("Enter a shortcut name and prompt.");
  const a=readShortcuts(); if(a.length>=12) return toast("You can save up to 12 shortcuts.");
  a.push({name:name.slice(0,30),prompt:prompt.slice(0,500)}); lsSet(SHORTCUT_KEY,a);
  $("shortcutName").value=""; $("shortcutPrompt").value=""; renderShortcuts(); toast("Shortcut saved.");
});
function exportCurrentChat(kind) {
  const lines = [current.title || "Dax AI Chat", "Exported: " + new Date().toLocaleString(), ""];
  current.messages.forEach(m => lines.push((m.role === "user" ? "YOU" : "DAX AI") + ":\n" + m.content + "\n"));
  const content=lines.join("\n");
  if(kind === "pdf") { const w=window.open("", "_blank"); if(!w) return toast("Allow pop-ups to print this chat."); w.document.write("<!doctype html><meta charset='utf-8'><title>Dax AI Chat</title><style>body{font:15px Arial;white-space:pre-wrap;line-height:1.5;padding:28px;max-width:850px;margin:auto}</style><h1>Dax AI Conversation</h1><pre></pre>"); w.document.querySelector("pre").textContent=content; w.document.close(); w.focus(); setTimeout(()=>w.print(),300); return; }
  const blob=new Blob([content],{type:"text/plain;charset=utf-8"}), url=URL.createObjectURL(blob), a=el("a"); a.href=url; a.download="dax-chat-"+new Date().toISOString().slice(0,10)+".txt"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),3000); toast("Chat exported.");
}
const dailyFacts = ["Octopuses have three hearts.","A day on Venus is longer than its year.","The Pacific Ocean is the largest ocean on Earth.","Plants use sunlight to turn water and carbon dioxide into sugars.","The human body has 206 bones in most adults.","Sound travels faster through water than through air.","The Fiji archipelago includes more than 300 islands."];
function showDailyFact(){ const key="dax_daily_fact_day", day=new Date().toDateString(); let n=lsGet(key,null); if(!n || n.day!==day){ n={day,index:Math.floor(Math.random()*dailyFacts.length)}; lsSet(key,n); } const fact=dailyFacts[n.index]; const uid=rid(); const reply={id:rid(),role:"assistant",content:"💡 Daily Knowledge\\n\\n"+fact,warning:"Saved daily fact · works offline"}; current.messages.push({id:uid,role:"user",content:"Show me today's daily knowledge."},reply); if(current.title==="New chat") current.title="Daily Knowledge"; renderConversation({keepScroll:true}); saveChat(current); refreshList(); toast(fact); }
$("folderFilter")?.addEventListener("change",e=>{folderQuery=e.target.value;renderList();});

// ---------- Response actions: copy, regenerate, read aloud, like/dislike, share, edit, stop ----------
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const ta = document.createElement("textarea"); ta.value = text; ta.style.cssText = "position:fixed;opacity:0;top:0;left:0";
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch {}
    ta.remove(); return ok;
  }
}
function flashIcon(btn, name) {
  const old = btn.innerHTML; btn.innerHTML = icon(name);
  setTimeout(() => { if (btn.isConnected) btn.innerHTML = old; }, 1400);
}
async function copyMsg(m, btn) {
  if (await copyText(m.content)) { flashIcon(btn, "check"); toast("Copied"); }
  else toast("Couldn't copy. Select the text and copy it by hand.");
}

function plainForSpeech(t) {
  return t.replace(/```[\s\S]*?```/g, " code block. ").replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/https?:\/\/\S+/g, " link ").replace(/[*_#`>~|]/g, "").replace(/^\s*[-•]\s+/gm, "").replace(/\s*\n+\s*/g, ". ").replace(/\s+/g, " ").trim();
}
function speechChunks(t) {
  const parts = t.match(/[^.!?]+[.!?]*\s*/g) || [t], out = []; let cur = "";
  for (const p of parts) { if (cur && (cur + p).length > 180) { out.push(cur); cur = p; } else cur += p; }
  if (cur.trim()) out.push(cur);
  return out.flatMap(c => c.length > 220 ? (c.match(/.{1,200}(\s|$)/g) || [c]) : [c]).map(x => x.trim()).filter(Boolean);
}
function setSpeakState(btn, on) {
  if (!btn || !btn.isConnected) return;
  btn.innerHTML = icon(on ? "stop" : "volume");
  btn.title = on ? "Stop reading" : "Read aloud"; btn.setAttribute("aria-label", btn.title); btn.setAttribute("aria-pressed", String(on));
}
function stopSpeaking() {
  if (canSpeak) { try { speechSynthesis.cancel(); } catch {} }
  if (speaking) { setSpeakState(speaking.btn, false); speaking = null; }
}
function speakMsg(m, btn) {
  if (!canSpeak) return toast("Read aloud isn't supported in this browser.");
  if (speaking && speaking.id === m.id) { stopSpeaking(); return; }
  stopSpeaking();
  const chunks = speechChunks(plainForSpeech(m.content));
  if (!chunks.length) return toast("Nothing to read.");
  const mine = { id: m.id, btn }; speaking = mine; setSpeakState(btn, true);
  chunks.forEach((c, k) => {
    const u = new SpeechSynthesisUtterance(c); u.lang = navigator.language || "en-US";
    u.onend = () => { if (k === chunks.length - 1 && speaking === mine) stopSpeaking(); };
    u.onerror = (ev) => { if (speaking === mine && ev.error !== "canceled" && ev.error !== "interrupted") { stopSpeaking(); toast("Couldn't read that aloud."); } };
    speechSynthesis.speak(u);
  });
}
window.addEventListener("pagehide", stopSpeaking);

async function setFeedback(m, kind, bar) {
  m.feedback = m.feedback === kind ? undefined : kind;
  if (!m.feedback) delete m.feedback;
  bar.querySelector('[data-act="up"]').setAttribute("aria-pressed", String(m.feedback === "up"));
  bar.querySelector('[data-act="down"]').setAttribute("aria-pressed", String(m.feedback === "down"));
  await saveChat(current, { touch: false });
  toast(m.feedback === "up" ? "Thanks! Marked as a good response." : m.feedback === "down" ? "Thanks. Marked as a bad response." : "Feedback removed.");
}

async function shareMsg(m) {
  if (navigator.share) {
    try { await navigator.share({ title: "Dax AI", text: m.content }); return; }
    catch (e) { if (e.name === "AbortError") return; }
  }
  if (await copyText(m.content)) toast("Copied. Paste it anywhere to share.");
  else toast("Couldn't share. Try Copy instead.");
}

async function regenerate(i, instruction = "") {
  if (busy) return toast("Dax is still answering. Press Stop first.");
  const a = current.messages[i], u = current.messages[i - 1];
  if (!a || !u || u.role !== "user") return toast("Couldn't find the prompt for this answer.");
  if (!isOnline()) return toast("You're offline. Regenerate needs the internet.");
  const host = conversation.querySelector(`.answer[data-mid="${a.id}"]`); if (!host) return;
  stopSpeaking();
  const att = attachCache.get(u.id) || {};
  const lost = Boolean((u.image || u.fileName) && !att.photo && !att.file);
  const loading = el("div", "loading"); loading.innerHTML = "<span></span><span></span><span></span>";
  loading.appendChild(document.createTextNode(" Writing another answer…"));
  host.classList.add("regenerating"); host.appendChild(loading); scrollEnd();
  setBusy(true);
  const ctl = abortCtl = new AbortController();
  const history = current.messages.slice(0, i - 1).slice(-10).map(x => ({ role: x.role, content: x.content }));
  try {
    const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctl.signal, body: chatBody(u.content + (instruction ? "\n\nRewrite instruction: " + instruction : ""), history, att.photo, att.file) });
    const data = await response.json();
    if (response.ok && data.combined) {
      current.messages[i] = { id: a.id, role: "assistant", content: data.combined, warning: data.synthesisWarning || undefined };
      me.remaining = data.remaining; renderWho();
      await saveChat(current);
      const y = window.scrollY; renderConversation({ keepScroll: true }); window.scrollTo(0, y);
      toast(lost ? "New answer ready. The original photo/file wasn't re-sent." : "New answer ready.");
      refreshList().catch(() => {});
    } else toast(data.error || `Request failed (${response.status}). Kept the previous answer.`);
  } catch (e) {
    toast(e.name === "AbortError" ? "Stopped. Kept the previous answer." : "Couldn't reach the app server. Kept the previous answer.");
  } finally {
    loading.remove(); host.classList.remove("regenerating");
    setBusy(false); abortCtl = null;
  }
}

function startEdit(i) {
  if (busy) return toast("Dax is still answering. Press Stop first.");
  const u = current.messages[i];
  const row = conversation.querySelector(`.user-row[data-mid="${u.id}"]`);
  if (!row || row.querySelector(".edit-box")) return;
  const bubble = row.querySelector(".user-bubble"), editBtn = row.querySelector(".edit-btn");
  const box = el("div", "edit-box"), ta = el("textarea"), actions = el("div", "edit-actions");
  const cancel = el("button", "edit-cancel", "Cancel"), send = el("button", "edit-send", "Send");
  cancel.type = send.type = "button";
  ta.value = u.content; ta.rows = 2; ta.setAttribute("aria-label", "Edit your message");
  actions.append(cancel, send); box.append(ta, actions);
  bubble.hidden = true; editBtn.hidden = true; row.appendChild(box);
  const grow = () => { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 240) + "px"; };
  ta.addEventListener("input", grow); grow(); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
  const close = () => { box.remove(); bubble.hidden = false; editBtn.hidden = false; };
  cancel.addEventListener("click", close);
  send.addEventListener("click", () => {
    const t = ta.value.trim();
    if (!t) return toast("The message can't be empty.");
    const idx = findMsg(u.id); close(); resendEdited(idx, t);
  });
  ta.addEventListener("keydown", e => {
    if (e.key === "Escape") close();
    else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); send.click(); }
  });
}
async function resendEdited(i, newText) {
  if (i < 0 || busy) return;
  const u = current.messages[i];
  if (current.messages.length > i + 2 && !confirm("Resend this edited message? Dax will answer it again, and the messages after it in this chat will be removed.")) return;
  const att = attachCache.get(u.id) || {};
  const lost = Boolean((u.image || u.fileName) && !att.photo && !att.file);
  const snapshot = current.messages.slice(), snapTitle = current.title;
  current.messages = current.messages.slice(0, i);        // not saved until the new answer succeeds
  if (i === 0) current.title = "New chat";
  renderConversation({ keepScroll: true });
  const ok = await sendMessage(newText, att.photo, att.file);
  if (!ok) {
    current.messages = snapshot; current.title = snapTitle;
    if (input.value === newText) { input.value = ""; input.dispatchEvent(new Event("input")); }
    renderConversation({ keepScroll: true });
    toast("Couldn't send the edit. Your original messages were kept.");
  } else if (lost) toast("Edit sent. The original photo/file wasn't re-sent.");
}

async function branchConversation(answerIndex) {
  const answer = current.messages[answerIndex], question = current.messages[answerIndex - 1];
  if (!answer || answer.role !== "assistant" || !question || question.role !== "user") return toast("Choose an assistant answer to branch from.");
  const baseTitle = current.title || "Chat";
  const branch = { id: rid(), title: ("Branch: " + baseTitle).slice(0,80), updated: Date.now(), folder: current.folder || "", messages: current.messages.slice(0, answerIndex + 1).map(m => ({ ...m, id: rid() })) };
  current = branch; await saveChat(current); await refreshList(); renderConversation(); closeSidebar();
  input.value = "Give me a different approach or alternative answer to the last question."; input.focus(); input.dispatchEvent(new Event("input"));
  toast("New branch created. Your original chat is unchanged.");
}

conversation.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b || !conversation.contains(b)) return;
  const host = b.closest("[data-mid]"); if (!host) return;
  const i = findMsg(host.dataset.mid);
  if (i < 0) return toast("That message isn't saved yet.");
  const m = current.messages[i], act = b.dataset.act;
  if (act === "copy") copyMsg(m, b);
  else if (act === "regen") {
    const instruction = prompt("How should Dax rewrite this answer? (Leave blank for a normal regeneration)");
    if (instruction !== null) regenerate(i, instruction.trim());
  }
  else if (act === "branch") branchConversation(i);
  else if (act === "speak") speakMsg(m, b);
  else if (act === "up" || act === "down") { setFeedback(m, act, b.closest(".msg-actions")); if (act === "down") toast("Feedback saved as a report."); }
  else if (act === "summarize") { input.value = `Summarize the following Dax AI response. Give the main idea, key points and any important caveats in clear concise language:\n\n${m.content}`; input.dispatchEvent(new Event("input", { bubbles: true })); input.focus(); toast("Summary request ready. Press Send."); }
  else if (act === "share") shareMsg(m);
  else if (act === "edit") startEdit(i);
});
$("stopBtn").addEventListener("click", () => abortCtl?.abort());

form.addEventListener("submit", async e => {
  e.preventDefault();
  const message = input.value.trim(), photo = pendingPhoto, file = pendingFile;
  if ((!message && !photo && !file) || busy) return;
  input.value = ""; input.style.height = "auto"; setPhoto(null); setFile(null);
  await sendMessage(message || (file ? (String(file.mimeType || "").startsWith("video/") ? "Summarize this video. Describe the main events in order and include timestamps where possible." : FILE_DEFAULT) : PHOTO_DEFAULT), photo, file);
});
input.addEventListener("input", () => { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 180) + "px"; });
input.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && !/Mobi|Android/i.test(navigator.userAgent)) { e.preventDefault(); form.requestSubmit(); } });
document.querySelectorAll("[data-prompt]").forEach(btn => btn.addEventListener("click", () => {
  input.value = btn.dataset.prompt; input.focus(); input.setSelectionRange(input.value.length, input.value.length);
}));

// Dax AI Studios: guided prompts that use the existing Gemini chat, file and image pipeline.
const studioPrompts = {
  study: "STUDY MODE: Teach me the topic I provide step by step in clear, student-friendly language. Start by checking what I already know when useful. Give a worked example, then create practice questions one at a time. Wait for my answer, mark it, and explain any mistakes without simply giving away the next answer. Topic: ",
  documents: "DOCUMENT INTELLIGENCE: Read the attached document carefully. Summarise its main points, preserve its terminology, and answer questions using only information supported by the document. Clearly say when the document does not contain an answer. My request: Summarise this document and identify its key sections. ",
  translate: "SMART TRANSLATOR: Identify the source language, translate the supplied text into the language I request, preserve the meaning and tone, and explain difficult words or phrases. If I do not name a target language, ask me which language I want. Text: ",
  coding: "CODING STUDIO: Help me with the code I provide. Generate code when requested, inspect errors carefully, explain the cause in simple language, and provide a corrected version. State the programming language and any assumptions. Code or task: ",
  images: "IMAGE INTELLIGENCE: Examine the attached image. Describe relevant visible content, read any legible text, and explain diagrams, labels, tables or charts. Do not guess when something is unclear; say what cannot be read confidently. What I want to know: ",
  writing: "WRITING STUDIO: Help improve or create the text I provide. Correct grammar and spelling, improve clarity and organisation, preserve my intended meaning and age-appropriate voice, and explain important changes when useful. Writing task or text: ",
  verify: "ANSWER VERIFICATION: Check each factual claim in my message. Use Google Search grounding and provide links or source names where available. Separate supported facts, uncertain claims and incorrect claims; explain the evidence and date-sensitive limitations. Never invent sources. Claims to verify: ",
  quiz: "QUIZ GENERATOR: Create a quiz in the chat on the topic I provide. Ask one question at a time, wait for my answer, mark it, explain mistakes simply, keep score, and show a final result. Ask for the topic and difficulty if I have not supplied them. Topic and preferences: ",
  data: "DATA ANALYSIS STUDIO: Analyse the CSV or JSON data I attach or paste. Inspect the columns and data quality, calculate useful totals, averages, minimums, maximums and patterns where relevant, present clear tables, explain findings in plain language, identify missing or unusual values, and suggest suitable charts. Never invent missing data. Data-analysis request: ",
  creative: "CREATIVE STUDIO: Help brainstorm original ideas and organise them into a clear mind-map-style outline. Offer several distinct directions, develop the strongest idea, and adapt to my topic and constraints. Creative topic: ",
  compare: "ANSWER COMPARISON: Give two genuinely different ways to answer or solve my request. Label them Option A and Option B, compare accuracy, clarity, strengths and weaknesses in a compact side-by-side table, then recommend one with reasons. Request: ",
  solver: "STEP-BY-STEP SOLVER: Solve the problem with clear numbered steps, show the working and formula, explain why each step is used, then verify the result. If information is missing, ask rather than assume. Problem: ",
  presentation: "AI PRESENTATION MAKER: Create a complete slide-by-slide presentation plan with a title, concise slide text, suggested visuals and speaker notes. Keep each slide uncluttered and include a closing summary. Topic, audience and slide count: ",
  flashcards: "FLASHCARD MAKER: Turn the notes or topic into concise question-and-answer revision cards. Cover the key facts, avoid duplicates, and keep each card short enough to study. Notes or topic: ",
  scanner: "HOMEWORK SCANNER: Read the attached homework image carefully. Transcribe the question accurately first, identify any unclear parts, then help solve or explain it step by step. Do not guess text that cannot be read. What I need: ",
  pdfchat: "PDF CHAT: Use the attached PDF as the source. Answer my questions from the document, refer to relevant headings or page numbers when available, and clearly say if the PDF does not contain the answer. My question: ",
  diagram: "AI DIAGRAM MAKER: Create a clear labelled diagram or flowchart for my topic. Prefer Mermaid flowchart syntax in a fenced code block, followed by a plain-language explanation of each part. Topic: ",
  playground: "CODE PLAYGROUND: Help me build a small runnable coding project. Ask which language if not specified. Provide complete code, explain how to run it safely in a local browser or editor, and include sample input/output and debugging tips. Do not claim the code was executed unless it was. Project: ",
  converter: "AI FILE CONVERTER: Inspect the attached supported text-based file and convert its contents to the format I request. Preserve all data, explain any unsupported formatting, and provide the converted content in a clearly labelled code block. Desired output format: ",
  notes: "SMART NOTES ORGANIZER: Organise the text I provide into a useful title, headings, key points, definitions, action items and a short recap. Preserve the original meaning and do not invent facts. Notes: ",
  summarizer: "AI SUMMARIZER: Summarise the attached document or text. Start with a short overview, then key points and important details. Preserve the source's terminology and say if something is unclear. Content: ",
  goals: "GOAL TRACKER: Help me turn my goal into small, realistic milestones with a simple progress checklist, target dates if I provide them, and a review plan. Do not assume deadlines. Goal: ",
  tutor: "AI TUTOR: Teach me one concept at a time. Explain simply, give an example, check my understanding with one question, wait for my answer, and adapt the next explanation to my response. Subject or topic: ",
  personality: "CUSTOM AI PERSONALITY: Help me choose how Dax should respond. Suggest a concise personality and response style, then direct me to Settings to save the available personality and answer-length preferences. My preferred style: ",
  knowledge: "AI KNOWLEDGE LIBRARY: Turn the information I provide into a compact reference note with a clear title, key facts, useful definitions and keywords for saving in my local notes or favourites. Information: ",
  promptbuilder: "PROMPT BUILDER: Help me write a clear, effective prompt. Ask for the goal only if missing, then produce a polished copy-ready prompt with role, task, context, constraints and desired output format. What I want a prompt for: ",
  webresearch: "WEB RESEARCH ASSISTANT: Research this topic using Google Search grounding. Give a concise overview, key findings, important disagreements, dates and a list of source links. Distinguish verified information from uncertainty and never invent sources. Research topic: ",
  factcheck: "FACT CHECKER: Verify each factual claim using Google Search grounding. Label each claim Supported, Misleading, Unverified or Incorrect; explain the evidence, include source links and note when information may have changed. Never pretend a claim is verified without evidence. Claims: ",
  multianswer: "MULTI-ANSWER GENERATOR: Give three meaningfully different approaches to my request. Explain the strengths, limitations and when to use each, then recommend the best fit. Request: ",
  context: "CONTEXT-AWARE ASSISTANT: Continue this conversation using the recent chat history and relevant saved memory. Briefly identify the active topic, preserve previous decisions and constraints, and ask only if essential context is missing. My follow-up: ",
  followups: "SMART FOLLOW-UPS: Answer my request, then suggest three short, genuinely useful follow-up questions that naturally continue the topic. Do not suggest unrelated questions. Request: ",
  website: "WEBSITE BUILDER: Build a complete responsive website from my description. Provide a single self-contained HTML file with embedded CSS and JavaScript, accessible controls, mobile-friendly layout and clear comments. Do not claim it is published online. Describe how I can paste the result into Dax's Code Playground to preview it. Website idea: ",
  debugger: "AI CODE DEBUGGER: Inspect the code and error I provide. Identify the likely cause, point to the relevant section, provide a corrected complete version, explain the fix in beginner-friendly language and suggest a quick test. Do not claim code was executed unless it was. Code and error: ",
  youtube: "YOUTUBE VIDEO SUMMARIZER: Summarise the supplied YouTube transcript or captions. Organise the result into overview, key points, important timestamps if provided, and takeaways. If I provide only a link and you cannot access its contents, ask me to paste the transcript rather than guessing. Video link or transcript: ",
  automation: "AI TASK AUTOMATION PLANNER: Turn my goal into a practical workflow with ordered steps, required information, checkpoints and a completion checklist. Clearly separate actions you can draft or explain from actions that require my approval or an external integration. Do not claim to have performed external actions. Goal: "
};
document.querySelectorAll("[data-studio]").forEach(btn => btn.addEventListener("click", () => {
  const kind = btn.dataset.studio;
  if (kind === "voiceassistant") { if (!isOnline()) return toast("Live voice assistant needs an internet connection."); $("voiceBtn")?.click(); return; }
  if (kind === "regeninstructions") {
    const last = current.messages.length - 1;
    if (last < 1 || current.messages[last]?.role !== "assistant") return toast("Ask Dax something first, then use this to rewrite its answer.");
    const instruction = prompt("How should Dax rewrite its latest answer?");
    if (instruction !== null && instruction.trim()) regenerate(last, instruction.trim());
    return;
  }
  if (kind === "memorymanager") { settingsDialog.showModal(); renderMemory(); toast("Review or edit Dax's saved conversation memory."); return; }
  if (kind === "stylepicker") {
    const choice = prompt("Choose a response style: friendly, professional, funny, simple, detailed, or concise", "friendly");
    if (choice === null) return;
    const value = choice.trim().toLowerCase();
    const map = { friendly: ["friendly", "adaptive"], professional: ["professional", "adaptive"], funny: ["playful", "adaptive"], simple: ["tutor", "concise"], detailed: ["friendly", "detailed"], concise: ["concise", "concise"] };
    if (!map[value]) return toast("Choose friendly, professional, funny, simple, detailed or concise.");
    savePreference("personality", map[value][0]); savePreference("responseDetail", map[value][1]); toast("Response style updated."); return;
  }
  if (kind === "translation") { input.value = studioPrompts.translate; input.focus(); input.setSelectionRange(input.value.length,input.value.length); toast("Add the text and target language to translate."); return; }
  if (kind === "playground") { $("codePlaygroundDialog").showModal(); runPlayground(); return; }
  if (kind === "notes" || kind === "knowledge") {
    $("offlineToolsBtn")?.click();
    setTimeout(() => document.querySelector(`[data-tool="${kind === "notes" ? "notes" : "docs"}"]`)?.click(), 80);
    return;
  }
    if (kind === "personality") { settingsDialog.showModal(); toast("Change Dax's personality and answer length in Settings."); return; }
  input.value = studioPrompts[kind] || "";
  if (["documents", "pdfchat", "summarizer"].includes(kind)) { input.value += "\n[Attach a PDF or supported text-based document using the + button.]"; }
  if (["images", "scanner"].includes(kind)) { input.value += "\n[Attach a clear photo using the + button.]"; }
  if (kind === "translate") { input.value += "\n[Paste text here, or attach an image containing text.]"; }
  if (kind === "coding") $("style").value = "coding";
  if (["verify", "webresearch", "factcheck"].includes(kind)) $("style").value = "research";
  if (kind === "data") input.value += "\n[Attach a CSV or JSON file with the + button, or paste the data below.]";
  input.focus(); input.setSelectionRange(input.value.length, input.value.length);
  toast(["documents", "pdfchat", "summarizer"].includes(kind) ? "Attach a PDF or text file with the + button." : ["images", "scanner"].includes(kind) ? "Attach an image with the + button." : kind === "translate" ? "Paste text or attach an image with the + button." : kind === "data" ? "Attach a CSV or JSON file, or paste data." : "Studio ready. Add your question or material.");
  document.querySelector(".composer-wrap").scrollIntoView({ behavior: "smooth", block: "end" });
}));
// Local code preview: sandboxed iframe with a restrictive Content Security Policy.
function runPlayground() {
  const frame = $("playgroundPreview"); if (!frame) return;
  const source = $("playgroundCode").value;
  const safe = `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline';"><meta name="viewport" content="width=device-width,initial-scale=1"><body>${source}`;
  frame.srcdoc = safe;
}
$("closeCodePlayground")?.addEventListener("click", () => $("codePlaygroundDialog").close());
$("runPlayground")?.addEventListener("click", runPlayground);
$("copyPlayground")?.addEventListener("click", async () => toast(await copyText($("playgroundCode").value) ? "Code copied." : "Couldn't copy code."));
$("askDaxPlayground")?.addEventListener("click", () => { $("codePlaygroundDialog").close(); input.value = studioPrompts.playground; input.focus(); input.setSelectionRange(input.value.length,input.value.length); document.querySelector(".composer-wrap").scrollIntoView({behavior:"smooth",block:"end"}); });

const settingsDialog = $("settingsDialog");
$("settingsBtn").addEventListener("click", () => { closeSidebar(); renderWho(); settingsDialog.showModal(); });
$("closeSettings").addEventListener("click", () => settingsDialog.close());
settingsDialog.addEventListener("click", e => { if (e.target === settingsDialog) settingsDialog.close(); });   // tap outside to close
[ ["personalitySelect", "personality"], ["detailSelect", "responseDetail"], ["themeSelect", "theme"], ["textSizeSelect", "textSize"] ].forEach(([id, key]) => {
  const control = $(id); if (control) control.addEventListener("change", () => savePreference(key, control.value));
});
$("taskAddBtn")?.addEventListener("click", () => { const field = $("taskInput"); if (!addTask(field.value)) return toast("Enter a task first."); field.value = ""; toast("Task added"); });
$("taskInput")?.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); $("taskAddBtn").click(); } });
document.querySelectorAll("#accentSwatches .swatch[data-color]").forEach(b => b.addEventListener("click", () => savePreference("accent", b.dataset.color)));
$("accentCustom")?.addEventListener("input", e => savePreference("accent", e.target.value));
$("resetAppearance")?.addEventListener("click", () => { preferences.theme = "midnight"; preferences.accent = ""; preferences.textSize = "medium"; lsSet(PREF_KEY, preferences); applyPreferences(); toast("Appearance reset."); });
function renderMemory() {
  const host = $("memoryList"); if (!host) return; host.innerHTML = "";
  const facts = window.daxMemory?.facts?.() || [];
  if (!facts.length) { host.appendChild(el("small", "task-empty", "No saved memories yet.")); return; }
  facts.forEach(fact => {
    const row = el("div", "task-row"), label = el("span", "task-text", fact);
    const edit = el("button", "task-add-btn", "Edit"); edit.type = "button"; edit.addEventListener("click", () => { const next = prompt("Edit this saved memory:", fact); if (next === null) return; if (!next.trim()) return toast("Memory cannot be empty."); window.daxMemory?.editFact?.(fact, next); renderMemory(); toast("Memory updated."); });
    const del = el("button", "task-delete", "×"); del.type = "button"; del.title = "Delete this memory"; del.addEventListener("click", () => { window.daxMemory?.deleteFact?.(fact); renderMemory(); toast("Memory deleted."); });
    row.append(label, edit, del); host.appendChild(row);
  });
}
$("memoryAddBtn")?.addEventListener("click", () => { const field = $("memoryInput"); if (!window.daxMemory?.saveFact?.(field.value)) return toast("Enter a memory first."); field.value = ""; renderMemory(); toast("Memory saved on this device."); });
$("memoryInput")?.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); $("memoryAddBtn").click(); } });
$("clearMemoryBtn")?.addEventListener("click", () => { if (!confirm("Delete all saved memories from this device?")) return; window.daxMemory?.clear?.(); renderMemory(); toast("All saved memories deleted."); });
renderTasks(); renderShortcuts(); renderMemory(); applyPreferences();
$("setupBtn").addEventListener("click", () => { settingsDialog.close(); dialog.showModal(); });
$("closeDialog").addEventListener("click", () => dialog.close());
$("gotIt").addEventListener("click", () => dialog.close());
$("newChat").addEventListener("click", () => {
  window.daxTemporaryChat = false; window.daxPrivateChat = false;
  current = newChat(); renderConversation(); input.value = "";
  if ($("style").value === "coding") toast("Coding mode is still on.");
  closeSidebar();
});
// Chat switcher (mobile drawer): open with ☰, close with Cancel, tap outside, or Escape.
function setSidebar(open) {
  $("sidebar").classList.toggle("open", open);
  $("sidebarBackdrop").classList.toggle("show", open);
}
function closeSidebar() { setSidebar(false); }
$("mobileMenu").addEventListener("click", () => setSidebar(!$("sidebar").classList.contains("open")));
$("cancelMenu").addEventListener("click", closeSidebar);
// Chat History row expands/collapses the search box + saved chat list.
function setHistory(open) {
  $("historyPanel").hidden = !open;
  $("historyToggle").setAttribute("aria-expanded", String(open));
  $("historyToggle").classList.toggle("open", open);
}
$("historyToggle").addEventListener("click", () => { window.daxTemporaryChat=false; window.daxPrivateChat=false; setHistory($("historyPanel").hidden); });
$("chatSearch").addEventListener("input", e => { chatQuery = e.target.value; renderList(); });
$("folderFilter")?.addEventListener("change", e => { folderQuery = e.target.value; renderList(); });
function setPinFilter(on) { pinnedOnly = on; $("pinFilter").setAttribute("aria-pressed", String(on)); renderList(); }
$("pinFilter").addEventListener("click", () => setPinFilter(!pinnedOnly));
function openHistory({ search = false, pinned = false } = {}) {
  setSidebar(true); setHistory(true); setPinFilter(pinned);
  if (search) setTimeout(() => $("chatSearch").focus(), 250);
}
$("sidebarBackdrop").addEventListener("click", closeSidebar);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeSidebar(); });
$("logoutBtn").addEventListener("click", async () => {
  if (!confirm("Clear all chats saved in this browser? Export a backup first if you want to keep them.")) return;
  chats = []; lsSave([]); current = newChat();
  try { localStorage.removeItem(privateChatKey()); } catch {}
  renderConversation(); await refreshList();
  toast("This browser's saved chats were cleared.");
});

// ---------- Welcome message (once per browser session) ----------
function netStatusText() { return isOnline() ? "🟢 You're online." : forceOffline ? "⚪ Offline mode is on." : "🟠 You're offline."; }
function showWelcome() {
  try { if (sessionStorage.getItem("dax_welcomed")) { toast(netStatusText()); return; } sessionStorage.setItem("dax_welcomed", "1"); } catch {}
  const hour = new Date().getHours();
  const greet = hour < 5 ? "Hello" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const name = me.email ? me.email.split("@")[0] : "";
  $("welcomeTitle").textContent = name ? `${greet}, ${name}! 👋` : `${greet}! 👋`;
  $("welcomeSub").textContent = me.type === "guest"
    ? "Welcome to Dax AI. You have unlimited Dax messages. Your chats are saved on this device."
    : "Welcome back to Dax AI. You have unlimited Dax messages.";
  $("welcomeSub").textContent += " " + netStatusText();
  const t = $("welcomeToast");
  const hide = () => { t.classList.remove("show"); setTimeout(() => { t.hidden = true; }, 300); };
  t.hidden = false;
  requestAnimationFrame(() => t.classList.add("show"));
  $("welcomeClose").addEventListener("click", hide);
  setTimeout(hide, 6000);
}

// ---------- Install (PWA) ----------
let deferredPrompt = null;
const installBtn = $("installBtn");
const isStandalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
if (!isStandalone) {
  if (isIOS) installBtn.hidden = false;
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferredPrompt = e; installBtn.hidden = false; });
}
installBtn.addEventListener("click", async () => {
  if (deferredPrompt) { deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; installBtn.hidden = true; }
  else if (isIOS) $("iosDialog").showModal();
});
$("closeIos").addEventListener("click", () => $("iosDialog").close());
window.addEventListener("appinstalled", () => { installBtn.hidden = true; });
if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));

$("backupSave").addEventListener("click", saveBackup);
$("timetableAdd")?.addEventListener("click", addTimetableEntry);
$("refreshStorage")?.addEventListener("click", () => { toast("Storage estimate refreshed."); });
$("saveAllBtn").addEventListener("click", saveBackup);
$("backupLoad").addEventListener("click", () => $("backupFile").click());
$("backupFile").addEventListener("change", async e => { const f = e.target.files[0]; e.target.value = ""; if (f) await loadBackup(f); });
try { navigator.storage?.persist?.(); } catch {}   // asks the browser not to clear saved chats automatically

// ---------- Connection detection (automatic, does not rely on the browser's wifi flag alone) ----------
// Offline mode is used when there is no wifi/data OR the Dax server can't be reached (asleep, restarting, down).
const OFFLINE_BAR_TEXT = $("offlineBar").textContent;
function paintNet() {
  $("offlineBar").hidden = isOnline();
  $("offlineBar").textContent = forceOffline ? "Offline mode is on. Dax answers basics from your device and nothing is sent to the server. Turn it off in the menu to go back online." : OFFLINE_BAR_TEXT;
  const pill = $("netPill");
  if (pill) { pill.classList.toggle("off", !isOnline()); pill.querySelector("span").textContent = isOnline() ? "Online" : "Offline"; pill.title = isOnline() ? "Connected to Dax" : forceOffline ? "Offline mode is switched on." : (navigator.onLine ? "Can't reach Dax's server. Offline mode is on." : "No internet. Offline mode is on."); }
  const sw = $("offlineSwitch"); if (sw) sw.setAttribute("aria-checked", String(forceOffline));
}
function setNet(v) {
  const changed = v !== netOnline;
  netOnline = v; paintNet();
  if (!changed) return;
  if (forceOffline) return;
  if (v) { toast("Back online."); checkHealth(); loadMe().then(rememberAccount); }
  else { if ($("statusTitle")) $("statusTitle").textContent = navigator.onLine ? "Can't reach Dax's server" : "You're offline"; if ($("statusText")) $("statusText").textContent = "Basic replies still work"; toast("You're offline. Dax's basic offline tools still work."); }
}
async function hasInternet() {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 4000);
  try { await fetch("https://www.gstatic.com/generate_204", { mode: "no-cors", cache: "no-store", signal: c.signal }); return true; }
  catch { return false; }
  finally { clearTimeout(t); }
}
let probing = false;
async function probeConnection() {
  if (!navigator.onLine) return setNet(false);
  if (probing) return; probing = true;
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 5000);
  try {
    const r = await fetch("/api/health", { cache: "no-store", signal: ctl.signal, redirect: "manual" });
    let up = !(r.status >= 502 && r.status <= 504);
    // If Dax runs on this device or home network, reaching it does not prove the internet works, so check that too.
    if (up && /^(localhost|127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.|.*\.local$)/.test(location.hostname)) up = await hasInternet();
    setNet(up);
  } catch { setNet(false); }
  finally { clearTimeout(timer); probing = false; }
}
window.addEventListener("online", probeConnection);
window.addEventListener("offline", () => setNet(false));
document.addEventListener("visibilitychange", () => { if (!document.hidden) probeConnection(); });
window.addEventListener("focus", probeConnection);
setInterval(() => { if (!document.hidden) probeConnection(); }, 12000);
$("offlineSwitch").addEventListener("click", async () => {
  forceOffline = !forceOffline;
  try { localStorage.setItem("dax_force_offline", forceOffline ? "1" : "0"); } catch {}
  paintNet();
  if (forceOffline) { if ($("statusTitle")) $("statusTitle").textContent = "Offline mode is on"; if ($("statusText")) $("statusText").textContent = "Basic replies still work"; toast("Offline mode on. Dax uses only its built-in offline tools."); }
  else { toast("Offline mode off. Going online…"); netOnline = navigator.onLine; probing = false; paintNet(); await probeConnection(); paintNet(); if (isOnline()) { checkHealth(); loadMe().then(rememberAccount); } }
});
paintNet();

// ---------- Start ----------
(async () => { const probe = probeConnection(); checkHealth(); await loadMe(); await probe; paintNet(); rememberAccount(); await refreshList(); renderConversation(); renderTimetable(); showWelcome(); })();


// ---------- Dax AI V9 feature pack ----------
$("newChat")?.addEventListener("click",()=>{ window.daxTemporaryChat=false; $("temporaryChatStatus") && ($("temporaryChatStatus").textContent="Normal chats are saved to your history."); });
window.daxTemporaryChat = false;
window.daxFeaturePrefix = "";
window.daxCustomInstructions = localStorage.getItem("dax_custom_instructions") || "";
window.daxLearningLevel = localStorage.getItem("dax_learning_level") || "";
const featureDialog = $("daxFeaturesDialog");
$("daxFeaturesBtn")?.addEventListener("click", () => {
  $("daxCustomInstructions").value = window.daxCustomInstructions;
  $("daxLearningLevel").value = window.daxLearningLevel;
  featureDialog.showModal();
});
$("closeDaxFeatures")?.addEventListener("click", () => featureDialog.close());
$("saveDaxPersonal")?.addEventListener("click", () => {
  window.daxCustomInstructions = $("daxCustomInstructions").value.trim().slice(0,1200);
  window.daxLearningLevel = $("daxLearningLevel").value;
  localStorage.setItem("dax_custom_instructions",window.daxCustomInstructions);
  localStorage.setItem("dax_learning_level",window.daxLearningLevel);
  toast("Dax preferences saved on this device.");
});
const featurePrompts = {
 timeline:"TIMELINE BUILDER: Build a dated timeline from the events or information I provide. Put events in chronological order, explain turning points, and flag dates that are uncertain. Topic: ",
 citation:"CITATION FORMATTER: Format the sources I provide into a consistent bibliography. Do not invent missing authors, dates, titles or URLs; mark missing details clearly. Sources: ",
 accessibility:"ACCESSIBILITY REVIEWER: Review the website text, layout description or code I provide for accessibility barriers. Check readable language, headings, keyboard use, contrast guidance and image descriptions. Material: ",
 sourcecompare:"SOURCE COMPARISON MATRIX: Compare the sources I provide. Create a table of each source’s main claim, evidence, date, strengths, limitations and points of agreement. Sources: ",
 emailcoach:"EMAIL WRITING COACH: Help me plan a clear, polite email. Identify the purpose, audience and key points, then draft a concise message. Situation: ",
 meetingextract:"MEETING ACTION EXTRACTOR: Turn the meeting notes I provide into decisions, action items, owners and due dates. Do not invent missing owners or deadlines. Notes: ",
 dataexplain:"DATA STORY EXPLAINER: Explain the dataset or figures I provide in plain language. Identify patterns, unusual values and limitations without claiming correlation proves causation. Data: ",
 weboutline:"WEBSITE STRUCTURE PLANNER: Plan a clear website structure with pages, navigation labels and the purpose of each page. Keep it accessible and easy to use. Website idea: ",
 spelling:"SPELLING PRACTICE: Create a spelling practice round using words from my saved offline dictionary. Give one word at a time, wait for my spelling, then show the correct spelling and a short meaning. Word level or topic: ",
 roots:"WORD ROOTS EXPLORER: Explain the roots, prefixes and suffixes of the word using available saved dictionary information. If the origin is not in the offline data, say so rather than guessing. Word: ",
 reading:"READING COMPREHENSION: Create a short reading passage and comprehension questions using the saved offline topic library. Ask one question at a time and explain the answer. Topic: ",
 labbook:"SCIENCE LAB NOTEBOOK: Create an offline science notebook page with question, prediction, materials, safe observation table and conclusion. Do not suggest hazardous experiments. Topic: ",
 geography:"GEOGRAPHY REVISION CARDS: Make geography revision cards from saved offline study content, including places, landforms, climate and key terms. Topic: ",
 logic:"LOGIC PUZZLE MAKER: Create a beginner-friendly logic puzzle with clear rules and a solution that can be revealed after I try. Avoid trick wording. Theme: ",
 decision:"DECISION MATRIX BUILDER: Help compare options using criteria I choose. Build a simple weighted decision matrix, explain trade-offs and leave the final decision to me. Options: ",
 reflection:"DAILY REFLECTION: Guide a short daily reflection with prompts about what I learned, what went well, what was difficult and one next step. Keep it private and non-judgmental. ",
 goalsteps:"GOAL PLANNER: Turn my goal into realistic milestones, small actions, a timeline, progress checks and a flexible recovery plan. Keep the plan balanced and age-appropriate. Goal: ",
 presentationcoach:"PRESENTATION PRACTICE COACH: Help me practise a presentation. Create a short speaking outline, likely audience questions and constructive feedback criteria. Topic: ",
 storystudio:"STORY CREATOR: Help create an original age-appropriate story with a strong premise, characters, setting, plot outline and scene-by-scene draft. Story idea: ",
 revisionmap:"REVISION ROUTE BUILDER: Organise a topic into prerequisite knowledge, core ideas and follow-up topics. Use saved notes when available and clearly mark anything not found. Subject: ",
 debate:"AI DEBATE MODE: Explore both sides of the topic I give you. Present the strongest arguments for and against, evidence or reasoning, then a balanced conclusion. Topic: ",
 assumptions:"ASSUMPTION DETECTOR: Identify assumptions in my question or claims. Separate stated facts from assumptions, flag uncertain premises, and ask for missing context if needed. Analyse: ",
 knowledge:"KNOWLEDGE GAP DETECTOR: Help me find what I should revise. Ask a few short diagnostic questions one at a time, identify gaps from my answers, then make a focused revision list. Topic: ",
 error:"SMART ERROR RECOVERY: If my message is unclear, do not guess. Briefly say what is unclear and ask one specific clarification question. If there are multiple reasonable meanings, list them. My message: ",
 diagram:"AI DIAGRAM EXPLAINER: Explain the diagram or labelled image I attach. Identify visible parts, explain their functions and describe how they connect. If no image is attached, ask me to attach it. Diagram/topic: ",
 coding:"INTERACTIVE CODING TUTOR: Teach me coding through small challenges. Give one beginner-friendly task at a time, wait for my attempt, then give feedback and the next challenge. Language/topic: ",
 spreadsheet:"SPREADSHEET AI: Help design a spreadsheet with column headings, formulas, validation rules, example rows and a CSV-ready table. Explain formulas simply and verify calculations. Goal and data: ",
 report:"AI REPORT GENERATOR: Turn my notes into an organised report with a title, introduction, headings, findings and conclusion. Do not invent facts; mark missing information. Notes/topic: ",
 flashcards:"FLASHCARD DECK BUILDER: Create a set of study flashcards from the topic or notes I provide. Each card must have one clear question on the front and a concise answer on the back. Group cards by subtopic and include a short self-test. Topic or notes: ",
 lessonplan:"LESSON PLAN DESIGNER: Create a practical lesson plan with learning objectives, required materials, a warm-up, teaching steps, learner activities, assessment and a short recap. Adapt it to the age or level I specify. Subject and level: ",
 travelplan:"TRAVEL ITINERARY PLANNER: Organise the destinations and dates I provide into a realistic day-by-day itinerary. Group nearby activities, include travel-time placeholders when exact data is unavailable, and flag details that need checking. Trip details: ",
 mealplanner:"RECIPE AND MEAL PLANNER: Suggest a simple meal plan using the ingredients, dietary preferences and budget I provide. Include clear recipes and a combined shopping list. Ask about allergies before suggesting substitutions. Ingredients and preferences: ",
 chores:"HOUSEHOLD CHORE ORGANIZER: Turn the tasks I provide into a balanced weekly household schedule. Include task frequency, estimated effort and a simple way to track completion. Household details: ",
 careerexplorer:"CAREER EXPLORATION GUIDE: Help me explore careers based on interests, strengths and subjects I enjoy. Describe typical tasks, useful skills and possible learning pathways without promising job outcomes. Interests: ",
 resumebuilder:"RESUME BUILDER: Turn the experience and skills I provide into a clear, honest resume. Do not invent qualifications, employers, dates or achievements; use placeholders for missing details. My background: ",
 bookclub:"BOOK DISCUSSION GUIDE: Create spoiler-aware discussion questions, themes, character prompts and a short activity for the book or passage I name. Do not invent plot details if the title or text is unclear. Book or passage: ",
 budgetplanner:"PERSONAL BUDGET PLANNER: Organise the income, expenses and savings goals I provide into a simple monthly budget. Show totals and trade-offs, avoid investment recommendations, and never assume missing amounts. Budget details: ",
 eventplanner:"EVENT PLANNER: Build an event checklist and timeline from the date, guest count, location and budget I provide. Include preparation tasks, supplies, roles and contingency notes. Event details: ",
 presentationmaker:"PRESENTATION MAKER: Create a clear slide-by-slide presentation plan with titles, concise bullets, speaker notes, visual suggestions and a closing slide. Never invent facts; mark items needing verification. Topic, audience and length: ",
 languagetutor:"LANGUAGE TUTOR: Teach the language and level I specify using short lessons, useful vocabulary, pronunciation guidance, examples and one practice question at a time. Language and goal: ",
 websitebuilder:"WEBSITE BUILDER: Plan and create a responsive, accessible website. Start with requirements, pages, layout and design, then provide complete HTML/CSS/JavaScript in clearly labelled files. Do not expose secrets in client code. Website idea: ",
 graphingstudio:"GRAPHING STUDIO: Explain the data or equation, choose an appropriate graph, provide a labelled data table, describe axes and interpret trends. Check calculations and state assumptions. Data or equation: ",
 brainstormstudio:"BRAINSTORM STUDIO: Generate varied, practical ideas, group them by theme, compare pros and cons, and shortlist the strongest options with clear reasons. Challenge or topic: ",
 pdfeditor:"PDF EDITOR: Help work with the PDF text or content I provide: organise pages, rewrite sections, suggest edits, create annotations and prepare a clean revised text. Be clear that direct PDF file modification requires an available file-editing workflow. PDF task and content: ",
 logodesigner:"LOGO DESIGNER: Develop original logo concepts with a brief, symbolism, typography, colour palette and scalable SVG-ready design description. Avoid copying existing brands. Brand name and idea: ",
 musicstudio:"MUSIC STUDIO: Help compose original music by creating a song concept, structure, chord progression, tempo, melody description and original lyrics when requested. Do not imitate a living artist. Mood and genre: ",
 homeworkscanner:"HOMEWORK SCANNER: Read the attached homework image or text, identify each question, explain the method and guide me through solving it step by step. If the image is unclear, say what cannot be read. Homework: ",
 debatecoach:"DEBATE COACH: Help prepare a respectful debate with a clear claim, supporting reasons, counterarguments, rebuttals and practice questions. Separate evidence from opinion. Debate motion: ",
 researchnotebook:"RESEARCH NOTEBOOK: Organise the notes and sources I provide into a research question, key findings, evidence table, uncertainties and next steps. Never invent citations or claim to have checked sources you did not see. Research topic and notes: ",
 appbuilder:"APP BUILDER: Help plan and build an app with requirements, screens, data model, accessible UI and step-by-step implementation. Provide complete code files when requested and explain setup clearly. App idea: "
};
document.querySelectorAll("[data-dax-prompt]").forEach(btn=>btn.addEventListener("click",()=>{
  const key=btn.dataset.daxPrompt;
  if(key==="diagram" && !pendingPhoto){toast("Attach your diagram with the + button, then use Diagram Explainer.");}
  window.daxFeaturePrefix=featurePrompts[key]||"";
  featureDialog.close();
  input.focus();
  input.placeholder=key==="diagram"?"Describe what you want explained about the attached diagram…":"Enter a topic or paste your notes…";
  toast(btn.textContent.trim()+" ready. Enter your topic in the chat.");
}));
$("temporaryChatBtn")?.addEventListener("click",()=>{
  window.daxTemporaryChat=true; window.daxPrivateChat=false; current=newChat(); chats=[]; conversation.innerHTML=""; welcome.hidden=false;
  $("temporaryChatStatus").textContent="Temporary chat is ON. Messages in this chat won't be added to history.";
  featureDialog.close(); toast("Temporary chat started. This chat won't be saved to history.");
});
$("conversationSummaryBtn")?.addEventListener("click",()=>{
  if(!current.messages.length){toast("There is no conversation to summarise yet.");return;}
  const transcript=current.messages.slice(-40).map(m=>(m.role==="user"?"User: ":"Dax: ")+m.content).join("\\n");
  window.daxFeaturePrefix="CONVERSATION SUMMARY: Summarise the conversation below. Include key points, decisions, unanswered questions and next steps.\\n\\n";
  featureDialog.close(); input.value=transcript; form.requestSubmit();
});
// Dedicated Workflow Tools hub: gather every existing workflow shortcut into one searchable catalogue.
(() => {
  const dlg=$("workflowToolsDialog"), grid=$("workflowToolsGrid"), search=$("workflowToolsSearch"), count=$("workflowToolsCount");
  if(!dlg||!grid||!search) return;
  const selectors='[data-dax-prompt],[data-v9-prompt],[data-v114-tool]';
  let v11Items=[];
  fetch('/v11-features.json').then(r=>r.ok?r.json():[]).then(v=>{v11Items=Array.isArray(v)?v:[];if(dlg.open)render();}).catch(()=>{});
  function sources(){ return [...document.querySelectorAll(selectors)].filter(b=>!b.closest("#workflowToolsDialog")); }
  function render(){
    const q=search.value.trim().toLowerCase();
    const items=sources().map(source=>({label:source.textContent.trim(),run:()=>source.click(),search:(source.textContent+" "+(source.dataset.daxPrompt||"")+" "+(source.dataset.v9Prompt||"")).toLowerCase()}));
    v11Items.forEach(item=>items.push({label:"✨ "+item.name,search:(item.name+" "+(item.category||"")).toLowerCase(),run:()=>{input.value=item.prompt+'\n\nMy request: ';input.focus();input.dispatchEvent(new Event('input',{bubbles:true}));}}));
    items.push({label:"🎓 Smart Tutor",search:"smart tutor learning skill course",run:()=>window.daxTutor?.open?.()});
    const seen=new Set(), matches=items.filter(x=>{const k=x.label.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();if(seen.has(k))return false;seen.add(k);return !q||x.search.includes(q);});
    count.textContent=`${matches.length} workflow tools available`; grid.replaceChildren();
    matches.forEach(item=>{ const b=document.createElement("button"); b.type="button"; b.className="settings-btn workflow-tool-item"; b.textContent=item.label; b.addEventListener("click",()=>{item.run();dlg.close();}); grid.appendChild(b); });
    if(!matches.length) grid.append(Object.assign(document.createElement("p"),{className:"who",textContent:"No matching workflows found."}));
  }
  $("workflowToolsBtn")?.addEventListener("click",()=>{search.value="";render();dlg.showModal();closeSidebar();});
  $("closeWorkflowTools")?.addEventListener("click",()=>dlg.close()); search.addEventListener("input",render);
})();

// Temporary Chat is discarded; Private Chat is separately stored on this device and excluded from normal history.
window.daxPrivateChat = false;
function startTemporaryChat(){
  window.daxTemporaryChat=true; window.daxPrivateChat=false; current=newChat(); chats=[]; conversation.replaceChildren(); welcome.hidden=false; input.value="";
  $("temporaryChatStatus").textContent="Temporary chat is ON. This conversation is not saved.";
  toast("Temporary chat started. It will not be saved."); closeSidebar();
}
async function privatePinHash(pin,salt){
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(pin),"PBKDF2",false,["deriveBits"]);
  const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:new TextEncoder().encode(salt),iterations:150000,hash:"SHA-256"},key,256);
  return Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,"0")).join("");
}
function privatePinDialog(){let d=$("privatePinDialog");if(d)return d;d=document.createElement("dialog");d.id="privatePinDialog";d.className="settings-dialog";d.innerHTML='<div class="settings-inner"><div class="dialog-head"><h2 id="privatePinTitle">Unlock Private Chat</h2><button class="close" id="privatePinClose" type="button">×</button></div><p id="privatePinHelp"></p><label>Four-digit PIN<input id="privatePinInput" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></label><label id="privatePinConfirmWrap">Confirm PIN<input id="privatePinConfirm" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></label><p id="privatePinError" role="alert"></p><button class="primary" id="privatePinSubmit" type="button">Unlock</button><p class="tool-help-note">Your PIN itself is not stored. This is an app privacy lock, not full encryption against someone with access to your device or browser storage.</p></div>';document.body.append(d);$("privatePinClose").onclick=()=>d.close();["privatePinInput","privatePinConfirm"].forEach(id=>$(id).addEventListener("input",e=>e.target.value=e.target.value.replace(/\D/g,"").slice(0,4)));return d;}
async function startPrivateChat(){
  closeSidebar();const d=privatePinDialog(),key=privateChatKey()+":pin",stored=lsGet(key,null),first=!stored;
  $("privatePinTitle").textContent=first?"Create Private Chat PIN":"Unlock Private Chat";$("privatePinHelp").textContent=first?"Set a four-digit PIN. You will need it each time you open this chat.":"Enter your four-digit PIN.";$("privatePinConfirmWrap").hidden=!first;$("privatePinSubmit").textContent=first?"Create PIN & Open":"Unlock";$("privatePinInput").value="";$("privatePinConfirm").value="";$("privatePinError").textContent="";
  $("privatePinSubmit").onclick=async()=>{const pin=$("privatePinInput").value,confirm=$("privatePinConfirm").value;if(!/^\d{4}$/.test(pin)){$("privatePinError").textContent="Enter exactly four digits.";return;}try{if(first){if(pin!==confirm){$("privatePinError").textContent="PINs do not match.";return;}const salt=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("");lsSet(key,{salt,hash:await privatePinHash(pin,salt)});}else if(await privatePinHash(pin,stored.salt)!==stored.hash){$("privatePinError").textContent="Incorrect PIN.";$("privatePinInput").value="";return;}d.close();window.daxTemporaryChat=false;window.daxPrivateChat=true;let saved=null;try{saved=JSON.parse(localStorage.getItem(privateChatKey())||"null");}catch{}current=saved&&Array.isArray(saved.messages)?saved:newChat();chats=[];renderConversation();input.value="";welcome.hidden=current.messages.length>0;$("temporaryChatStatus").textContent="Private Chat unlocked. Lock it before leaving your device. Online messages still go to the configured AI service.";toast("Private Chat unlocked.");}catch(e){$("privatePinError").textContent="PIN security needs a secure HTTPS connection and a supported browser.";}};d.showModal();setTimeout(()=>$("privatePinInput").focus(),40);
}
function lockPrivateChat(){if(!window.daxPrivateChat)return;window.daxPrivateChat=false;current=newChat();chats=[];conversation.replaceChildren();welcome.hidden=false;input.value="";$("temporaryChatStatus").textContent="Private Chat is locked.";toast("Private Chat locked.");}

$("temporaryChatSideBtn")?.addEventListener("click",startTemporaryChat);
$("privateChatSideBtn")?.addEventListener("click",startPrivateChat);
$("lockPrivateChatBtn")?.addEventListener("click",lockPrivateChat);
document.addEventListener("visibilitychange",()=>{if(document.hidden)lockPrivateChat();});

// Feedback reactions: use the existing thumbs up/down plus a helpful/unclear quick reaction on assistant messages.
document.addEventListener("click",e=>{
  const answer=e.target.closest(".answer-content");
  if(!answer || answer.dataset.reactionReady) return;
  answer.dataset.reactionReady="1";
  const actions=document.createElement("div"); actions.className="msg-actions";
  [["👍 Helpful","helpful"],["🤔 Unclear","unclear"]].forEach(([label,value])=>{
    const b=document.createElement("button"); b.type="button"; b.className="settings-btn"; b.textContent=label;
    b.addEventListener("click",()=>{localStorage.setItem("dax_reaction_"+(answer.id||Date.now()),value);b.textContent=value==="helpful"?"✓ Helpful":"✓ Unclear";});
    actions.appendChild(b);
  });
  answer.insertAdjacentElement("afterend",actions);
});
// Chat Lock: create a device-bound WebAuthn credential, then require it to unlock the page.
const lockKey="dax_webauthn_credential";
function b64url(buf){return btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\\+/g,"-").replace(/\\//g,"_").replace(/=+$/,"");}
function fromB64url(s){return Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")+"===".slice((s.length+3)%4)),c=>c.charCodeAt(0));}
$("chatLockBtn")?.addEventListener("click",async()=>{
  try{
    if(!window.PublicKeyCredential||!navigator.credentials) throw new Error("This browser does not support device authentication.");
    const challenge=crypto.getRandomValues(new Uint8Array(32));
    const cred=await navigator.credentials.create({publicKey:{challenge,rp:{name:"Dax AI"},user:{id:crypto.getRandomValues(new Uint8Array(16)),name:"dax-user",displayName:"Dax AI user"},pubKeyCredParams:[{type:"public-key",alg:-7},{type:"public-key",alg:-257}],authenticatorSelection:{authenticatorAttachment:"platform",userVerification:"required"},timeout:60000,attestation:"none"}});
    if(!cred) throw new Error("Authentication setup was cancelled.");
    localStorage.setItem(lockKey,b64url(cred.rawId)); featureDialog.close();
    toast("Chat Lock set up on this device.");
  }catch(err){toast(err.message||"Could not set up Chat Lock. Use a supported secure browser.");}
});
$("unlockDaxBtn")?.addEventListener("click",async()=>{
  try{
    const id=localStorage.getItem(lockKey); if(!id) throw new Error("No device lock is registered.");
    await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:"public-key",id:fromB64url(id)}],userVerification:"required",timeout:60000}});
    $("daxLockScreen").hidden=true; sessionStorage.setItem("dax_unlocked","1");
  }catch(err){$("lockError").textContent=err.message||"Authentication failed.";}
});
if(localStorage.getItem(lockKey)&&sessionStorage.getItem("dax_unlocked")!=="1"){
  $("daxLockScreen").hidden=false;
}
