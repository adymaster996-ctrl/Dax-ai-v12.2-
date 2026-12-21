// Local offline assistant: runs on this device and never calls Render or Gemini.
(() => {
  const FACTS_KEY = "dax_offline_facts_v1";
  const clean = s => String(s || "").replace(/\s+/g, " ").trim();
  // Smart local memory: backwards-compatible string facts, explicit saving, conservative
  // preference/project extraction, duplicate merging, and relevance-ranked recall.
  const getFacts = () => { try { const v=JSON.parse(localStorage.getItem(FACTS_KEY) || "[]"); return Array.isArray(v)?v.filter(x=>typeof x==="string"&&x.trim()).slice(0,100):[]; } catch { return []; } };
  const saveFacts = a => { try { const seen=new Set(), out=[]; for(const raw of a){const f=clean(raw).slice(0,220), k=f.toLowerCase();if(f&&!seen.has(k)){seen.add(k);out.push(f);}if(out.length>=100)break;} localStorage.setItem(FACTS_KEY, JSON.stringify(out)); return true; } catch { return false; } };
  function remember(text) {
    const t = clean(text); let fact = "", m;
    if ((m=t.match(/^remember(?: that)?\s+(.{3,220})$/i))) fact=m[1];
    else if ((m=t.match(/^(?:my name is|call me)\s+(.{2,60})$/i))) fact="User's name: "+m[1];
    else if ((m=t.match(/^(?:i am|i'm) working on\s+(.{3,140})$/i))) fact="Current project: "+m[1];
    else if ((m=t.match(/^i prefer\s+(.{3,140})$/i))) fact="Preference: "+m[1];
    else if ((m=t.match(/^please (?:always )?(?:use|keep|make)\s+(.{5,140})$/i))) fact="Preference: "+m[1];
    else if ((m=t.match(/^(?:my goal is|i want to learn)\s+(.{4,140})$/i))) fact="Goal: "+m[1];
    if (fact) { const a=getFacts().filter(x=>x.toLowerCase()!==fact.toLowerCase()); a.unshift(fact); saveFacts(a); return fact; }
    return "";
  }
  function recall(query="") {
    const facts=getFacts(), words=clean(query).toLowerCase().split(/[^a-z0-9]+/).filter(w=>w.length>2);
    return facts.map((fact,index)=>({fact,index,score:words.reduce((n,w)=>n+(fact.toLowerCase().includes(w)?1:0),0)}))
      .sort((a,b)=>b.score-a.score||a.index-b.index).slice(0,12).map(x=>x.fact);
  }
  function math(raw) {
    let s = raw.toLowerCase().replace(/\b(what is|what's|whats|calculate|calc|compute|solve|please)\b/g, " ").replace(/\bplus\b/g, "+").replace(/\bminus\b/g, "-").replace(/\b(times|multiplied by)\b/g, "*").replace(/\b(divided by|over)\b/g, "/").replace(/[×]/g, "*").replace(/[÷]/g, "/").replace(/[?=]/g, " ").trim().replace(/\s/g, "");
    if (!/^[\d.+\-*/()%^]+$/.test(s) || !/\d/.test(s) || !/[+\-*/%^]/.test(s)) return null;
    const tokens = s.match(/\d+\.?\d*|\.\d+|[()+\-*/^%]/g); if (!tokens || tokens.join("") !== s) return null;
    let i = 0, peek = () => tokens[i], next = () => tokens[i++];
    function expr(){let v=term();while(peek()==="+"||peek()==="-"){let o=next(),r=term();v=o==="+"?v+r:v-r;}return v;}
    function term(){let v=power();while(peek()==="*"||peek()==="/"||peek()==="%"){let o=next(),r=power();if((o==="/"||o==="%")&&r===0)throw 0;v=o==="*"?v*r:o==="/"?v/r:v%r;}return v;}
    function power(){let v=unary();if(peek()==="^"){next();v=Math.pow(v,power());}return v;}
    function unary(){if(peek()==="-"){next();return -unary();}if(peek()==="+"){next();return unary();}return atom();}
    function atom(){let t=next();if(t==="("){let v=expr();if(next()!==")")throw 0;return v;}if(!t||!/^[\d.]/.test(t))throw 0;return Number(t);}
    try { const v=expr(); return i===tokens.length&&Number.isFinite(v)?String(+v.toFixed(10)):null; } catch { return null; }
  }
  const study = {
    fractions: "Fractions show parts of a whole. To add or subtract them, make the denominators the same, then add or subtract the numerators.",
    area: "Area is the space inside a 2D shape. Rectangle = length × width. Triangle = ½ × base × perpendicular height. Circle = π × radius². Use square units.",
    volume: "Volume is the space inside a 3D shape. Cuboid = length × width × height. Use cubic units.",
    percentages: "A percentage means out of 100. To find a percentage of an amount, convert it to a decimal and multiply. Example: 20% of 50 = 0.2 × 50 = 10.",
    algebra: "Algebra uses letters for unknown numbers. Example: x + 5 = 12. Subtract 5 from both sides, so x = 7.",
    photosynthesis: "Photosynthesis is how green plants make glucose using light, water and carbon dioxide. Oxygen is released.",
    "food chain": "A food chain shows how energy moves between organisms. It usually starts with a producer, such as a plant."
  };
  const spell = {teh:"the", recieve:"receive", becuase:"because", definately:"definitely", seperate:"separate", untill:"until", thier:"their", wich:"which", occured:"occurred", enviroment:"environment", goverment:"government", tommorow:"tomorrow", adress:"address", freind:"friend", langauge:"language"};
  function summary(history) { const rows=(history||[]).filter(m=>m.role==="user").slice(-8).map((m,i)=>`${i+1}. ${clean(m.content).slice(0,160)}`); return rows.length?"Recent conversation summary:\n"+rows.join("\n"):"There are no messages to summarize yet."; }
  function saveFact(value) { const fact = clean(value).slice(0,180); if (!fact) return false; const a = getFacts().filter(x => x.toLowerCase() !== fact.toLowerCase()); a.unshift(fact); saveFacts(a); return true; }
  function deleteFact(value) { const a = getFacts().filter(x => x !== value); saveFacts(a); }
  function editFact(oldValue, newValue) { const fact = clean(newValue).slice(0,180); if (!fact) return false; const a = getFacts().filter(x => x !== oldValue && x.toLowerCase() !== fact.toLowerCase()); a.unshift(fact); saveFacts(a); return true; }
  window.daxMemory = { remember, recall, facts:getFacts, saveFact, deleteFact, editFact,
    context(query=""){const a=recall(query);return a.length?"Relevant saved memory from previous chats on this device (use only when it helps; ask if unclear):\n- "+a.join("\n- "):"";},
    export(){return getFacts().slice();}, import(items){if(!Array.isArray(items))return false;saveFacts([...items,...getFacts()]);return true;}, clear(){saveFacts([]);} };

  // Offline encyclopedia: load the matching A-Z pack only when requested.
  // The service worker caches each successful response for later offline use.
  const encyclopediaCache = new Map();
  async function findEncyclopediaTopic(query) {
    let q = clean(query).toLowerCase().replace(/[^a-z0-9 ]/g, " ").trim();
    if (!q) return null;
    const follow = /^(?:what about|tell me about|explain|give me) (?:its|their|the) (history|background|characteristics|examples|definition)$/.exec(q);
    if (follow) {
      try { const last = localStorage.getItem("dax_offline_last_topic"); if (last) q = last.toLowerCase(); } catch {}
    }
    const first = (q.match(/[a-z]/) || [""])[0];
    if (!first) return null;
    const candidates = [first, "general", "extra"];
    let best = null, bestScore = 0;
    for (const letter of candidates) {
      let topics = encyclopediaCache.get(letter);
      if (!topics) {
        try {
          const r = await fetch(`/encyclopedia-${letter}.json`);
          if (!r.ok) continue;
          const data = await r.json(); topics = Array.isArray(data.topics) ? data.topics : [];
          encyclopediaCache.set(letter, topics);
        } catch { continue; }
      }
      for (const item of topics) {
        const title = clean(item.title).toLowerCase(), keys = clean(item.keywords).toLowerCase();
        const words = q.split(/\\s+/).filter(w => w.length > 2);
        const overlap = words.length ? words.filter(w => title.includes(w) || keys.includes(w)).length / words.length : 0;
        const score = q === title ? 100 : title.startsWith(q) ? 70 : title.includes(q) ? 45 : keys.includes(q) ? 30 : overlap >= 0.75 ? 20 + overlap * 8 : 0;
        if (score > bestScore) { best = item; bestScore = score; }
      }
      if (bestScore >= 100) break;
    }
    if (!best) return null;
    try { localStorage.setItem("dax_offline_last_topic", best.title); } catch {}
    const details = [best.text, best.longText, best.detailedText,
      best.history ? "Background / history: " + best.history : "",
      best.characteristics ? "Characteristics: " + best.characteristics : "",
      best.examples ? "Examples: " + best.examples : ""].filter(Boolean);
    return `**${best.title}**\n\n${details.join("\n\n")}`.slice(0, 9000);
  }
  window.daxFindEncyclopediaTopic = findEncyclopediaTopic;

  window.daxOfflineSummary = summary;
  window.daxOfflineReply = function(raw, hasAttachment, history=[]) {
    if (hasAttachment) return "I can't inspect photos or files offline. They stay on your device; send them again when you're online.";
    remember(raw);
    const t=clean(raw).toLowerCase();
    const chatText=t.replace(/[.!?,]+$/g, "").trim();
    if (/\b(what(?:'s| is) the time|tell me the time|current time|time now|what time is it|what(?:'s| is) today's date|what date is it|today's date)\b/i.test(t)) {
      const now = new Date();
      const timeText = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true }).format(now);
      const dateText = new Intl.DateTimeFormat(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" }).format(now);
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "device time zone";
      return `Your device's local time is ${timeText}.\nToday is ${dateText}.\nTime zone: ${zone}.`;
    }
    if (/^(show )?(my saved facts|what do you remember)$/.test(t)) { const a=getFacts(); return a.length?"Saved facts on this device:\n- "+a.join("\n- "):"No saved facts yet. Say ‘Remember that …’ to save one."; }
    if (/^(summarize|summary of) (this )?(chat|conversation)$/.test(t)) return summary(history);
    if (/^summarize this[: ]/i.test(raw)) { const body=clean(raw.replace(/^summarize this[: ]/i,"")); return body ? "Quick summary: " + body.slice(0, 420) + (body.length>420?"…":"") : summary(history); }
    if (/^explain this in simple words[: ]/i.test(raw)) { const body=clean(raw.replace(/^explain this in simple words[: ]/i,"")); return body ? "In simple words: " + body.slice(0, 500) : "Send the text or topic you want explained."; }
    if (/^(fix the grammar|improve my writing)[: ]/i.test(raw)) { const body=clean(raw.replace(/^(fix the grammar|improve my writing)[: ]/i,"")); return "Offline writing check (basic):\n" + body + "\n\nFor full grammar and style improvements, reconnect to the internet."; }
    if (/^translate this into english[: ]/i.test(raw)) return "Translation needs language data that isn't bundled in this offline version. Reconnect and Dax can translate it.";
    if (/^(save|remember) fact[: ]/i.test(raw)) { const v=clean(raw.replace(/^(save|remember) fact[: ]/i,"")); if(v){const a=getFacts();a.unshift(v);saveFacts(a);} return "Saved that fact on this device for future chats."; }
    if (/^(check spelling|spell check|spelling)[: ]/i.test(raw)) { let count=0;const fixed=raw.replace(/^(check spelling|spell check|spelling)[: ]/i,"").replace(/\b[a-z]+\b/gi,w=>{if(!spell[w.toLowerCase()])return w;count++;const f=spell[w.toLowerCase()];return w[0]===w[0].toUpperCase()?f[0].toUpperCase()+f.slice(1):f;});return count?`Suggested correction:\n${fixed}\n\nFixed ${count} common spelling mistake(s).` : "I didn't find any mistakes in my small offline spelling list."; }
    if (/^(help me study|study|teach me)\b/i.test(t)) { const topic=t.replace(/^(help me study|study|teach me)\s*/,"");for(const k of Object.keys(study))if(topic.includes(k))return study[k]+"\n\nTry explaining it back in your own words.";return "Offline study helper supports fractions, area, volume, percentages, algebra, photosynthesis and food chains."; }
    if (/^(explain|what is|what are|define)\b/i.test(t) && !/^(what is|what's|whats) the date\b/i.test(t) && !/\d/.test(t.replace(/^(explain|what is|what are|define)\s*/,"").replace(/\b(fractions?|percentages?)\b/g,"")) ) { const topic=t.replace(/^(explain|what is|what are|define)\s*/,"").replace(/\?$/,"");for(const k of Object.keys(study))if(topic.includes(k))return study[k];return `I don't have a verified encyclopedia entry for “${topic}” in the offline library yet. I won't guess; try a related keyword or use the online model when available.`; }
    const n=math(raw);if(n!==null)return `That's ${n}.`;
    if (/\b(what time|current time|time is it)\b/.test(t)) return `It's ${new Date().toLocaleTimeString([], {hour:"numeric",minute:"2-digit"})} on your device.`;
    if (/\b(what date|what day|what is the date|what's the date|whats the date|today's date|todays date)\b/.test(t)) return `Today is ${new Date().toLocaleDateString([], {weekday:"long",year:"numeric",month:"long",day:"numeric"})}.`;
    // Friendly offline small talk. These replies are built in, so they work without Wi-Fi or Gemini.
    if (/^(hi+|hello+|hey+|heya|yo|sup|what'?s up|wassup|good morning|morning|good afternoon|good evening|evening)(\s+dax)?$/.test(chatText)) {
      if (/good morning|^morning/.test(chatText)) return "Good morning! ☀️ What are we working on today?";
      if (/good afternoon/.test(chatText)) return "Good afternoon! How can I help you today?";
      if (/good evening|^evening/.test(chatText)) return "Good evening! What's on your mind?";
      if (/^(sup|what'?s up|wassup)/.test(chatText)) return "Not much! I'm here and ready to help. What's up with you?";
      return "Hey! 👋 I'm Dax. What's up?";
    }
    if (/^(how are you|how r u|hru|how are you doing|how'?s it going|you good)(\s+dax)?$/.test(chatText)) return "I'm here and ready to help! How are you doing?";
    if (/^(i'?m good|im good|doing good|i am good|great|not bad|i'?m fine|im fine)$/.test(chatText)) return "Nice! 😊 What would you like to do?";
    if (/^(who are you|what are you|are you dax)(\s+dax)?$/.test(chatText)) return "I'm Dax AI! I can chat casually and use my built-in offline tools, even without Wi-Fi.";
    if (/^(what can you do|how can you help|help me)(\s+dax)?$/.test(chatText)) return "I can help offline with calculations, conversions, saved notes, flashcards, study topics, spelling checks, and more. I can also have a little chat!";
    if (/^(thank you|thanks|thx|ty|cheers)(\s+dax)?$/.test(chatText)) return "You're welcome! 😊";
    if (/^(bye|goodbye|see you|see ya|goodnight|good night)(\s+dax)?$/.test(chatText)) return "See you later! Your chats stay saved on this device. 👋";
    if (/^(lol|lmao|haha+|😂+)$/.test(chatText)) return "😂 What's so funny?";
    if (/^(nice|cool|awesome|okay|ok|alright)$/.test(chatText)) return "Alright! Just let me know what you need.";
    if (/\b(help|what can you do)\b/.test(t)) return "Offline I can do maths, time/date, simple explanations, study help, common spelling checks, chat summaries and saved facts. No Render or API is needed.";
    return "I can answer using my built-in offline tools and saved knowledge. I don't have a verified answer for that request in the offline library, so I won't invent one. Try a calculation, a saved topic, a spelling check, or a note search.";
  };
})();
