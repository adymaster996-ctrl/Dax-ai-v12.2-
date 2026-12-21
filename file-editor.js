// Local, browser-only text/code file editor. It downloads an edited copy; it never writes to a server filesystem.
(() => {
 const $=id=>document.getElementById(id); const dialog=$('fileEditorDialog'); if(!dialog)return;
 const input=$('fileEditorInput'), name=$('fileEditorName'), text=$('fileEditorText'), status=$('fileEditorStatus');
 document.addEventListener('click',e=>{if(e.target.closest('#fileEditorBtn')){if(!dialog.open)dialog.showModal();}});
 document.addEventListener('click',e=>{const b=e.target.closest('[data-close-dialog="fileEditorDialog"]');if(b)dialog.close();});
 input.addEventListener('change',async()=>{const f=input.files?.[0];if(!f)return;if(f.size>2_000_000){status.textContent='For safety, this editor supports text files up to 2 MB.';input.value='';return;}try{const value=await f.text();if(value.includes('\u0000'))throw new Error('This looks like a binary file, not editable text.');name.value=f.name;text.value=value;status.textContent=`Loaded ${f.name} (${f.size.toLocaleString()} bytes). Your original file is unchanged.`;}catch(err){status.textContent=err.message||'Could not open this file.';} });
 $('fileEditorDownload').addEventListener('click',()=>{const filename=(name.value.trim()||'updated.txt').replace(/[\\/:*?"<>|]/g,'_');const blob=new Blob([text.value],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent=`Downloaded updated copy: ${filename}.`;});
 $('fileEditorCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(text.value);status.textContent='Contents copied.';}catch{status.textContent='Clipboard access was blocked by the browser.';}});
})();
