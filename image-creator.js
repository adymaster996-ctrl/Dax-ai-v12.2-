// Dax AI V10 image creation UI. The API key remains on the server.
(() => {
  const $ = id => document.getElementById(id);
  const form = $('imageCreatorForm'); if (!form) return;
  const dialog = $('imageCreatorDialog');
  const status = $('imageCreatorStatus');
  const result = $('imageCreatorResult');
  let lastUrl = '';
  function open() { if (dialog && !dialog.open) dialog.showModal(); }
  document.addEventListener('click', e => { if (e.target.closest('#imageCreatorBtn')) open(); });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const prompt = $('imagePrompt').value.trim(); if (!prompt) return;
    if (!navigator.onLine) { status.textContent = 'Image creation needs an internet connection.'; return; }
    const button = $('imageGenerateBtn'); button.disabled = true; button.textContent = 'Creating…'; status.textContent = 'Sending your prompt to the image model. This can take a little while.'; result.hidden = true;
    try {
      const response = await fetch('/api/images', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ prompt, style:$('imageStyle').value, aspect:$('imageAspect').value }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || `Image request failed (${response.status})`);
      if (!data.image || !data.mimeType) throw new Error('The image service did not return an image.');
      if (lastUrl) URL.revokeObjectURL(lastUrl);
      const bytes = Uint8Array.from(atob(data.image), c => c.charCodeAt(0));
      lastUrl = URL.createObjectURL(new Blob([bytes], {type:data.mimeType}));
      result.innerHTML = `<img class="generated-image" alt="AI generated result"><div class="tool-actions"><a class="download-image" download="dax-ai-generated-image.png">⬇ Download image</a></div>`;
      const img = result.querySelector('img'); img.src = lastUrl;
      const link = result.querySelector('a'); link.href = lastUrl; link.download = data.mimeType === 'image/jpeg' ? 'dax-ai-generated-image.jpg' : 'dax-ai-generated-image.png';
      result.hidden = false; status.textContent = data.text || 'Image created. Download it to keep a copy.';
    } catch (error) { status.textContent = error.message || 'Image creation failed. Please try again.'; }
    finally { button.disabled = false; button.textContent = '✨ Generate image'; }
  });
})();
