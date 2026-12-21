// Dax AI Language Teacher. Built-in phrase lessons work offline; open-ended tutoring uses Dax chat online.
(() => {
  const $ = id => document.getElementById(id);
  const KEY = 'dax_language_teacher_v1';
  const LANGS = {
    Spanish: {code:'es-ES', rows:[['Hello','Hola','OH-lah'],['Good morning','Buenos días','BWEH-nos DEE-as'],['Please','Por favor','por fah-VOR'],['Thank you','Gracias','GRAH-syahs'],['Yes / No','Sí / No','see / noh'],['My name is…','Me llamo…','meh YAH-moh'],['How are you?','¿Cómo estás?','KOH-moh ehs-TAHS'],['I am learning','Estoy aprendiendo','ehs-TOY ah-pren-dee-EN-doh']]},
    French: {code:'fr-FR', rows:[['Hello','Bonjour','bohn-ZHOOR'],['Good evening','Bonsoir','bohn-SWAHR'],['Please','S’il vous plaît','seel voo PLEH'],['Thank you','Merci','mehr-SEE'],['Yes / No','Oui / Non','wee / nohn'],['My name is…','Je m’appelle…','zhuh mah-PELL'],['How are you?','Comment ça va ?','koh-mahn sah VAH'],['I am learning','J’apprends','zhah-PRAHN']]},
    Fijian: {code:'fj-FJ', rows:[['Hello','Bula','mboo-lah'],['Good morning','Yadra','YAHN-drah'],['Thank you','Vinaka','vee-NAH-kah'],['Please','Kerekere','keh-reh-KEH-reh'],['Yes','Io','ee-oh'],['No','Sega','SENG-ah'],['What is your name?','O cei na yacamu?','oh thay nah yah-thah-moo'],['My name is…','Na yacaqu o…','nah yah-thah-ngoo oh…']]},
    Hindi: {code:'hi-IN', rows:[['Hello','नमस्ते','na-mas-tay'],['Thank you','धन्यवाद','dhun-ya-vaad'],['Please','कृपया','kri-pa-ya'],['Yes / No','हाँ / नहीं','haan / na-heen'],['My name is…','मेरा नाम … है','may-raa naam … hai'],['How are you?','आप कैसे हैं?','aap kay-say hain'],['Good morning','सुप्रभात','su-pra-bhaat'],['I am learning','मैं सीख रहा/रही हूँ','main seekh ra-ha/ra-hee hoon']]},
    Japanese: {code:'ja-JP', rows:[['Hello','こんにちは','kohn-nee-chee-wah'],['Good morning','おはよう','oh-hah-yoh'],['Thank you','ありがとう','ah-ree-gah-toh'],['Please','お願いします','oh-neh-guy-shee-mahs'],['Yes / No','はい / いいえ','hai / ee-eh'],['My name is…','私の名前は…です','wah-tah-shee no nah-mah-eh wah… des'],['How are you?','お元気ですか','oh-gen-kee des-kah'],['I am learning','勉強しています','ben-kyoh shee-teh-ee-mahs']]},
    Mandarin: {code:'zh-CN', rows:[['Hello','你好','nǐ hǎo'],['Good morning','早上好','zǎo shang hǎo'],['Thank you','谢谢','xiè xie'],['Please','请','qǐng'],['Yes / No','是 / 不','shì / bù'],['My name is…','我叫…','wǒ jiào…'],['How are you?','你好吗？','nǐ hǎo ma'],['I am learning','我在学习','wǒ zài xué xí']]}
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
  const save = x => { try { localStorage.setItem(KEY, JSON.stringify(x)); } catch {} };
  let progress = load(), current = 'Spanish', index = 0;
  function send(prompt) {
    const input = $('message');
    if (!input) return;
    input.value = prompt;
    input.dispatchEvent(new Event('input', {bubbles:true}));
    if (input.form?.requestSubmit) input.form.requestSubmit(); else $('sendBtn')?.click();
  }
  function ensureDialog() {
    if ($('daxLanguageTeacherDialog')) return;
    const d = document.createElement('dialog'); d.id = 'daxLanguageTeacherDialog'; d.className = 'settings-dialog';
    d.innerHTML = `<div class="settings-inner"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h3 style="margin:0">🌍 Language Teacher</h3><button type="button" class="settings-btn" id="languageTeacherClose">Close</button></div><p>Learn at your own pace. Offline phrase lessons are built in; online Dax can teach additional languages and answer open-ended questions.</p><label>Choose a language<select id="languageTeacherSelect">${Object.keys(LANGS).map(x=>`<option>${x}</option>`).join('')}<option>Another language (online)</option></select></label><div id="languageTeacherBody"></div></div>`;
    document.body.appendChild(d); $('languageTeacherClose').onclick=()=>d.close();
    $('languageTeacherSelect').addEventListener('change', e=>{current=e.target.value;index=0;render();});
    d.addEventListener('click', e=>{const b=e.target.closest('[data-lang-act]');if(!b)return;const act=b.dataset.langAct;if(act==='next'){index=Math.min(7,index+1);render();}if(act==='prev'){index=Math.max(0,index-1);render();}if(act==='speak'){const item=LANGS[current]?.rows[index];if(item&&'speechSynthesis'in window){const u=new SpeechSynthesisUtterance(item[1]);u.lang=LANGS[current].code;window.speechSynthesis.cancel();window.speechSynthesis.speak(u);}else $('languageTeacherNote').textContent='Speech playback is not available on this device.';}if(act==='practice'){d.close();send(`Act as my patient ${current} language teacher. Teach me as a complete beginner with short lessons, useful vocabulary, pronunciation guidance, simple grammar and one question at a time. Correct my mistakes kindly. Make a realistic one-day beginner crash course, but explain that fluency takes longer. Start with greetings and ask my first practice question.`);}if(act==='complete'){progress[current]=Math.max(progress[current]||0,index+1);save(progress);$('languageTeacherNote').textContent='Progress saved on this device.';}});
  }
  function render(){const body=$('languageTeacherBody');if(current==='Another language (online)'){body.innerHTML=`<p>This language needs an internet connection for tailored lessons.</p><button class="settings-btn" data-lang-act="practice">Start online language lessons</button><p class="tool-help-note">Offline built-in packs: Spanish, French, Fijian, Hindi, Japanese and Mandarin.</p>`;return;}const rows=LANGS[current].rows,item=rows[index];body.innerHTML=`<div class="tool-result" style="margin-top:12px"><small>LESSON ${index+1} OF ${rows.length} · ${esc(current)}</small><h3 style="margin:8px 0">${esc(item[0])}</h3><div style="font-size:24px;font-weight:700;margin:12px 0">${esc(item[1])}</div><p>Pronunciation guide: <b>${esc(item[2])}</b></p><p><button class="settings-btn" data-lang-act="speak">🔊 Hear pronunciation</button></p><p><button class="settings-btn" data-lang-act="prev" ${index===0?'disabled':''}>Previous</button> <button class="settings-btn" data-lang-act="next" ${index===7?'disabled':''}>Next phrase</button></p><button class="settings-btn" data-lang-act="complete">Save progress</button> <button class="settings-btn" data-lang-act="practice">Practise with Dax online</button><p id="languageTeacherNote" class="tool-help-note">${progress[current]?`Saved progress: ${progress[current]} of 8 phrases.`:'This phrase lesson works offline.'}</p></div>`;}
  function open(){ensureDialog();current='Spanish';index=0;$('languageTeacherSelect').value=current;render();$('daxLanguageTeacherDialog').showModal();}
  window.daxLanguageTeacher={open};
  document.addEventListener('DOMContentLoaded',()=>{
    $('openPersonalTutor')?.addEventListener('click',()=>window.daxTutor?.open?.());
    $('openLanguageTeacher')?.addEventListener('click',open);
  });
})();
