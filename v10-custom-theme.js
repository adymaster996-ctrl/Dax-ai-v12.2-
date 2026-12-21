// V10 custom theme creator. Theme colours are stored locally and work offline.
(() => {
  const $ = id => document.getElementById(id);
  const KEY = 'dax_v10_custom_theme';
  const valid = v => /^#[0-9a-f]{6}$/i.test(String(v || ''));
  function apply(data) {
    if (!data || !valid(data.bg) || !valid(data.panel) || !valid(data.accent)) return;
    const root = document.documentElement;
    root.style.setProperty('--bg', data.bg);
    root.style.setProperty('--panel', data.panel);
    root.style.setProperty('--panel2', data.panel);
    root.style.setProperty('--brand', data.accent);
    root.style.setProperty('--brand2', data.accent);
    root.style.setProperty('--brand-soft', data.accent + '33');
    document.body.dataset.customTheme = 'true';
  }
  function reset() {
    try { localStorage.removeItem(KEY); } catch {}
    document.body.removeAttribute('data-custom-theme');
    ['--bg','--panel','--panel2','--brand','--brand2','--brand-soft'].forEach(k => document.documentElement.style.removeProperty(k));
  }
  $('applyCustomTheme')?.addEventListener('click', () => {
    const data = { bg: $('customThemeBg').value, panel: $('customThemePanel').value, accent: $('customThemeAccent').value };
    try { localStorage.setItem(KEY, JSON.stringify(data)); apply(data); if (window.toast) window.toast('Custom theme saved on this device.'); } catch { alert('Could not save this theme on the device.'); }
  });
  $('resetCustomTheme')?.addEventListener('click', reset);
  try { const data = JSON.parse(localStorage.getItem(KEY) || 'null'); if (data) { $('customThemeBg').value = data.bg; $('customThemePanel').value = data.panel; $('customThemeAccent').value = data.accent; apply(data); } } catch {}
})();
