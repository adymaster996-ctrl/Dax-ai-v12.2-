// Dax AI V10 Custom AI Studio. Assistant profiles are stored locally on this device.
(() => {
  const KEY = 'dax_v10_custom_assistants';
  const ACTIVE = 'dax_v10_active_assistant';
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const uid = () => 'ai_' + Date.now().toString(36) + Math.random().toString(36).slice(2,7);
  const read = () => { try { const x = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(x) ? x.filter(a => a && typeof a.id === 'string') : []; } catch { return []; } };
  const write = items => { try { localStorage.setItem(KEY, JSON.stringify(items)); return true; } catch { alert('This device is out of storage space. Export your assistants or remove old items.'); return false; } };
  const activeId = () => localStorage.getItem(ACTIVE) || '';
  const active = () => read().find(a => a.id === activeId()) || null;
  const workspace = () => $('aiStudioWorkspace');

  function draw(editId = '') {
    const w = workspace(); if (!w) return;
    const items = read(), selected = items.find(a => a.id === editId) || null;
    const chosen = activeId();
    w.innerHTML = `
      <div class="studio-active"><label>Active assistant<select id="studioActive"><option value="">Dax AI default</option>${items.map(a => `<option value="${esc(a.id)}" ${a.id === chosen ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label><small>Switch assistants at any time. Each one has its own saved profile.</small></div>
      <div class="studio-list">${items.length ? items.map(a => `<article class="studio-card"><div class="studio-avatar">${esc((a.emoji || '🤖').slice(0,4))}</div><div class="studio-card-main"><strong>${esc(a.name)}</strong><small>${esc(a.description || 'Custom assistant')}</small><span>${a.id === chosen ? 'Currently active' : 'Saved assistant'}</span></div><button type="button" class="studio-edit" data-edit="${esc(a.id)}">Edit</button><button type="button" class="studio-delete" data-delete="${esc(a.id)}" aria-label="Delete ${esc(a.name)}">×</button></article>`).join('') : '<p class="tool-help-note">No custom assistants yet. Create your first one below.</p>'}</div>
      <form id="studioForm" class="studio-form">
        <h3>${selected ? 'Edit assistant' : 'Create an assistant'}</h3>
        <input type="hidden" id="studioId" value="${esc(selected?.id || '')}">
        <div class="image-options"><label>Assistant name<input id="studioName" maxlength="60" required value="${esc(selected?.name || '')}" placeholder="e.g. Code Coach"></label><label>Avatar emoji<input id="studioEmoji" maxlength="4" value="${esc(selected?.emoji || '🤖')}" placeholder="🤖"></label></div>
        <label>What is this assistant for?<input id="studioDescription" maxlength="500" value="${esc(selected?.description || '')}" placeholder="e.g. Helps me learn Python"></label>
        <label>Personality and instructions<textarea id="studioInstructions" rows="5" maxlength="6000" required placeholder="You are a patient coding tutor. Explain errors simply, give examples, and help me practise…">${esc(selected?.instructions || '')}</textarea></label>
        <div class="tool-actions"><button class="primary" type="submit">${selected ? 'Save changes' : 'Create AI assistant'}</button>${selected ? '<button type="button" id="studioCancel">Cancel</button>' : ''}</div>
      </form>
      <div class="studio-footer"><button type="button" id="studioExport">Export assistants</button><label class="studio-import">Import assistants<input type="file" id="studioImportFile" accept="application/json,.json" hidden></label></div>
      <p class="tool-help-note">Profiles are stored in this browser. Use Export to move them to another device. Cloud AI replies still need an internet connection.</p>`;
    $('studioActive').onchange = e => { localStorage.setItem(ACTIVE, e.target.value); draw(); window.dispatchEvent(new CustomEvent('dax-assistant-changed')); };
    $('studioForm').onsubmit = e => {
      e.preventDefault(); const id = $('studioId').value || uid();
      const item = { id, name: $('studioName').value.trim(), emoji: $('studioEmoji').value.trim() || '🤖', description: $('studioDescription').value.trim(), instructions: $('studioInstructions').value.trim(), updated: Date.now() };
      if (!item.name || !item.instructions) return;
      const list = read(), index = list.findIndex(a => a.id === id); if (index >= 0) list[index] = item; else list.push(item);
      if (write(list)) { localStorage.setItem(ACTIVE, id); draw(); window.dispatchEvent(new CustomEvent('dax-assistant-changed')); }
    };
    $('studioCancel')?.addEventListener('click', () => draw());
    w.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => draw(b.dataset.edit));
    w.querySelectorAll('[data-delete]').forEach(b => b.onclick = () => { const a = read().find(x => x.id === b.dataset.delete); if (!a || !confirm(`Delete ${a.name}?`)) return; write(read().filter(x => x.id !== a.id)); if (activeId() === a.id) localStorage.removeItem(ACTIVE); draw(); window.dispatchEvent(new CustomEvent('dax-assistant-changed')); });
    $('studioExport').onclick = () => { const blob = new Blob([JSON.stringify({ version: 1, assistants: read() }, null, 2)], {type:'application/json'}); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'dax-ai-assistants.json'; a.click(); URL.revokeObjectURL(url); };
    $('studioImportFile').onchange = async e => { const f = e.target.files?.[0]; if (!f) return; try { const data = JSON.parse(await f.text()); const incoming = Array.isArray(data) ? data : data.assistants; if (!Array.isArray(incoming)) throw new Error('No assistants found'); const existing = read(); for (const a of incoming) if (a && typeof a.name === 'string' && typeof a.instructions === 'string') existing.push({ id: uid(), name: a.name.slice(0,60), emoji: String(a.emoji || '🤖').slice(0,4), description: String(a.description || '').slice(0,500), instructions: a.instructions.slice(0,6000), updated: Date.now() }); if (write(existing)) draw(); } catch (err) { alert('Could not import that assistant file: ' + err.message); } };
  }

  function syncButton() { const b = $('aiStudioBtn'), a = active(); if (b) b.textContent = a ? `🤖 AI: ${a.name}` : '🤖 AI Studio'; }
  function open() { draw(); const d = $('aiStudioDialog'); if (d && !d.open) d.showModal(); }
  window.daxStudio = { open, getActiveAssistant: () => { const a = active(); return a ? { name: a.name, description: a.description, instructions: a.instructions } : null; } };
  syncButton();
  window.addEventListener('dax-assistant-changed', syncButton);
  document.addEventListener('click', e => {
    if (e.target.closest('#aiStudioBtn')) open();
    const openBtn = e.target.closest('[data-open-dialog]'); if (openBtn) { if (openBtn.dataset.openDialog === 'aiStudioDialog') { open(); return; } const d = $(openBtn.dataset.openDialog); if (d && !d.open) d.showModal(); }
    const closeBtn = e.target.closest('[data-close-dialog]'); if (closeBtn) $(closeBtn.dataset.closeDialog)?.close();
  });
})();
