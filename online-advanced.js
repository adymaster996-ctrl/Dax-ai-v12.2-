// Dax AI online intelligence tools. Each tool builds a clear prompt and sends it through the
// normal chat, so it uses the online AI (Gemini) and needs internet. Citation Generator works offline.
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const LEVELS = ['Year 7 (age 11–12)', 'GCSE / high school', 'University', 'Expert'];
  // Each tool: id, icon, name, description, needsNet, fields, build(values) -> prompt text
  const TOOLS = [
    { id: 'reason', icon: '🧩', name: 'Advanced reasoning', desc: 'Work through a hard question step by step', net: true,
      fields: [{ id: 'q', label: 'Your hard question', type: 'textarea' }],
      build: v => `Answer this question with careful, step-by-step reasoning. Show the key steps, then give a clear final answer.\n\nQuestion: ${v.q}` },
    { id: 'selfcheck', icon: '🔍', name: 'Self-correction', desc: 'Check and improve an answer', net: true,
      fields: [{ id: 'a', label: 'Paste the answer to check', type: 'textarea' }],
      build: v => `Review the answer below. Look for mistakes, missing points and unclear wording. Then give a corrected, improved version and list what you changed.\n\nAnswer to review:\n${v.a}` },
    { id: 'confidence', icon: '📊', name: 'Answer confidence', desc: 'Say how sure you are and why', net: true,
      fields: [{ id: 'q', label: 'Question', type: 'textarea' }],
      build: v => `Answer the question below. After the answer, give a confidence level (high, medium or low) and explain what you are sure of, what you are not sure of, and what would change your answer. Do not guess if you do not know.\n\nQuestion: ${v.q}` },
    { id: 'assume', icon: '🕵️', name: 'Assumption detector', desc: 'Find hidden assumptions in an argument', net: true,
      fields: [{ id: 't', label: 'Statement, plan or argument', type: 'textarea' }],
      build: v => `List the hidden assumptions in the statement below. For each one, say why it might be wrong and what evidence would test it.\n\nStatement: ${v.t}` },
    { id: 'debate', icon: '⚖️', name: 'Debate mode', desc: 'Explore both sides of an argument', net: true,
      fields: [{ id: 't', label: 'Topic or claim', type: 'text' }],
      build: v => `Explore this topic as a fair debate. Give the strongest argument FOR it, the strongest argument AGAINST it, the evidence each side uses, and a short summary of where the real disagreement lies. Do not say which side is right.\n\nTopic: ${v.t}` },
    { id: 'adaptive', icon: '🎚️', name: 'Adaptive explanation', desc: 'Explain at your level', net: true,
      fields: [{ id: 't', label: 'What do you want explained?', type: 'text' }, { id: 'lvl', label: 'Your level', type: 'select', options: LEVELS }],
      build: v => `Explain the following for someone at this level: ${v.lvl}. Use language and examples that suit that level, and keep it accurate.\n\nTopic: ${v.t}` },
    { id: 'deepresearch', icon: '🔬', name: 'Deep research', desc: 'Research a complicated topic in depth', net: true,
      fields: [{ id: 't', label: 'Research topic or question', type: 'textarea' }],
      build: v => `Research this topic in depth. Break it into sub-questions, answer each one, note where the evidence is strong or weak, and finish with the main conclusions and open questions. Use reliable sources and say where information may be out of date.\n\nTopic: ${v.t}` },
    { id: 'report', icon: '📄', name: 'Research report', desc: 'Write a structured report', net: true,
      fields: [{ id: 't', label: 'Report topic', type: 'text' }, { id: 'len', label: 'Length', type: 'select', options: ['Short (about 300 words)', 'Medium (about 700 words)', 'Long (about 1,200 words)'] }],
      build: v => `Write a research report on the topic below. Structure it with: Introduction, Key findings (with short headings), Evidence, Limitations, and Conclusion. Length: ${v.len}.\n\nTopic: ${v.t}` },
    { id: 'factcheck', icon: '✅', name: 'Fact verification', desc: 'Check a claim against sources', net: true,
      fields: [{ id: 'c', label: 'Claim to check', type: 'textarea' }],
      build: v => `Check this claim. Say whether it is true, false, partly true or unverified. Give the evidence, name the kinds of sources that would confirm it, and say how confident you are.\n\nClaim: ${v.c}` },
    { id: 'codegen', icon: '💻', name: 'Code generator', desc: 'Write code for a task', net: true,
      fields: [{ id: 't', label: 'What should the code do?', type: 'textarea' }, { id: 'lang', label: 'Language', type: 'text', placeholder: 'e.g. Python' }],
      build: v => `Write ${v.lang || 'clean'} code that does the following. Add short comments, and explain how to run it.\n\nTask: ${v.t}` },
    { id: 'debug', icon: '🐞', name: 'Code debugger', desc: 'Find and fix a bug', net: true,
      fields: [{ id: 'code', label: 'Paste your code', type: 'textarea' }, { id: 'err', label: 'Error message or what goes wrong', type: 'textarea' }],
      build: v => `Find the bug in this code. Explain the cause, show the fixed code, and explain the change.\n\nError or problem: ${v.err}\n\nCode:\n${v.code}` },
    { id: 'sheet', icon: '📈', name: 'Spreadsheet assistant', desc: 'Formulas and spreadsheet help', net: true,
      fields: [{ id: 'q', label: 'What do you want to do in your spreadsheet?', type: 'textarea' }, { id: 'app', label: 'App', type: 'text', placeholder: 'e.g. Excel or Google Sheets' }],
      build: v => `Help me in ${v.app || 'my spreadsheet app'}. Give the exact formula or steps, and explain what each part does.\n\nGoal: ${v.q}` },
    { id: 'workflow', icon: '🔄', name: 'Workflow creator', desc: 'Plan a repeatable process', net: true,
      fields: [{ id: 'g', label: 'What process do you want to set up?', type: 'textarea' }],
      build: v => `Design a clear, step-by-step workflow for the goal below. Number the steps, say who does each one, and note any checks or approvals needed.\n\nGoal: ${v.g}` },
    { id: 'analyst', icon: '📊', name: 'Data analyst', desc: 'Analyse data you paste in', net: true,
      fields: [{ id: 'd', label: 'Paste your data (CSV or table)', type: 'textarea' }, { id: 'q', label: 'What do you want to find out?', type: 'text' }],
      build: v => `Analyse the data below. Summarise the main patterns, give key numbers (totals, averages, highest and lowest), and answer this question: ${v.q || 'What stands out?'}\n\nData:\n${v.d}` },
    { id: 'auto', icon: '🤖', name: 'Auto research', desc: 'Split a topic into questions and write a report', net: true,
      fields: [{ id: 't', label: 'Topic to research', type: 'textarea' }, { id: 'depth', label: 'Depth', type: 'select', options: ['Quick overview', 'Thorough (5 sub-questions)', 'Detailed (8 sub-questions)'] }],
      build: v => { const n = v.depth.startsWith('Detailed') ? 8 : v.depth.startsWith('Thorough') ? 5 : 3; return `Auto research task. Step 1: split the topic below into ${n} clear sub-questions. Step 2: answer each sub-question in turn, under its own heading, noting how confident you are and where the evidence is weak. Step 3: write a short final report that combines the answers, with a summary, key findings and open questions. Say clearly if any information may be out of date.\n\nTopic: ${v.t}`; } },
    { id: 'tutor', icon: '🎓', name: 'AI tutor mode', desc: 'Learn step by step with guidance', net: true,
      fields: [{ id: 'sub', label: 'Subject', type: 'text', placeholder: 'e.g. Maths' }, { id: 't', label: 'Topic', type: 'text' }, { id: 'know', label: 'What you already know (optional)', type: 'textarea' }],
      build: v => `Act as a patient tutor for ${v.sub}, topic: ${v.t}. Ask one question at a time, check my understanding, and guide me to the answer instead of just giving it. Give a hint before a full explanation. ${v.know ? 'What I already know: ' + v.know : ''}` },
    { id: 'exam', icon: '📝', name: 'Exam practice', desc: 'Exam-style questions, marked for you', net: true,
      fields: [{ id: 'sub', label: 'Subject', type: 'text' }, { id: 'lvl', label: 'Exam level', type: 'select', options: ['Primary', 'Year 7 / Middle school', 'GCSE / High school', 'A-level / College', 'University'] }, { id: 'n', label: 'How many questions (1 to 10)', type: 'text', placeholder: '5' }],
      build: v => `Give me exam practice in ${v.sub} at ${v.lvl} level. Ask ${Math.min(10, Math.max(1, parseInt(v.n) || 5))} exam-style questions, one at a time. Wait for my answer before giving the next question. After each answer, mark it, give a score, and explain any mistake briefly.` },
    { id: 'essay', icon: '✍️', name: 'Essay assistant', desc: 'Feedback on your essay, not a ready-made essay', net: true,
      fields: [{ id: 'title', label: 'Essay title or question', type: 'text' }, { id: 'draft', label: 'Paste your draft (optional)', type: 'textarea' }],
      build: v => `Help me with my essay on: ${v.title}. Do not write the essay for me. ${v.draft ? 'Here is my draft. Give feedback on structure, argument, evidence and clarity, with the top three things to improve, then grammar notes. Draft:\n' + v.draft : 'Help me plan it: suggest a clear thesis, an outline and questions to think about.'}` },
    { id: 'multilang', icon: '🌍', name: 'Multi-language helper', desc: 'Understand or answer in another language', net: true,
      fields: [{ id: 't', label: 'Text or question (any language)', type: 'textarea' }, { id: 'lang', label: 'Reply in', type: 'select', options: ['English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 'Hindi', 'Fijian', 'Chinese', 'Japanese', 'Arabic'] }],
      build: v => `Understand the text below, which may be in any language. Then reply in ${v.lang}. If it is not already in ${v.lang}, also say what language it is in and explain any difficult words.\n\n${v.t}` },
    { id: 'photo', icon: '📷', name: 'Photo translator', desc: 'Scan a photo and translate its text', net: true, photo: true,
      fields: [{ id: 'lang', label: 'Translate into', type: 'select', options: ['English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 'Hindi', 'Fijian', 'Chinese', 'Japanese', 'Arabic'] }, { id: 'pic', label: 'Choose a photo of the text', type: 'file' }],
      build: v => `Read all the text in the attached photo. Say what language it is in, then translate it into ${v.lang}. Keep the original line breaks where you can.` },
    { id: 'documentintel', icon: '📄', name: 'Document Intelligence', desc: 'Read, explain, extract and summarise a document', net: true, document: true,
      fields: [{ id: 'file', label: 'Choose a PDF or text document (optional)', type: 'file' }, { id: 'q', label: 'What should Dax do with it?', type: 'textarea', placeholder: 'Summarise it, extract key facts, explain difficult parts…' }],
      build: v => `DOCUMENT INTELLIGENCE: Analyse the attached document if one is provided. ${v.q || 'Create a structured summary.'} Extract key facts and important terms, explain difficult sections in clear language, distinguish what the document says from your own explanation, and never invent missing information.` },
    { id: 'knowledgegraph', icon: '🕸️', name: 'Knowledge Graph', desc: 'Map concepts and explain their connections', net: true,
      fields: [{ id: 'topic', label: 'Main topic', type: 'text' }, { id: 'depth', label: 'Detail level', type: 'select', options: ['Simple (5–8 concepts)', 'Standard (10–15 concepts)', 'Detailed (up to 20 concepts)'] }],
      build: v => `KNOWLEDGE GRAPH: Build a connected concept map about ${v.topic}. Detail: ${v.depth}. Give a central concept, related nodes, labelled connections explaining how each pair is related, and a short legend. Use a readable Mermaid flowchart when possible, followed by a plain-language explanation. Do not invent facts.` },
    { id: 'expertsmode', icon: '🧠', name: 'Multiple Expert Mode', desc: 'Compare several specialist perspectives', net: true,
      fields: [{ id: 'q', label: 'Question or problem', type: 'textarea' }, { id: 'perspectives', label: 'Perspectives', type: 'select', options: ['3 perspectives', '4 perspectives', '5 perspectives'] }],
      build: v => `MULTIPLE EXPERT MODE: Analyse this question from ${v.perspectives}. Choose relevant, genuinely distinct perspectives (for example: educator, scientist, engineer, historian, practical user). Each perspective must state its assumptions, reasoning and limitations. Then compare points of agreement and disagreement and give a balanced conclusion. Do not pretend these are real people or cite sources you have not checked.

Question: ${v.q}` },
    { id: 'projectmanager', icon: '📋', name: 'Project Manager', desc: 'Turn a goal into an organised project plan', net: true,
      fields: [{ id: 'goal', label: 'Project goal', type: 'textarea' }, { id: 'deadline', label: 'Deadline (optional)', type: 'text', placeholder: 'e.g. 20 December' }, { id: 'constraints', label: 'Time, tools or other limits (optional)', type: 'textarea' }],
      build: v => `PROJECT MANAGER: Create a practical project plan for this goal. Include phases, tasks, dependencies, milestones, a progress checklist, risks and a next action. Respect these constraints: ${v.constraints || 'None supplied'}. Deadline: ${v.deadline || 'Not specified'}. Do not invent completed progress; mark assumptions clearly.

Goal: ${v.goal}` },
    { id: 'mindmapgen', icon: '🗺️', name: 'Mind Map Generator', desc: 'Create a structured mind map for a topic', net: true,
      fields: [{ id: 'topic', label: 'Mind map topic', type: 'text' }, { id: 'audience', label: 'Level', type: 'select', options: ['Simple', 'School level', 'Advanced'] }],
      build: v => `MIND MAP GENERATOR: Create a clear mind map for ${v.topic} at ${v.audience} level. Put the main topic in the centre, organise branches and sub-branches, keep labels concise, show useful cross-links, and include a Mermaid mindmap diagram plus a plain-text fallback. Keep facts accurate.` },
    { id: 'cite', icon: '📚', name: 'Citation generator', desc: 'Format a reference (works offline)', net: false,
      fields: [{ id: 'author', label: 'Author (Surname, First initial)', type: 'text', placeholder: 'Smith, J.' }, { id: 'year', label: 'Year', type: 'text' }, { id: 'title', label: 'Title', type: 'text' }, { id: 'pub', label: 'Website or publisher', type: 'text' }, { id: 'url', label: 'Link (optional)', type: 'text' }, { id: 'style', label: 'Style', type: 'select', options: ['APA', 'MLA'] }],
      build: null }
  ];

  function citation(v) {
    const a = v.author.trim(), y = v.year.trim() || 'n.d.', t = v.title.trim(), p = v.pub.trim(), u = v.url.trim();
    if (v.style === 'MLA') return `${a}. "${t}." ${p ? p + ', ' : ''}${y}${u ? ', ' + u : ''}.`;
    return `${a} (${y}). ${t}. ${p ? p + '.' : ''}${u ? ' ' + u : ''}`.replace(/\s+/g, ' ').trim();
  }

  function sendToChat(text) {
    const m = $('message'), btn = $('sendBtn');
    if (!m) return;
    m.value = text; m.dispatchEvent(new Event('input', { bubbles: true }));
    const panel = $('offlineToolsPanel'); if (panel) panel.hidden = true;
    const dlg = $('daxOnlineToolDialog'); if (dlg?.open) dlg.close();
    m.focus();
    if (btn && !btn.disabled) btn.click();
  }

  function render(tool, targetId = 'offlineToolWorkspace') {
    const w = $(targetId); if (!w) return;
    const online = navigator.onLine;
    const fields = tool.fields.map(f => {
      const id = 'adv_' + f.id;
      if (f.type === 'textarea') return `<label>${esc(f.label)}<textarea id="${id}" rows="4"></textarea></label>`;
      if (f.type === 'file') return `<label>${esc(f.label)}<input id="${id}" type="file" accept=".pdf,.txt,.md,.csv,.json,.html,.css,.js,.py,.log,text/*,application/pdf"></label>`;
      if (f.type === 'select') return `<label>${esc(f.label)}<select id="${id}">${f.options.map(o => `<option>${esc(o)}</option>`).join('')}</select></label>`;
      return `<label>${esc(f.label)}<input id="${id}" placeholder="${esc(f.placeholder || '')}"></label>`;
    }).join('');
    const action = tool.build
      ? `<button type="button" id="advGo" ${online ? '' : 'disabled'}>Send to Dax</button><p class="tool-help-note">${online ? '✔ Sends this request through the normal chat. Needs internet.' : '⚠ This tool needs internet. Connect to Wi-Fi to use it.'}</p>`
      : `<button type="button" id="advGo">Make citation</button><div id="advOut" class="tool-result"></div>`;
    w.innerHTML = `<h3>${esc(tool.icon)} ${esc(tool.name)}</h3><p>${esc(tool.desc)}</p>${fields}<div class="tool-actions">${action}</div>`;
    const val = () => { const o = {}; tool.fields.forEach(f => o[f.id] = ($('adv_' + f.id) || {}).value || ''); return o; };
    $('advGo').onclick = () => {
      const v = val();
      if (!tool.build) {
        const need = ['author', 'title'].filter(k => !v[k].trim());
        if (need.length) { $('advOut').textContent = 'Please fill in the author and title.'; return; }
        const c = citation(v);
        $('advOut').innerHTML = `<p>${esc(c)}</p><button type="button" id="advCopy">Copy</button>`;
        $('advCopy').onclick = () => navigator.clipboard.writeText(c).then(() => $('advCopy').textContent = 'Copied');
        return;
      }
      const missing = tool.fields.filter(f => f.type !== 'select' && f.type !== 'file' && !v[f.id].trim());
      if (missing.length) { alert('Please fill in: ' + missing[0].label); return; }
      if (tool.document) {
        const chosen = ($('adv_file') || {}).files?.[0];
        if (chosen) {
          const dt = new DataTransfer(); dt.items.add(chosen); $('fileInput').files = dt.files; $('fileInput').dispatchEvent(new Event('change', { bubbles: true }));
        }
        const m = $('message');
        m.value = tool.build(v); m.dispatchEvent(new Event('input', { bubbles: true }));
        const dlg = $('daxOnlineToolDialog'); if (dlg?.open) dlg.close();
        m.focus();
        if (chosen) toastOnline('Document attached. Press Send to let Dax analyse it.');
        else toastOnline('Document request ready. Attach a file with the + button or paste the text into chat, then Send.');
        return;
      }
      if (tool.photo) {
        if (!navigator.onLine) { alert('Reading text from a photo needs internet. Offline, type the text into Translation instead.'); return; }
        const file = ($('adv_pic') || {}).files && $('adv_pic').files[0];
        if (!file) { alert('Choose a photo first.'); return; }
        const dt = new DataTransfer(); dt.items.add(file); $('photoInput').files = dt.files; $('photoInput').dispatchEvent(new Event('change'));
        setTimeout(() => sendToChat(tool.build(v)), 1500); return;
      }
      sendToChat(tool.build(v));
    };
  }

  function toastOnline(message) {
    if (typeof window.toast === 'function') window.toast(message);
    else { const node = document.createElement('div'); node.className = 'tool-help-note'; node.textContent = message; $('daxOnlineToolWorkspace')?.append(node); }
  }
  function openOnlineTool(id) {
    const tool = TOOLS.find(t => t.id === id);
    const dlg = $('daxOnlineToolDialog');
    if (!tool || !dlg) return false;
    if (!navigator.onLine) { toastOnline('This online tool needs an internet connection.'); return true; }
    render(tool, 'daxOnlineToolWorkspace');
    if (!dlg.open) dlg.showModal();
    return true;
  }

  function install() {
    const plus = $('plusMenu'), panel = $('offlineToolsPanel');
    if (plus && !plus.dataset.advInstalled) installPlus(plus);
    if (panel) installCite(panel);
  }
  // Long-Term Project Mode: projects and notes are saved on this device.
  const PROJECTS = 'dax_projects_v1';
  const projects = () => { try { return JSON.parse(localStorage.getItem(PROJECTS) || '[]'); } catch { return []; } };
  const saveProjects = p => { try { localStorage.setItem(PROJECTS, JSON.stringify(p)); return true; } catch { alert('Device storage is full. Delete something and try again.'); return false; } };
  function renderProject(sel) {
    const w = $('offlineToolWorkspace'); if (!w) return;
    let current = sel || projects()[0]?.id || null;
    const draw = () => {
      const list = projects();
      const p = list.find(x => x.id === current);
      const picker = list.length ? `<label>Project<select id="prSel">${list.map(x => `<option value="${esc(x.id)}" ${x.id === current ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>` : '<p>No projects yet. Create one below.</p>';
      const body = p ? `<p><b>Goal:</b> ${esc(p.goal || 'Not set')}</p>
        <label>Add a note or answer to keep<textarea id="prNote" rows="3" placeholder="Paste a note, fact or answer"></textarea></label>
        <button type="button" id="prSave">Save note</button>
        <h4>Saved notes (${p.notes.length})</h4>
        <div class="tool-result">${p.notes.length ? p.notes.map((n, i) => `<p>${esc(n.text)} <button type="button" data-prdel="${i}">Delete</button></p>`).join('') : 'No notes yet.'}</div>
        <label>Ask about this project<input id="prQ" placeholder="Your question"></label>
        <div class="tool-actions"><button type="button" id="prAsk" ${navigator.onLine ? '' : 'disabled'}>Ask Dax with these notes</button><button type="button" id="prDelProj">Delete project</button></div>
        <p class="tool-help-note">${navigator.onLine ? '✔ Sends your question with this project\'s goal and notes. Needs internet.' : '⚠ Asking needs internet. You can still save and read notes offline.'}</p>` : '';
      w.innerHTML = `<h3>📁 Long-term projects</h3>
        <details class="tool-help" open><summary>How to use</summary><ol><li>Create a project with a name and a goal.</li><li>Save useful notes or answers to it. They stay on this device.</li><li>Ask a question and Dax gets your goal and notes with it.</li></ol><p class="tool-help-note">✔ Notes are saved on this device, even with no internet.</p></details>
        ${picker}${body}
        <h4>New project</h4><input id="prName" placeholder="Project name"><input id="prGoal" placeholder="Goal, e.g. Revise for the science test"><button type="button" id="prNew">Create project</button>`;
      const sel2 = $('prSel'); if (sel2) sel2.onchange = () => { current = sel2.value; draw(); };
      $('prNew').onclick = () => { const name = $('prName').value.trim(); if (!name) { alert('Give the project a name.'); return; } const l = projects(); const np = { id: 'p' + Date.now(), name, goal: $('prGoal').value.trim(), notes: [] }; l.push(np); if (saveProjects(l)) { current = np.id; draw(); } };
      if (!p) return;
      $('prSave').onclick = () => { const t = $('prNote').value.trim(); if (!t) return; const l = projects(); const x = l.find(y => y.id === current); x.notes.push({ text: t, date: new Date().toLocaleDateString() }); if (saveProjects(l)) draw(); };
      w.querySelectorAll('[data-prdel]').forEach(b => b.onclick = () => { const l = projects(); const x = l.find(y => y.id === current); x.notes.splice(Number(b.dataset.prdel), 1); if (saveProjects(l)) draw(); });
      $('prDelProj').onclick = () => { if (!confirm('Delete this project and its notes?')) return; if (saveProjects(projects().filter(y => y.id !== current))) { current = null; draw(); } };
      if ($('prAsk')) $('prAsk').onclick = () => {
        const q = $('prQ').value.trim(); if (!q) { alert('Type a question first.'); return; }
        const notes = p.notes.map(n => '- ' + n.text).join('\n').slice(-4000);
        sendToChat(`Project: ${p.name}\nGoal: ${p.goal || 'not set'}\n\nSaved notes from this project:\n${notes || '(none yet)'}\n\nUsing the project context above where it helps, answer this question: ${q}`);
      };
    };
    draw();
  }

  function installPlus(plus) {
    plus.dataset.advInstalled = '1';
    // Online tools go in the + menu next to the message bar.
    const head = document.createElement('div'); head.className = 'plus-sep'; plus.append(head);
    const label = document.createElement('div'); label.className = 'plus-label'; label.textContent = 'ONLINE TOOLS'; plus.append(label);
    const pb = document.createElement('button'); pb.type = 'button'; pb.className = 'plus-item'; pb.setAttribute('role', 'menuitem'); pb.dataset.advProject = '1';
    pb.innerHTML = '📁 <span><strong>Long-term projects</strong><small>Save notes and ask with your goal</small></span>';
    plus.append(pb);
    TOOLS.filter(t => t.net).forEach(t => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'plus-item'; b.setAttribute('role', 'menuitem'); b.dataset.advTool = t.id;
      b.innerHTML = `${t.icon} <span><strong>${esc(t.name)}</strong><small>${esc(t.desc)}</small></span>`;
      plus.append(b);
    });
    plus.addEventListener('click', e => {
      const pr = e.target.closest('[data-adv-project]');
      if (pr) { e.stopPropagation(); e.preventDefault(); plus.hidden = true; $('plusBtn').setAttribute('aria-expanded', 'false'); $('offlineToolsBtn').click(); setTimeout(() => renderProject(), 150); return; }
      const b = e.target.closest('[data-adv-tool]'); if (!b) return;
      e.stopPropagation(); e.preventDefault();
      const t = TOOLS.find(x => x.id === b.dataset.advTool); if (!t) return;
      plus.hidden = true; $('plusBtn').setAttribute('aria-expanded', 'false');
      $('offlineToolsBtn').click();
      setTimeout(() => render(t), 150);
    }, true);
  }
  function installCite(panel) {
    // Citation generator stays in Offline tools.
    const grid = panel.querySelector('.offline-tool-grid'); if (!grid || grid.dataset.advCite) return;
    grid.dataset.advCite = '1';
    const cite = TOOLS.find(t => !t.net);
    const b = document.createElement('button'); b.type = 'button'; b.dataset.advTool = cite.id;
    b.innerHTML = `${cite.icon}<b>${esc(cite.name)}</b><small>${esc(cite.desc)}</small>`;
    grid.append(b);
    grid.addEventListener('click', e => { const x = e.target.closest('[data-adv-tool]'); if (x) render(cite); });
  }
  new MutationObserver(install).observe(document.body, { childList: true, subtree: true });
  window.daxAdvanced = { citation, openOnlineTool };
})();
