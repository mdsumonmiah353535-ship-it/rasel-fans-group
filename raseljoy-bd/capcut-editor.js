/* Raseljoy BD CapCut-style free editor — 100% in-browser on the member's phone.
   Trim, join, slow/fast speed, color filters, text overlay, music,
   photo-to-video, then download. No upload, no Firebase, no cost.
   Honest limits (also written in the app): this is not the full CapCut —
   no AI effects/transitions library. Export records in real time, so the
   page must stay open while it renders; file format (MP4/WebM) depends on
   the phone browser. Nothing previous is removed. */
(function(){
"use strict";
function esc(s){return String(s||"").replace(/[&<>\"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var clips=[]; /* {kind:'video'|'photo',name,url,el,img,dur,start,end,speed,photoSec} */
var music=null; /* {name,url,el} */
var audioCtx=null, recordDest=null, gainNodes={};
var playToken=0, recording=false;

var CSS=
".cc-card{background:linear-gradient(160deg,#1c0510,#2b0714);border:2px solid rgba(245,197,66,.55);border-radius:18px;padding:16px;margin:14px 0;color:#fff;box-shadow:0 8px 30px rgba(0,0,0,.45)}"+
".cc-card h3{margin:4px 0 8px;color:#ffd75e;font-size:21px}"+
".cc-card h4{margin:16px 0 6px;color:#ffd75e;font-size:17px}"+
".cc-card p{margin:6px 0;line-height:1.55}"+
".cc-note{background:rgba(245,197,66,.12);border:1px solid rgba(245,197,66,.4);border-radius:12px;padding:10px}"+
".cc-card label{display:block;margin:10px 0 4px;font-weight:600}"+
".cc-in,.cc-sel,.cc-ta{width:100%;box-sizing:border-box;padding:11px;border-radius:12px;border:1px solid rgba(245,197,66,.5);background:#12030a;color:#fff;font-size:16px}"+
".cc-row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}"+
".cc-btn{flex:1;min-width:140px;padding:13px 10px;border:none;border-radius:14px;background:linear-gradient(90deg,#c8102e,#e8a317);color:#fff;font-weight:800;font-size:16px;cursor:pointer;text-align:center;text-decoration:none}"+
".cc-btn.ghost{background:transparent;border:2px solid #f5c542;color:#ffd75e}"+
".cc-btn:disabled{opacity:.5}"+
".cc-canvas{width:100%;max-width:360px;aspect-ratio:9/16;display:block;margin:10px auto;background:#000;border-radius:14px;border:2px solid rgba(245,197,66,.5)}"+
".cc-clip{background:rgba(255,255,255,.06);border:1px solid rgba(245,197,66,.35);border-radius:14px;padding:10px;margin:8px 0}"+
".cc-clip b{color:#ffd75e;word-break:break-all}"+
".cc-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}"+
".cc-grid label{font-size:13px;margin:6px 0 2px}"+
".cc-mini{padding:8px;border-radius:10px;border:1px solid #f5c542;background:transparent;color:#ffd75e;font-weight:700;cursor:pointer;flex:1}"+
".cc-prog{height:12px;background:rgba(255,255,255,.15);border-radius:8px;overflow:hidden;margin:10px 0;display:none}"+
".cc-prog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#c8102e,#f5c542)}"+
".cc-status{min-height:22px;color:#ffe9a8;font-weight:600}"+
".cc-card input[type=range]{width:100%}";

function build(){
 if(document.getElementById("capcutEditor"))return;
 var host=document.getElementById("newPage"); if(!host)return;
 var st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st);
 var sec=document.createElement("section");
 sec.className="cc-card cc-editor"; sec.id="capcutEditor";
 sec.innerHTML=
 '<div id="ccIntro"><h3>🎬 CapCut-এর মতো ফ্রি এডিটর</h3>'+
 '<p>ভিডিও <b>কাটুন, জোড়া দিন, স্লো/স্পিড করুন, রঙ বদলান, লেখা ও গান বসান, ছবি থেকে ভিডিও বানান</b> — তারপর ডাউনলোড করুন। সব ফ্রি, ফোনেই হবে, কোথাও আপলোড হবে না।</p>'+
 '<p class="cc-note">সত্যি কথা: এটা পুরো CapCut অ্যাপ নয় — AI ইফেক্ট/ট্রানজিশনের বড় লাইব্রেরি এখানে নেই। ডাউনলোডের সময় ভিডিওটা আসল সময় ধরে তৈরি হয়, তাই ওই সময় এই পেজটা খোলা রাখুন। ফাইল MP4 হবে নাকি WebM, তা ফোনের ব্রাউজারের উপর নির্ভর করে।</p></div>'+

 '<div id="ccPanelTrim"><h4>✂️ ভিডিও কাটা ও জোড়া দেওয়া</h4>'+
 '<label>🎥 ভিডিও যোগ করুন (একসাথে অনেকগুলো নেওয়া যাবে, পরপর জোড়া লাগবে)</label>'+
 '<input type="file" accept="video/*" multiple class="cc-in" id="ccVideos">'+
 '<label>🖼️ ছবি যোগ করুন (ছবি থেকে ভিডিও হবে, হালকা জুম ইফেক্টসহ)</label>'+
 '<input type="file" accept="image/*" multiple class="cc-in" id="ccPhotos">'+
 '<div id="ccClipList"><p>এখনো কোনো ভিডিও/ছবি যোগ হয়নি।</p></div></div>'+

 '<div id="ccPanelColor"><h4>🎨 রঙ বদলানো</h4>'+
 '<label>রঙের স্টাইল</label><select class="cc-sel" id="ccFilter">'+
 '<option value="none">স্বাভাবিক</option><option value="vivid">ঝকঝকে রঙিন</option>'+
 '<option value="warm">সোনালি গরম</option><option value="cool">নীল ঠান্ডা</option>'+
 '<option value="bw">সাদা-কালো</option><option value="sepia">পুরনো দিনের</option></select>'+
 '<label>☀️ উজ্জ্বলতা</label><input type="range" id="ccBright" min="60" max="140" value="100">'+
 '<label>🌈 রঙের গাঢ়ত্ব</label><input type="range" id="ccSat" min="0" max="200" value="100"></div>'+

 '<div id="ccPanelText"><h4>✍️ লেখা বসানো</h4>'+
 '<label>ভিডিওর উপর লেখা</label><input type="text" class="cc-in" id="ccText" placeholder="যেমন: সবার ভালোবাসা ও সাপোর্ট চাই 🥰">'+
 '<div class="cc-grid"><div><label>জায়গা</label><select class="cc-sel" id="ccTextPos"><option value="bottom">নিচে</option><option value="top">উপরে</option><option value="middle">মাঝখানে</option></select></div>'+
 '<div><label>রঙ</label><select class="cc-sel" id="ccTextColor"><option value="#ffd75e">সোনালি</option><option value="#ffffff">সাদা</option><option value="#ff4d6d">গোলাপি</option><option value="#4dd0ff">আকাশি</option></select></div>'+
 '<div><label>সাইজ</label><select class="cc-sel" id="ccTextSize"><option value="30">ছোট</option><option value="40" selected>মাঝারি</option><option value="54">বড়</option></select></div></div>'+

 '<div id="ccPanelMusic"><h4>🎵 গান বসানো</h4>'+
 '<label>গান/অডিও ফাইল (ফোনের গ্যালারি থেকে)</label>'+
 '<input type="file" accept="audio/*" class="cc-in" id="ccMusic">'+
 '<label>🔊 গানের শব্দ</label><input type="range" id="ccMusicVol" min="0" max="100" value="80">'+
 '<label style="font-weight:400"><input type="checkbox" id="ccMuteOrig"> ভিডিওর নিজের সাউন্ড বন্ধ রাখুন (শুধু গান বাজবে)</label></div>'+

 '<div id="ccStage"><canvas class="cc-canvas" id="ccCanvas" width="540" height="960"></canvas>'+
 '<div class="cc-prog" id="ccProg"><i></i></div>'+
 '<p class="cc-status" id="ccStatus"></p>'+
 '<div class="cc-row"><button class="cc-btn ghost" id="ccPreview" type="button">▶ প্রিভিউ দেখুন</button>'+
 '<button class="cc-btn ghost" id="ccStop" type="button">⏹ থামান</button></div>'+
 '<div class="cc-row"><button class="cc-btn" id="ccExport" type="button">⬇️ এডিট করে ডাউনলোড করুন</button></div>'+
 '<div class="cc-row" id="ccDlRow" style="display:none"><a class="cc-btn" id="ccDl" download="raseljoy-edit.mp4">⬇️ তৈরি ভিডিও ডাউনলোড করুন</a></div></div>';
 var free=document.getElementById("freeEditor");
 if(free&&free.parentNode===host)host.insertBefore(sec,free);else host.appendChild(sec);
 wire(sec);
 drawPlaceholder();
}

function $(id){return document.getElementById(id)}
function status(t){var s=$("ccStatus");if(s)s.textContent=t||""}

function loadVideo(file){
 return new Promise(function(res,rej){
  var v=document.createElement("video");
  v.src=URL.createObjectURL(file); v.playsInline=true; v.preload="auto"; v.crossOrigin="anonymous";
  v.onloadedmetadata=function(){res(v)};
  v.onerror=function(){rej(new Error("video load"))};
 });
}
function loadImage(file){
 return new Promise(function(res,rej){
  var img=new Image(); img.src=URL.createObjectURL(file);
  img.onload=function(){res(img)}; img.onerror=rej;
 });
}

function renderClips(){
 var box=$("ccClipList"); if(!box)return;
 if(!clips.length){box.innerHTML="<p>এখনো কোনো ভিডিও/ছবি যোগ হয়নি।</p>";return}
 box.innerHTML=clips.map(function(c,i){
  var head="<b>"+(i+1)+". "+(c.kind==="photo"?"🖼️":"🎥")+" "+esc(c.name)+"</b>";
  var fields="";
  if(c.kind==="video"){
   fields='<div class="cc-grid">'+
   '<div><label>শুরু (সেকেন্ড)</label><input type="number" class="cc-in" min="0" step="0.5" value="'+c.start+'" data-f="start" data-i="'+i+'"></div>'+
   '<div><label>শেষ (সেকেন্ড, মোট '+c.dur.toFixed(1)+')</label><input type="number" class="cc-in" min="0" step="0.5" value="'+c.end.toFixed(1)+'" data-f="end" data-i="'+i+'"></div>'+
   '<div><label>স্পিড</label><select class="cc-sel" data-f="speed" data-i="'+i+'">'+
   [0.5,0.75,1,1.5,2].map(function(s){return '<option value="'+s+'"'+(c.speed===s?" selected":"")+">"+(s<1?"🐢 স্লো "+s+"x":s>1?"⚡ স্পিড "+s+"x":"স্বাভাবিক 1x")+"</option>"}).join("")+
   "</select></div></div>";
  }else{
   fields='<div class="cc-grid"><div><label>কত সেকেন্ড দেখাবে</label><input type="number" class="cc-in" min="1" max="30" step="1" value="'+c.photoSec+'" data-f="photoSec" data-i="'+i+'"></div></div>';
  }
  return '<div class="cc-clip">'+head+fields+
   '<div class="cc-row"><button class="cc-mini" data-act="up" data-i="'+i+'" type="button">⬆️ আগে</button>'+
   '<button class="cc-mini" data-act="down" data-i="'+i+'" type="button">⬇️ পরে</button>'+
   '<button class="cc-mini" data-act="del" data-i="'+i+'" type="button">🗑️ বাদ দিন</button></div></div>';
 }).join("");
 box.querySelectorAll("[data-f]").forEach(function(inp){
  inp.addEventListener("change",function(){
   var c=clips[+inp.getAttribute("data-i")]; if(!c)return;
   var f=inp.getAttribute("data-f"); var val=parseFloat(inp.value);
   if(isNaN(val))return;
   if(f==="start")c.start=Math.max(0,Math.min(val,c.dur-0.2));
   if(f==="end")c.end=Math.max(c.start+0.2,Math.min(val,c.dur));
   if(f==="speed")c.speed=val;
   if(f==="photoSec")c.photoSec=Math.max(1,Math.min(30,val));
   renderClips();
  });
 });
 box.querySelectorAll("[data-act]").forEach(function(b){
  b.addEventListener("click",function(){
   var i=+b.getAttribute("data-i"),act=b.getAttribute("data-act");
   if(act==="del")clips.splice(i,1);
   if(act==="up"&&i>0){var t=clips[i-1];clips[i-1]=clips[i];clips[i]=t}
   if(act==="down"&&i<clips.length-1){var t2=clips[i+1];clips[i+1]=clips[i];clips[i]=t2}
   renderClips();
  });
 });
}

function totalSeconds(){
 return clips.reduce(function(s,c){
  return s+(c.kind==="photo"?c.photoSec:(c.end-c.start)/c.speed);
 },0);
}

function filterStr(){
 var base={none:"",vivid:"saturate(1.5) contrast(1.12)",warm:"sepia(.35) saturate(1.3) hue-rotate(-8deg)",
  cool:"saturate(1.15) hue-rotate(18deg) brightness(1.03)",bw:"grayscale(1) contrast(1.1)",sepia:"sepia(.75) contrast(1.05)"}[$("ccFilter").value]||"";
 var b=+$("ccBright").value/100, s=+$("ccSat").value/100;
 return (base+" brightness("+b+") saturate("+s+")").trim();
}

function drawCover(ctx,src,sw,sh,zoom){
 var W=540,H=960,scale=Math.max(W/sw,H/sh)*(zoom||1);
 var w=sw*scale,h=sh*scale;
 ctx.drawImage(src,(W-w)/2,(H-h)/2,w,h);
}
function drawText(ctx){
 var t=$("ccText").value.trim(); if(!t)return;
 var size=+$("ccTextSize").value;
 ctx.save();
 ctx.font="800 "+size+"px 'Noto Sans Bengali',sans-serif";
 ctx.textAlign="center"; ctx.textBaseline="middle";
 var words=t.split(/\s+/),lines=[],line="";
 words.forEach(function(w){
  var test=line?line+" "+w:w;
  if(ctx.measureText(test).width>480&&line){lines.push(line);line=w}else line=test;
 });
 if(line)lines.push(line);
 var pos=$("ccTextPos").value;
 var startY=pos==="top"?70:pos==="middle"?480:960-60-(lines.length-1)*(size+10);
 lines.forEach(function(l,i){
  var y=startY+i*(size+10);
  ctx.lineWidth=8;ctx.strokeStyle="rgba(0,0,0,.75)";ctx.strokeText(l,270,y);
  ctx.fillStyle=$("ccTextColor").value;ctx.fillText(l,270,y);
 });
 ctx.restore();
}
function drawPlaceholder(){
 var cv=$("ccCanvas"); if(!cv)return;
 var ctx=cv.getContext("2d");
 var g=ctx.createLinearGradient(0,0,0,960);
 g.addColorStop(0,"#2b0714");g.addColorStop(1,"#12030a");
 ctx.fillStyle=g;ctx.fillRect(0,0,540,960);
 ctx.fillStyle="#ffd75e";ctx.font="800 40px 'Noto Sans Bengali',sans-serif";ctx.textAlign="center";
 ctx.fillText("🎬 CapCut-এর মতো এডিটর",270,440);
 ctx.fillStyle="#fff";ctx.font="600 26px 'Noto Sans Bengali',sans-serif";
 ctx.fillText("ভিডিও/ছবি যোগ করে প্রিভিউ দেখুন",270,500);
}

function ensureAudio(){
 if(!audioCtx){
  var AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return false;
  audioCtx=new AC();
  recordDest=audioCtx.createMediaStreamDestination();
 }
 if(audioCtx.state==="suspended")audioCtx.resume();
 return true;
}
function connectAudio(el,key,vol){
 if(!ensureAudio())return;
 if(!gainNodes[key]){
  try{
   var src=audioCtx.createMediaElementSource(el);
   var g=audioCtx.createGain();
   src.connect(g); g.connect(audioCtx.destination); g.connect(recordDest);
   gainNodes[key]=g;
  }catch(e){/* already connected elsewhere; element volume still works */}
 }
 if(gainNodes[key])gainNodes[key].gain.value=vol;
}

function stopAll(){
 playToken++;
 clips.forEach(function(c){if(c.el){try{c.el.pause()}catch(e){}}});
 if(music&&music.el){try{music.el.pause()}catch(e){}}
}

function playSequence(onProgress){
 var token=++playToken;
 var cv=$("ccCanvas"),ctx=cv.getContext("2d");
 var total=totalSeconds(),done=0;
 ensureAudio();
 var muteOrig=$("ccMuteOrig").checked;
 if(music&&music.el){
  connectAudio(music.el,"music",+$("ccMusicVol").value/100);
  try{music.el.currentTime=0}catch(e){}
  music.el.play().catch(function(){});
 }
 function next(i){
  return new Promise(function(resolve){
   if(token!==playToken||i>=clips.length)return resolve();
   var c=clips[i];
   if(c.kind==="photo"){
    var t0=performance.now();
    (function frame(){
     if(token!==playToken)return resolve();
     var el=(performance.now()-t0)/1000;
     if(el>=c.photoSec){done+=c.photoSec;if(onProgress)onProgress(done/total);return next(i+1).then(resolve)}
     ctx.filter=filterStr();
     drawCover(ctx,c.img,c.img.naturalWidth,c.img.naturalHeight,1+0.12*(el/c.photoSec));
     ctx.filter="none"; drawText(ctx);
     if(onProgress)onProgress((done+el)/total);
     requestAnimationFrame(frame);
    })();
   }else{
    var v=c.el;
    connectAudio(v,"clip"+clips.indexOf(c)+"_"+c.name,muteOrig?0:1);
    v.playbackRate=c.speed;
    var started=false;
    function begin(){
     if(started)return; started=true;
     v.play().catch(function(){});
     (function frame(){
      if(token!==playToken){try{v.pause()}catch(e){}return resolve()}
      ctx.filter=filterStr();
      if(v.videoWidth)drawCover(ctx,v,v.videoWidth,v.videoHeight,1);
      ctx.filter="none"; drawText(ctx);
      var played=Math.max(0,(v.currentTime-c.start)/c.speed);
      if(onProgress)onProgress(Math.min(1,(done+played)/total));
      if(v.currentTime>=c.end||v.ended){
       try{v.pause()}catch(e){}
       done+=(c.end-c.start)/c.speed;
       return next(i+1).then(resolve);
      }
      requestAnimationFrame(frame);
     })();
    }
    if(Math.abs(v.currentTime-c.start)>0.05){
     var onSeek=function(){v.removeEventListener("seeked",onSeek);begin()};
     v.addEventListener("seeked",onSeek);
     try{v.currentTime=c.start}catch(e){begin()}
     setTimeout(begin,1200);
    }else begin();
   }
  });
 }
 return next(0).then(function(){
  if(music&&music.el){try{music.el.pause()}catch(e){}}
 });
}

function wire(sec){
 $("ccVideos").addEventListener("change",function(e){
  var files=[].slice.call(e.target.files||[]);
  status("ভিডিও যোগ হচ্ছে…");
  files.reduce(function(p,f){
   return p.then(function(){return loadVideo(f).then(function(v){
    clips.push({kind:"video",name:f.name,el:v,dur:v.duration||0,start:0,end:v.duration||0,speed:1});
   }).catch(function(){status("একটা ভিডিও পড়া যায়নি: "+f.name)})});
  },Promise.resolve()).then(function(){renderClips();status(clips.length+"টা আইটেম তৈরি। মোট প্রায় "+totalSeconds().toFixed(1)+" সেকেন্ড হবে।")});
  e.target.value="";
 });
 $("ccPhotos").addEventListener("change",function(e){
  var files=[].slice.call(e.target.files||[]);
  files.reduce(function(p,f){
   return p.then(function(){return loadImage(f).then(function(img){
    clips.push({kind:"photo",name:f.name,img:img,photoSec:3});
   }).catch(function(){})});
  },Promise.resolve()).then(function(){renderClips();status(clips.length+"টা আইটেম তৈরি। মোট প্রায় "+totalSeconds().toFixed(1)+" সেকেন্ড হবে।")});
  e.target.value="";
 });
 $("ccMusic").addEventListener("change",function(e){
  var f=(e.target.files||[])[0]; if(!f)return;
  var a=document.createElement("audio");
  a.src=URL.createObjectURL(f); a.loop=true; a.preload="auto";
  music={name:f.name,el:a};
  status("🎵 গান যোগ হয়েছে: "+f.name);
 });
 $("ccStop").addEventListener("click",function(){stopAll();status("থামানো হয়েছে।")});
 $("ccPreview").addEventListener("click",function(){
  if(!clips.length){status("আগে ভিডিও বা ছবি যোগ করুন ভাই।");return}
  status("▶ প্রিভিউ চলছে… মোট "+totalSeconds().toFixed(1)+" সেকেন্ড");
  playSequence(null).then(function(){status("প্রিভিউ শেষ। ভালো লাগলে ডাউনলোড করুন ⬇️")});
 });
 $("ccExport").addEventListener("click",function(){
  if(recording)return;
  if(!clips.length){status("আগে ভিডিও বা ছবি যোগ করুন ভাই।");return}
  if(!window.MediaRecorder){status("এই ফোনের ব্রাউজারে ভিডিও তৈরি করা যাচ্ছে না। Chrome দিয়ে খুলে চেষ্টা করুন।");return}
  recording=true;
  var btn=$("ccExport"); btn.disabled=true;
  $("ccDlRow").style.display="none";
  var prog=$("ccProg"); prog.style.display="block";
  var bar=prog.querySelector("i"); bar.style.width="0%";
  ensureAudio();
  var cv=$("ccCanvas");
  var stream=cv.captureStream(30);
  if(recordDest)recordDest.stream.getAudioTracks().forEach(function(t){stream.addTrack(t)});
  var mime=["video/mp4;codecs=avc1,mp4a.40.2","video/mp4","video/webm;codecs=vp9,opus","video/webm"]
   .filter(function(m){try{return MediaRecorder.isTypeSupported(m)}catch(e){return false}})[0]||"";
  var rec;
  try{rec=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:6000000}:undefined)}
  catch(e){rec=new MediaRecorder(stream)}
  var chunks=[];
  rec.ondataavailable=function(ev){if(ev.data&&ev.data.size)chunks.push(ev.data)};
  var wake=null;
  if(navigator.wakeLock)navigator.wakeLock.request("screen").then(function(w){wake=w}).catch(function(){});
  rec.onstop=function(){
   recording=false; btn.disabled=false; prog.style.display="none";
   if(wake){try{wake.release()}catch(e){}}
   var type=rec.mimeType||mime||"video/webm";
   var blob=new Blob(chunks,{type:type});
   var ext=type.indexOf("mp4")>=0?"mp4":"webm";
   var a=$("ccDl");
   a.href=URL.createObjectURL(blob);
   a.download="raseljoy-edit."+ext;
   $("ccDlRow").style.display="flex";
   status("✅ তৈরি হয়ে গেছে ("+ext.toUpperCase()+", "+(blob.size/1048576).toFixed(1)+" MB)। নিচের বাটনে চাপ দিয়ে ডাউনলোড করুন।");
   try{a.click()}catch(e){}
  };
  status("⏳ ভিডিও তৈরি হচ্ছে… এই পেজটা খোলা রাখুন, প্রায় "+totalSeconds().toFixed(1)+" সেকেন্ড লাগবে।");
  rec.start(250);
  playSequence(function(p){bar.style.width=Math.round(p*100)+"%"})
   .then(function(){setTimeout(function(){try{rec.stop()}catch(e){}},350)});
 });
}

if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build);else build();
})();
