// Dax AI Face Tracker: on-device face location tracking, never identity recognition.
(() => {
  const $ = id => document.getElementById(id);
  const dialog = $("faceTrackerDialog");
  if (!dialog) return;
  const input=$("faceTrackerInput"), video=$("faceVideo"), canvas=$("faceCanvas");
  const ctx=canvas.getContext("2d"), start=$("faceTrackStart"), stop=$("faceTrackStop"), status=$("faceTrackerStatus");
  const summaryBtn=$("videoSummaryToChat"), askBtn=$("videoAskToChat"), describeBtn=$("videoFaceDescribeToChat"), question=$("videoQuestion");
  let selectedFile=null;
  let detector=null, raf=0, lastUrl="", running=false, lastTime=-1, tracks=[], nextId=1;
  document.addEventListener("click", e => {
    if(e.target.closest("#faceTrackerBtn") && !dialog.open) dialog.showModal();
    if(e.target.closest('[data-close-dialog="faceTrackerDialog"]')) dialog.close();
  });
  input.addEventListener("change", () => {
    const f=input.files?.[0]; if(!f) return;
    if(!f.type.startsWith("video/")) { status.textContent="Choose a video file."; return; }
    if(lastUrl) URL.revokeObjectURL(lastUrl);
    selectedFile=f;
    lastUrl=URL.createObjectURL(f); video.src=lastUrl; video.load();
    start.disabled=false; summaryBtn.disabled=false; askBtn.disabled=false; if(describeBtn) describeBtn.disabled=false; status.textContent="Video ready. Start tracking, summarize it, ask a question, or describe visible faces.";
  });
  video.addEventListener("loadedmetadata", () => {
    canvas.width=video.videoWidth||640; canvas.height=video.videoHeight||360;
  });
  async function loadDetector(){
    if(detector) return detector;
    status.textContent="Loading the face-detection model (first use needs internet)…";
    const vision=await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm");
    const fileset=await vision.FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm");
    detector=await vision.FaceDetector.createFromOptions(fileset,{
      baseOptions:{modelAssetPath:"https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite"},
      runningMode:"VIDEO",minDetectionConfidence:0.55
    });
    return detector;
  }
  function draw(result){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const found=(result.detections||[]).map(d=>{
      const b=d.boundingBox;
      return {x:b.originX,y:b.originY,w:b.width,h:b.height,cx:b.originX+b.width/2,cy:b.originY+b.height/2};
    });
    // Match detections to recent boxes by nearest centre; IDs are temporary within this clip.
    const used=new Set();
    for(const f of found){
      let best=-1,dist=Infinity;
      tracks.forEach((t,i)=>{if(used.has(i))return;const d=Math.hypot(t.cx-f.cx,t.cy-f.cy);if(d<dist){dist=d;best=i;}});
      if(best>=0 && dist<Math.max(canvas.width,canvas.height)*0.16){f.id=tracks[best].id;used.add(best);}
      else f.id=nextId++;
      ctx.strokeStyle="#41e6a5";ctx.lineWidth=Math.max(2,canvas.width/400);ctx.strokeRect(f.x,f.y,f.w,f.h);
      ctx.fillStyle="#41e6a5";ctx.font=`${Math.max(14,canvas.width/45)}px sans-serif`;
      ctx.fillText(`Face ${f.id}`,f.x,Math.max(18,f.y-6));
    }
    tracks=found; status.textContent=`Tracking ${found.length} face${found.length===1?"":"s"} in this frame. Face labels are temporary and do not identify anyone.`;
  }
  async function tick(){
    if(!running)return;
    if(video.readyState>=2 && video.currentTime!==lastTime){
      lastTime=video.currentTime;
      try{draw(detector.detectForVideo(video,performance.now()));}
      catch(e){status.textContent="Tracking paused: "+e.message;halt();return;}
    }
    raf=requestAnimationFrame(tick);
  }
  function halt(){running=false;cancelAnimationFrame(raf);start.disabled=false;stop.disabled=true;}
  start.addEventListener("click",async()=>{
    try{
      await loadDetector();
      if(video.paused) await video.play();
      running=true;start.disabled=true;stop.disabled=false;tracks=[];nextId=1;lastTime=-1;tick();
    }catch(e){status.textContent="Couldn't start tracking: "+(e.message||"model unavailable");}
  });
  stop.addEventListener("click",halt);
  function sendVideo(prompt){
    if(!selectedFile){status.textContent="Choose a video first.";return;}
    document.dispatchEvent(new CustomEvent("dax:send-video-to-chat",{detail:{file:selectedFile,prompt}}));
    dialog.close();
  }
  summaryBtn.addEventListener("click",()=>sendVideo("Summarize this video in order. Explain the main events, important details, and approximate timestamps. Separate what is clearly visible from anything uncertain."));
  if(describeBtn) describeBtn.addEventListener("click",()=>sendVideo("Describe the visible faces in this video using only non-sensitive, directly observable details, such as approximate screen position, whether glasses or other visible accessories are present, visible hairstyle, and clothing if shown. Explain what each person appears to be doing and how their position changes through the clip. Do not identify anyone, match them to a real person, infer age, gender, ethnicity, health, personality, or other sensitive traits, or make claims that are not clearly visible."));
  askBtn.addEventListener("click",()=>{
    const q=question.value.trim()||`Describe what is happening around ${video.currentTime.toFixed(1)} seconds in this video.`;
    sendVideo(q+" Use the video as evidence. If I mention a time range, focus on that section and include timestamps where possible. Do not guess details that are not visible.");
  });
  video.addEventListener("pause",()=>{if(running && video.ended)halt();});
  dialog.addEventListener("close",()=>{halt();video.pause();});
})();
