// Dax AI V9 feature launcher. Keeps the existing chat interface and tools intact.
(() => {
  const prompts = {
    document: "Use Document Intelligence: inspect the document or text I attach, extract key facts, explain difficult sections, and create a concise structured summary. If no document is attached, ask me to attach one.",
    graph: "Create a text-based knowledge graph for this topic: identify the main concept, related concepts, and explain the connections. Topic: ",
    experts: "Use Multiple Expert Mode: analyse my question from several distinct expert perspectives, compare their reasoning, then give a balanced conclusion. Question: ",
    project: "Act as my Project Manager. Help break this project into tasks, milestones, dependencies and a realistic progress checklist. Project: ",
    mindmap: "Create a clear hierarchical mind map using text branches and sub-branches. Topic: ",
    vault: "Help me organise information for my Personal Knowledge Vault. Give me a title, tags, a short summary and searchable keywords for this information: ",
    quiz: "Create an adaptive offline-style quiz from the saved study material I provide. Ask one question at a time, adjust difficulty based on my answers, and explain mistakes. Material/topic: ",
    notes: "Act as my Smart Notes Assistant. Turn the text I provide into organised notes with headings, key points, definitions and a short recap: ",
    language: "Create a language learning pack with vocabulary, meanings, example sentences and a short practice activity. Language and topic: ",
    planner: "Create a practical study plan with subjects, short sessions, breaks and a progress checklist. My subjects and deadlines: ",
    memory: "Help organise useful conversation context into clear memory notes. Separate stable preferences, active projects and temporary details. Do not claim to save memory unless the app confirms it.",
    search: "Help me search my available saved files, notes and documents. Search terms: ",
    assistant: "Act as my personal assistant. Help organise my tasks, reminders, notes and plans. What I need: "
  };
  document.addEventListener('click', e => {
    const b=e.target.closest('[data-v9-prompt]');
    if(!b) return;
    const key=b.dataset.v9Prompt;
    const onlineTools={document:'documentintel',graph:'knowledgegraph',experts:'expertsmode',project:'projectmanager',mindmap:'mindmapgen'};
    const dlg=document.getElementById('daxFeaturesDialog');
    if(onlineTools[key] && window.daxAdvanced?.openOnlineTool){
      if(dlg?.open) dlg.close();
      window.daxAdvanced.openOnlineTool(onlineTools[key]);
      return;
    }
    const prompt=prompts[key];
    const input=document.getElementById('message');
    if(!prompt || !input) return;
    input.value=prompt;
    input.focus();
    input.setSelectionRange(input.value.length,input.value.length);
    if(dlg?.open) dlg.close();
  });
})();
