// Dax AI V10 custom chat colours. Local-only persistence keeps this working offline.
(() => {
  const KEY = 'dax_v10_chat_colours';
  const ids = ['chatUserBg','chatUserText','chatAssistantBg','chatAssistantText'];
  const vars = ['--chat-user-bg','--chat-user-text','--chat-assistant-bg','--chat-assistant-text'];
  const defaults = ['#272638','#ffffff','#11131b','#e4e5ee'];
  const valid = value => /^#[0-9a-f]{6}$/i.test(String(value || ''));
  const apply = values => {
    if (!Array.isArray(values) || values.length !== 4 || !values.every(valid)) return false;
    vars.forEach((name,index) => document.documentElement.style.setProperty(name, values[index]));
    ids.forEach((id,index) => { const input=document.getElementById(id); if(input) input.value=values[index]; });
    return true;
  };
  document.getElementById('applyChatColours')?.addEventListener('click', () => {
    const values=ids.map(id=>document.getElementById(id)?.value || '');
    if (!values.every(valid)) return;
    try { localStorage.setItem(KEY,JSON.stringify(values)); apply(values); window.toast?.('Chat colours saved on this device.'); }
    catch { alert('Could not save chat colours on this device.'); }
  });
  document.getElementById('resetChatColours')?.addEventListener('click', () => {
    try { localStorage.removeItem(KEY); } catch {}
    apply(defaults);
    window.toast?.('Chat colours reset.');
  });
  try { const saved=JSON.parse(localStorage.getItem(KEY)||'null'); if(saved) apply(saved); else apply(defaults); }
  catch { apply(defaults); }
})();
