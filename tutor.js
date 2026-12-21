// Dax Personal Tutor: a structured 4-hour learning plan for any skill.
// Plan is built locally (works offline); each session sends a focused teaching prompt to the chat.
(() => {
  const KEY = 'dax_tutor_v1';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SESSIONS = [
    ['Map the skill', 'Give a clear map of the skill: what it is, the 5-8 core sub-skills, key vocabulary, and which 20% of it gives most of the results. Then show what a beginner can realistically do after 4 hours.'],
    ['Setup and first win', 'Tell me exactly what tools or materials I need (cheap or free options first) and walk me step by step through the simplest possible first result so I finish with a real win.'],
    ['Core technique 1', 'Teach the most important core technique with a worked example, common mistakes, and a quick check question. Explain why it works, not just how.'],
    ['Practice drill', 'Give me 3 short graded drills on what I have learned so far. Wait for my answers one at a time, then correct me kindly and specifically.'],
    ['Core technique 2', 'Teach the second most important technique, building on the first. Include a worked example and how it combines with the previous technique.'],
    ['Combine and apply', 'Set a small realistic project that combines everything so far. Guide me through it in steps without doing it for me; give hints before answers.'],
    ['Fix weak spots', 'Quiz me with 5 mixed questions or tasks on everything so far, find my weak spots, then re-teach those parts in a different way.'],
    ['Show-off and next steps', 'Have me complete a final mini-challenge, give honest feedback, then give me a 30-day practice plan, the best free resources, and the habits that make progress fastest.']
  ];
  const OFFLINE_LESSONS = [
    {keys:['pancake'],title:'Make pancakes',safety:'Ask an adult to help with the hot pan.',steps:['Gather flour, an egg, milk, a pinch of salt, a bowl and whisk.','Wash hands. Mix flour and salt, add egg, then whisk in milk gradually until smooth.','With adult help, warm a lightly greased pan over medium heat. Pour in a little batter.','Cook until bubbles appear and edges set. With adult help, flip and cook until golden.','Serve, turn off the stove, let the pan cool and clean up.'],quiz:'Why should an adult help with the hot pan?'},
    {keys:['fruit salad','salad'],title:'Make fruit salad',safety:'Use a clean board. Ask an adult to help with knives.',steps:['Choose 2–4 fruits such as banana, apple, orange or papaya.','Wash hands and wash fruit. Prepare a clean bowl and board.','With supervision, peel or cut fruit into bite-sized pieces; remove seeds and stones.','Mix gently in the bowl. Add a little lemon or lime juice if desired.','Cover and refrigerate leftovers promptly.'],quiz:'Why do we wash fruit and hands first?'},
    {keys:['fried rice','rice'],title:'Make vegetable fried rice',safety:'Use rice cooled quickly and stored in the fridge. Reheat until steaming hot.',steps:['Prepare safely stored cold rice, vegetables and a little oil.','Wash hands. With adult supervision, heat oil in a pan and cook vegetables until tender.','Add cold rice, break up clumps and stir often.','Reheat until steaming hot throughout. Cook any egg fully.','Serve immediately and refrigerate leftovers quickly.'],quiz:'Why should cooked rice be cooled quickly and refrigerated?'},
    {keys:['shoelace','shoelaces','tie shoes'],title:'Tie shoelaces',safety:'Sit down and keep laces out of walkways.',steps:['Hold one lace end in each hand.','Cross right over left, tuck underneath and pull gently.','Make a loop with one lace.','Wrap the other lace around it and push a folded section through the opening.','Pull both loops evenly to tighten the bow.'],quiz:'What are the two loops often called?'},
    {keys:['knot','tie knots','square knot','reef knot'],title:'Tie a square (reef) knot',safety:'Practise with soft rope on the ground. Never use this knot for climbing, rescue or lifting people.',steps:['Hold one rope end in each hand.','Cross right over left and pass it underneath. Pull gently.','Cross left over right and pass it underneath. Pull both ends evenly.','Check that it lies neatly and symmetrically. If twisted, untie and retry.','Remember: right over left, then left over right.'],quiz:'After right over left, which end goes over second?'}
  ];
  const findOfflineLesson = skill => { const q=String(skill||'').toLowerCase(); return OFFLINE_LESSONS.find(x=>x.keys.some(k=>q.includes(k)))||null; };
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  let state = load(), timer = null, left = 0;

  const avg = st => { const v = Object.values(st.rating || {}); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
  const weak = st => (st.done || []).filter(i => (st.rating || {})[i] && st.rating[i] <= 2).map(i => SESSIONS[i][0]);
  function adapt(st, i) {
    const a = avg(st), w = weak(st), out = [];
    if (a && a <= 2.5) out.push('The learner is finding this hard: slow down, use simpler words, smaller steps and more everyday analogies.');
    else if (a >= 4.2) out.push('The learner is finding this easy: move faster, skip basics they know, and add a harder stretch task.');
    if (w.length) out.push('They rated these earlier sessions as weak, so weave in quick revision of: ' + w.join(', ') + '.');
    if (st.notes && st.notes[i - 1]) out.push('Their note after the last session: "' + st.notes[i - 1] + '".');
    return out.join(' ');
  }
  const prompt = (st, i) => `PERSONAL TUTOR - Session ${i + 1} of 8 (${SESSIONS[i][0]}), about 30 minutes of a 4-hour course.
Skill: ${st.skill}. My level: ${st.level}. My goal: ${st.goal || 'get a solid beginner foundation'}.
${SESSIONS[i][1]}
${adapt(st, i)}
Be a patient tutor: short explanations, one step at a time, ask me to try things and check my work, and keep this session to about 30 minutes. Be honest that 4 hours builds a strong beginner foundation rather than mastery, and say plainly when you are unsure instead of guessing. If this skill is risky (medical, electrical, legal, etc.) include safety notes. ${i ? 'Continue from the previous sessions in this chat.' : ''}`;

  function ui() {
    if ($('daxTutorDialog')) return;
    const d = document.createElement('dialog');
    d.id = 'daxTutorDialog'; d.className = 'settings-dialog';
    d.innerHTML = '<div class="settings-inner"><div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">🎓 Personal Tutor</h3><button type="button" id="tutorClose" class="settings-btn">Close</button></div><div id="tutorBody"></div></div>';
    document.body.appendChild(d);
    $('tutorClose').onclick = () => d.close();
    d.addEventListener('click', onClick);
    d.addEventListener('close', () => stopTimer());
  }
  function stopTimer() { if (timer) clearInterval(timer); timer = null; }
  const fmt = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');

  function render() {
    const b = $('tutorBody');
    if (!state) {
      b.innerHTML = `<p>Learn any skill in 4 hours: 8 focused 30-minute sessions with teaching, practice and feedback. Four hours builds a strong beginner foundation, not mastery.</p>
      <label>What skill?<input id="tutSkill" maxlength="80" placeholder="e.g. guitar chords, Python, bread baking"></label>
      <label>Your level<select id="tutLevel"><option>complete beginner</option><option>some experience</option><option>intermediate</option></select></label>
      <label>Your goal (optional)<input id="tutGoal" maxlength="160" placeholder="e.g. play 3 songs"></label>
      <p><button type="button" class="settings-btn" data-act="start">Build my 4-hour course</button></p>`;
      return;
    }
    const done = state.done.length, pct = Math.round(done / 8 * 100);
    b.innerHTML = `<p><b>${esc(state.skill)}</b> · ${esc(state.level)}<br>${done}/8 sessions · ${done * 30} of 240 minutes (${pct}%)</p>
    <div style="height:8px;border-radius:6px;background:#8883;overflow:hidden"><div style="height:100%;width:${pct}%;background:#4f8cff"></div></div>
    <div id="tutTimer" style="font-size:22px;margin:10px 0" aria-live="polite">${timer ? fmt(left) : ''}</div>
    ${SESSIONS.map((s, i) => `<div style="padding:8px 0;border-top:1px solid #8885;display:flex;gap:8px;align-items:center;justify-content:space-between"><span>${state.done.includes(i) ? '✅' : (i === state.next ? '▶️' : '⬜')} <b>${i + 1}. ${esc(s[0])}</b> <small>30 min</small></span><span><button type="button" class="settings-btn" data-act="go" data-i="${i}">${state.done.includes(i) ? 'Redo' : 'Start'}</button>${!state.done.includes(i) ? ` <button type="button" class="settings-btn" data-act="done" data-i="${i}">Done</button>` : ''}</span></div>`).join('')}
    ${state.rate != null ? `<div style="padding:10px;border:1px solid #8885;border-radius:10px;margin:8px 0"><b>How confident do you feel about "${esc(SESSIONS[state.rate][0])}"?</b><div style="margin:6px 0">${[1,2,3,4,5].map(n => `<button type="button" class="settings-btn" data-act="rate" data-n="${n}">${n}</button>`).join(' ')}</div><small>1 = lost, 5 = could teach it. This tunes your next session.</small></div>` : ''}
    <div style="margin-top:10px;padding:10px;border:1px dashed #8885;border-radius:10px;font-size:13px"><b>Tutor self-check</b><br>${selfCheck()}</div>
    ${done === 8 ? '<p><b>Course complete!</b> Ask Dax for your 30-day practice plan to keep going.</p>' : ''}
    <p><button type="button" class="settings-btn" data-act="reset">New skill</button></p>`;
  }

  function renderOfflineLesson(lesson){const n=state.offlineStep||0;$('tutorBody').innerHTML=`<h3>${esc(lesson.title)}</h3><p><b>Safety:</b> ${esc(lesson.safety)}</p><div class="tool-result"><b>Step ${n+1} of ${lesson.steps.length}</b><p>${esc(lesson.steps[n])}</p></div><p><button class="settings-btn" data-act="offline-prev" ${n===0?'disabled':''}>Previous</button> <button class="settings-btn" data-act="offline-next" ${n===lesson.steps.length-1?'disabled':''}>Next</button></p><p><button class="settings-btn" data-act="offline-quiz">Ask a question</button> <button class="settings-btn" data-act="offline-done">Finish lesson</button></p><p id="tutorOfflineQuiz" class="tool-result" hidden></p><button class="settings-btn" data-act="back">Back to course</button><p class="tool-help-note">This lesson is stored in the app and works without internet.</p>`;}
  function renderOfflineFallback(){const hit=window.daxKnowledge?.searchTopics?.(state.skill);const detail=hit?`<h4>${esc(hit.title)}</h4><p>${esc(hit.text)}</p>`:'';$('tutorBody').innerHTML=`<h3>${esc(state.skill)} · Offline learning</h3><p>The internet-based AI teacher is unavailable, but you can still study with this local lesson guide.</p>${detail}<ol><li>Write what you already know about ${esc(state.skill)}.</li><li>Break it into three small parts and learn one part at a time.</li><li>Find an example in the offline encyclopedia or dictionary.</li><li>Explain the idea in your own words without looking.</li><li>Check what you missed, then try again.</li></ol><p>Built-in practical lessons: pancakes, fruit salad, fried rice, shoelaces and square knots. For other subjects, use the offline encyclopedia and this study guide.</p><button class="settings-btn" data-act="back">Back to course</button><p class="tool-help-note">Offline lessons use information stored on this device; they do not generate new AI answers.</p>`;}
  function selfCheck() {
    const a = avg(state), w = weak(state), mins = Object.values(state.mins || {}).reduce((x, y) => x + y, 0);
    const rows = [
      'What I know about you: your skill, level, goal, ' + Object.keys(state.rating || {}).length + ' confidence rating(s) and ' + mins + ' tracked minute(s), stored only in this browser.',
      a ? 'Your average confidence is ' + a.toFixed(1) + '/5, so I am ' + (a <= 2.5 ? 'slowing down and simplifying.' : a >= 4.2 ? 'speeding up and adding stretch tasks.' : 'keeping the pace steady.') : 'No confidence ratings yet, so I am using the default pace.',
      w.length ? 'Weak spots I will revisit: ' + w.join(', ') + '.' : 'No weak spots flagged.',
      (navigator.onLine && (!window.daxIsOnline || window.daxIsOnline()) ? 'Online: AI teaching is available; built-in lessons also work offline.' : 'Offline: built-in food and knot-tying lessons work locally; general AI teaching needs internet.'),
      'Limits: I cannot see or hear you, I only know what you tell me, and the AI can make mistakes, so verify anything important. I am software, not conscious.'
    ];
    return rows.map(esc).join('<br>');
  }

  function sendToChat(text) {
    const input = $('message'); if (!input) return;
    input.value = text; input.dispatchEvent(new Event('input', { bubbles: true }));
    const f = input.form; if (f && f.requestSubmit) f.requestSubmit(); else $('sendBtn')?.click();
  }

  function onClick(e) {
    const t = e.target.closest('[data-act]'); if (!t) return;
    const act = t.dataset.act, i = +t.dataset.i;
    if(act==='back'){render();return;}
    if(['offline-prev','offline-next','offline-quiz','offline-done'].includes(act)){const l=findOfflineLesson(state.skill);if(!l)return;if(act==='offline-prev')state.offlineStep=Math.max(0,(state.offlineStep||0)-1);if(act==='offline-next')state.offlineStep=Math.min(l.steps.length-1,(state.offlineStep||0)+1);if(act==='offline-quiz'){$('tutorOfflineQuiz').textContent=l.quiz;$('tutorOfflineQuiz').hidden=false;return;}if(act==='offline-done'){const n=state.offlineSession??state.next;if(!state.done.includes(n))state.done.push(n);state.next=Math.min(7,n+1);state.rate=n;save(state);render();return;}save(state);renderOfflineLesson(l);return;}
    if (act === 'start') {
      const skill = $('tutSkill').value.trim(); if (!skill) { $('tutSkill').focus(); return; }
      state = { skill, level: $('tutLevel').value, goal: $('tutGoal').value.trim(), done: [], next: 0, rating: {}, notes: {}, mins: {}, offlineStep: 0 };
      save(state); render();
    } else if (act === 'go') {
      stopTimer();
      const offlineLesson=findOfflineLesson(state.skill);
      if (!navigator.onLine || (window.daxIsOnline && !window.daxIsOnline())) { if(offlineLesson){state.offlineStep=0;state.offlineSession=i;save(state);renderOfflineLesson(offlineLesson);} else renderOfflineFallback(); return; }
      left = 1800;
      timer = setInterval(() => { left--; const el = $('tutTimer'); if (el) el.textContent = left > 0 ? fmt(left) : '⏰ Time is up. Mark it done when ready.'; if (left <= 0) stopTimer(); }, 1000);
      $('daxTutorDialog').close(); sendToChat(prompt(state, i));
      state.next = i; state.t0 = Date.now(); state.cur = i; save(state);
    } else if (act === 'done') {
      stopTimer(); if (!state.done.includes(i)) state.done.push(i);
      if (state.t0 && state.cur === i) { state.mins[i] = Math.max(1, Math.round((Date.now() - state.t0) / 60000)); state.t0 = null; }
      state.next = Math.min(7, Math.max(...state.done) + 1); state.rate = i; save(state); render();
    } else if (act === 'rate') {
      state.rating[state.rate] = +t.dataset.n; state.rate = null; save(state); render();
    } else if (act === 'reset') {
      if (confirm('Start a new skill? Current progress will be cleared.')) { stopTimer(); state = null; try { localStorage.removeItem(KEY); } catch {} render(); }
    }
  }

  function open() { ui(); render(); $('daxTutorDialog').showModal(); }
  // Smart Tutor is launched from the Offline Tools workspace, keeping one clear entry point.
  window.daxTutor = { open };
})();
