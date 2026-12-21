(() => {
 const $=id=>document.getElementById(id), grid=$('v11ToolsGrid'), dialog=$('v11ToolsDialog');
 if(!grid||!dialog)return;
 let features=[];
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 fetch('/v11-features.json').then(r=>r.json()).then(v=>{features=v;render();}).catch(()=>{grid.textContent='Could not load the V11 feature list.';});
 function ensureDiagnostics(){
  if(document.getElementById('daxAwarenessPanel')) return;
  const wrap=document.createElement('section'); wrap.id='daxAwarenessPanel';
  wrap.style.cssText='margin:12px 0;padding:12px;border:1px solid var(--line,#8885);border-radius:12px';
  wrap.innerHTML='<div style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap"><div><b>Dax Self-Awareness Engine</b><div style="font-size:12px;opacity:.75">Local capability and health checks — not consciousness</div></div><button type="button" id="daxRunAwareness" class="settings-btn">Run self-check</button></div><div id="daxAwarenessResults" aria-live="polite" style="margin-top:8px;font-size:13px"></div>';
  const search=$('v11ToolSearch'); if(search) search.insertAdjacentElement('afterend',wrap); else grid.parentElement?.prepend(wrap);
  $('daxRunAwareness')?.addEventListener('click',runAwareness);
 }
 async function runAwareness(){
  const out=$('daxAwarenessResults'), started=performance.now(); if(!out)return;
  out.textContent='Checking local app status…';
  const rows=[]; const add=(group,label,status,detail)=>rows.push({group,label,status,detail});
  add('Capability Awareness','Feature catalogue',features.length?'PASS':'CHECK',`${features.length} searchable workflows loaded; catalogue entries are not all native modules.`);
  add('Capability Awareness','Offline tools module',typeof window!=='undefined' && !!document.querySelector('script[src="/offline-hub.js"]')?'PRESENT':'CHECK','Script is referenced by this page; this does not test every offline tool.');
  add('Capability Awareness','Website Reader',features.some(x=>x.name==='Website Reader')?'LISTED':'NOT LISTED','Public-page reading needs server access and internet.');
  add('Performance Awareness','Connection',navigator.onLine?'ONLINE':'OFFLINE','Browser connection indicator; a captive portal or blocked API may still fail.');
  try{const m=performance.memory;add('Performance Awareness','JS heap',m? 'AVAILABLE':'UNSUPPORTED',m?`${Math.round(m.usedJSHeapSize/1048576)} MB used of ${Math.round(m.jsHeapSizeLimit/1048576)} MB limit`:'This browser does not expose JavaScript memory metrics.');}catch{add('Performance Awareness','JS heap','UNSUPPORTED','Browser does not expose this metric.');}
  try{if(navigator.storage?.estimate){const e=await navigator.storage.estimate();add('Performance Awareness','Browser storage','AVAILABLE',`${Math.round((e.usage||0)/1048576)} MB used; ${e.quota?Math.round(e.quota/1048576)+' MB estimated quota':'quota unavailable'}.`);}else add('Performance Awareness','Browser storage','UNSUPPORTED','Storage estimate API is unavailable.');}catch{add('Performance Awareness','Browser storage','CHECK','Could not read storage estimate.');}
  const assets=['/v11-features.json','/offline-hub.js','/offline-study.js','/app.js'];
  for(const path of assets){try{const r=await fetch(path,{method:'HEAD',cache:'no-store'});add('Maintenance Awareness',path,r.ok?'PASS':'CHECK',`HTTP ${r.status}`);}catch{add('Maintenance Awareness',path,'FAIL','Asset could not be reached.');}}
  if('serviceWorker' in navigator){try{const reg=await navigator.serviceWorker.getRegistration();add('Maintenance Awareness','Service worker',reg?'REGISTERED':'NOT REGISTERED',reg?'A service worker registration exists; cached assets may still need validation.':'Offline caching may be unavailable until registration succeeds.');}catch{add('Maintenance Awareness','Service worker','CHECK','Could not inspect registration.');}}else add('Maintenance Awareness','Service worker','UNSUPPORTED','Browser does not support service workers.');
  add('Capability Awareness','Smart Tutor',window.daxTutor?'PRESENT':'CHECK',window.daxTutor?'Tutor module loaded; progress is stored in this browser only.':'Tutor script did not load.');
  add('Quality Awareness','Answer verification','LIMITED','Local checks cannot prove an AI answer is true; use sources and disclose uncertainty.');
  add('Improvement Awareness','History comparison','READY','This check can be saved locally and compared with later checks; one run is not a benchmark.');
  const elapsed=Math.round(performance.now()-started); const report={at:new Date().toISOString(),elapsed_ms:elapsed,rows};
  try{const key='dax_self_awareness_history_v1',old=JSON.parse(localStorage.getItem(key)||'[]');old.push(report);localStorage.setItem(key,JSON.stringify(old.slice(-10)));}catch{}
  const escHtml=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  out.innerHTML=`<p><b>Completed in ${elapsed} ms.</b> Last 10 reports are saved in this browser when storage allows.</p>`+rows.map(x=>`<div style="padding:6px 0;border-top:1px solid var(--line,#8885)"><b>${escHtml(x.group)} · ${escHtml(x.label)}</b> — ${escHtml(x.status)}<div style="opacity:.75">${escHtml(x.detail)}</div></div>`).join('')+'<p style="font-size:12px;opacity:.75">Dax is software, not conscious. This report measures only browser-visible signals.</p>';
 }
 function render(){
  ensureDiagnostics();
  const q=($('v11ToolSearch')?.value||'').trim().toLowerCase();
  const matches=features.filter(x=>(x.name+' '+(x.category||'')).toLowerCase().includes(q));
  const shown=matches.slice(0,100);
  const tutorCard=(!q||'smart tutor learn any skill 4 hours'.includes(q)||q.includes('tutor'))?'<button type="button" class="v11-tool-card" data-tutor="1"><b>🎓 Smart Tutor</b><small>Learn any skill in 4 hours</small></button>':'';
  const count=`<p class="muted" style="font-size:12px">Showing ${shown.length} of ${matches.length} matching guided workflows · ${features.length} total. Search by name or category.</p>`;
  grid.innerHTML=count+tutorCard+shown.map(x=>`<button type="button" class="v11-tool-card" data-name="${esc(x.name)}"><b>${esc(x.name)}</b><small>${esc(x.category||'Dax AI workflow')} · Prepare in chat</small></button>`).join('')||(tutorCard?'':'<p>No matching features.</p>');
 }
 $('v11ToolsBtn')?.addEventListener('click',()=>{render();dialog.showModal();});
 $('closeV11Tools')?.addEventListener('click',()=>dialog.close());
 $('v11ToolSearch')?.addEventListener('input',render);
 grid.addEventListener('click',e=>{
  if(e.target.closest('[data-tutor]')){dialog.close();window.daxTutor?.open();return;}
  const b=e.target.closest('[data-name]'); if(!b)return;
  const item=features.find(x=>x.name===b.dataset.name), input=$('message');
  if(input&&item){input.value=item.prompt+'\n\nMy request: ';input.focus();input.dispatchEvent(new Event('input',{bubbles:true}));dialog.close();}
 });
 window.daxV11FeatureCount=features.length;
})();