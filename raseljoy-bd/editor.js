/* Raseljoy BD free photo & video editor — 100% in-browser, no upload, no Firebase.
   Honest limit: no AI image generation inside the app. Banner/DP "prompts" are
   written by the member and rendered as golden design text over their own
   photo/video. Nothing previous is removed. */
(function(){
"use strict";
function $(s){return document.querySelector(s)}
function esc(s){return String(s||"").replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var DEF_TOP="সবার ভালোবাসা ও সাপোর্ট চাই";
var DEF_BOT="সবার ভালোবাসা ও সাপোর্ট চাই";
var DEF_TICK="এরকম সুন্দর সুন্দর ভিডিও দেখতে আইডিটা ফলো দিয়ে রাখুন এবং প্রোফাইলে WhatsApp লিংক আছে, চ্যানেলে যুক্ত হয়ে যান";
function build(){
 if(document.getElementById("freeEditor"))return;
 var host=document.getElementById("newPage"); if(!host)return;
 var sec=document.createElement("section");
 sec.className="fe-card fe-editor"; sec.id="freeEditor";
 sec.innerHTML=
 '<h3>🎬 ফটো ও ভিডিও এডিট করুন ফ্রীতে</h3>'+
 '<p>নিজের ভিডিও + মেয়ের ভিডিও দিয়ে ডুয়েট টেমপ্লেট বানান, আর ছবি দিয়ে DP বানান — সব ফ্রি, ফোনেই হবে, ডাউনলোডও ফোনেই।</p>'+
 '<p class="fe-note">সত্যি কথা: অ্যাপের ভিতরে AI দিয়ে নতুন ছবি বানানো যায় না। আপনি যে <b>প্রম্পট</b> লিখবেন, সেটা সোনালি ব্যানার/DP ডিজাইনের লেখা হিসেবে বসবে, আর ছবি/ভিডিও আপনার দেওয়াটাই থাকবে — চেহারা একদম অরিজিনাল।</p>'+
 '<h3 style="margin-top:18px">🎥 ডুয়েট ভিডিও টেমপ্লেট</h3>'+
 '<label>⬆️ উপরের ব্যানারের প্রম্পট</label><textarea class="fe-ta" id="feTop">'+esc(DEF_TOP)+'</textarea>'+
 '<label>⬇️ নিচের ব্যানারের প্রম্পট</label><textarea class="fe-ta" id="feBot">'+esc(DEF_BOT)+'</textarea>'+
 '<div class="fe-banner-box"><h4>🖼️ ব্যানার বসান — দুইটা অপশন</h4>'+
 '<p class="fe-note">1️⃣ <b>এখানে আপনার ব্যানার দিন</b> — তৈরি ব্যানার ছবি থাকলে উপরে/নিচে বসান।<br>2️⃣ <b>AI বাটনে চাপ দিন</b> — বাটনে চাপ দিলেই ব্যানারের প্রম্পট অটোমেটিক কপি হয়ে যাবে আর AI খুলবে। আপনাকে প্রম্পট নিজে লিখতে হবে না — শুধু ওখানে <b>পেস্ট</b> করে দুই ভিডিওর স্ক্রিনশট দুইটা দিয়ে সাবমিট করুন। AI দুইটা ব্যানার আলাদা আলাদা বানিয়ে দেবে, ডাউনলোড করে এখানে বসান। সত্যি কথা: AI অটোমেটিক আপনার ভিডিও থেকে স্ক্রিনশট নিতে পারে না — স্ক্রিনশট আপনাকেই দিতে হবে (নিচের বাটনে ভিডিও থেকে স্ক্রিনশট ডাউনলোড করা যাবে)।</p>'+
 '<label>⬆️ এখানে আপনার ব্যানার দিন (উপরের)</label><input type="file" accept="image/*" class="fe-in" id="feTopImg">'+
 '<label>⬇️ এখানে আপনার ব্যানার দিন (নিচের)</label><input type="file" accept="image/*" class="fe-in" id="feBotImg">'+
 '<div class="fe-row"><button class="fe-btn ghost" id="fePromptCopy" type="button">📋 ব্যানার প্রম্পট কপি করুন</button></div>'+
 '<div class="fe-row"><a class="fe-btn fe-ai" target="_blank" rel="noopener" href="https://muse.ai/join">🤖 Muse-এ ব্যানার বানান</a>'+
 '<a class="fe-btn fe-ai" target="_blank" rel="noopener" href="https://chatgpt.com/">🤖 ChatGPT-তে ব্যানার বানান</a>'+
 '<a class="fe-btn fe-ai" target="_blank" rel="noopener" href="https://gemini.google.com/">🤖 Gemini-তে ব্যানার বানান</a></div>'+
 '<div class="fe-row"><button class="fe-btn ghost" id="feShotOwn" type="button">📸 আমার ভিডিওর স্ক্রিনশট</button>'+
 '<button class="fe-btn ghost" id="feShotGirl" type="button">📸 মেয়ের ভিডিওর স্ক্রিনশট</button></div></div>'+
 '<label>📜 চলমান লেখা (নোটিশ) — নিজের মতো বদলে লিখুন</label><textarea class="fe-ta" id="feTick">'+esc(DEF_TICK)+'</textarea>'+
 '<label>👤 আপনার ভিডিও</label><input type="file" accept="video/*" class="fe-in" id="feOwn">'+
 '<div class="fe-row"><button class="fe-btn" id="feSavedBtn" type="button">🎬 সেভ ভিডিও চয়েজ করুন</button></div>'+
 '<div id="feSavedGrid" style="display:none"></div>'+
 '<label>💃 মেয়ের ভিডিও</label><input type="file" accept="video/*" class="fe-in" id="feGirl">'+
 '<label>⏱️ ভিডিওর দৈর্ঘ্য</label><select class="fe-sel" id="feDur"><option value="7">৭ সেকেন্ড</option><option value="10">১০ সেকেন্ড</option><option value="15" selected>১৫ সেকেন্ড</option><option value="30">৩০ সেকেন্ড</option></select>'+
 '<canvas class="fe-canvas" id="feCanvas" width="540" height="960"></canvas>'+
 '<div class="fe-prog" id="feProg"><i></i></div>'+
 '<div class="fe-row"><button class="fe-btn ghost" id="fePreview" type="button">▶ প্রিভিউ দেখুন</button>'+
 '<button class="fe-btn" id="feMake" type="button">🎬 ভিডিও বানিয়ে ডাউনলোড</button></div>'+
 '<p class="fe-msg" id="feMsg"></p>'+
 '<h3 style="margin-top:22px">🖼️ DP বানানোর টেমপ্লেট</h3>'+
 '<label>✍️ DP-র প্রম্পট / লেখা</label><textarea class="fe-ta" id="feDpPrompt" placeholder="যেমন: Rasel Fan\'s Group · Sumon The Legend 👑"></textarea>'+
 '<label>👤 আপনার নাম</label><input class="fe-in" id="feDpName" placeholder="যেমন: Sumon The Legend">'+
 '<label>🎨 DP স্টাইল</label><select class="fe-sel" id="feDpStyle"><option value="round">⭕ গোল সোনালি রিং</option><option value="royal">👑 রয়্যাল স্কয়ার</option><option value="glow">✨ গ্লো ফ্রেম</option></select>'+
 '<label>📷 আপনার ছবি</label><input type="file" accept="image/*" class="fe-in" id="feDpFile">'+
 '<canvas class="fe-canvas fe-dp" id="feDpCanvas" width="720" height="720"></canvas>'+
 '<div class="fe-row"><button class="fe-btn" id="feDpDl" type="button">⬇️ DP ডাউনলোড</button></div>'+
 '<p class="fe-msg" id="feDpMsg"></p>';
 var modern=document.getElementById("modernPack");
 if(modern&&modern.parentNode===host)host.insertBefore(sec,modern);else host.appendChild(sec);
 init();
}
function wrap(ctx,text,x,y,maxW,lh,maxLines){
 var words=String(text||"").split(/\s+/),line="",lines=[];
 words.forEach(function(w){var t=line?line+" "+w:w;
  if(ctx.measureText(t).width>maxW&&line){lines.push(line);line=w}else line=t;});
 if(line)lines.push(line);
 lines.slice(0,maxLines||3).forEach(function(l,i){ctx.fillText(l,x,y+i*lh)});
 return Math.min(lines.length,maxLines||3);
}
function cover(ctx,media,dx,dy,dw,dh){
 var vw=media.videoWidth||media.naturalWidth||dw,vh=media.videoHeight||media.naturalHeight||dh;
 if(!vw||!vh)return;
 var s=Math.max(dw/vw,dh/vh),sw=dw/s,sh=dh/s;
 ctx.drawImage(media,(vw-sw)/2,(vh-sh)/2,sw,sh,dx,dy,dw,dh);
}
function banner(ctx,text,y,h,big,img){
 if(img){cover(ctx,img,0,y,540,h);ctx.strokeStyle="#ffd76a";ctx.lineWidth=3;ctx.strokeRect(4,y+4,532,h-8);return}
 var g=ctx.createLinearGradient(0,y,540,y+h);
 g.addColorStop(0,"#1a1206");g.addColorStop(.5,"#4a3208");g.addColorStop(1,"#120c04");
 ctx.fillStyle=g;ctx.fillRect(0,y,540,h);
 ctx.strokeStyle="#ffd76a";ctx.lineWidth=3;ctx.strokeRect(4,y+4,532,h-8);
 ctx.fillStyle="#ffd76a";ctx.textAlign="center";
 ctx.font="34px sans-serif";ctx.fillText("👑",270,y+42);
 ctx.font="bold "+(big?27:24)+"px sans-serif";ctx.fillStyle="#ffe9a8";
 ctx.shadowColor="#d4a017";ctx.shadowBlur=12;
 wrap(ctx,text,270,y+82,500,32,2);ctx.shadowBlur=0;
 /* social pills, no names */
 ctx.font="bold 17px sans-serif";
 [["♪ TikTok",92],["f Facebook",270],["▶ YouTube",448]].forEach(function(pl){
  ctx.fillStyle="rgba(0,0,0,.55)";ctx.beginPath();ctx.roundRect(pl[1]-78,y+h-46,156,34,17);ctx.fill();
  ctx.strokeStyle="#ffd76a";ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle="#ffe9a8";ctx.fillText(pl[0],pl[1],y+h-23);});
}
function init(){
 var cv=$("#feCanvas"),ctx=cv.getContext("2d");
 var own=document.createElement("video"),girl=document.createElement("video");
 [own,girl].forEach(function(v){v.muted=true;v.playsInline=true;v.loop=true;v.preload="auto"});
 var haveOwn=false,haveGirl=false,raf=null,startT=0,topImg=null,botImg=null;
 function load(input,video,cb){input.addEventListener("change",function(){
   var f=input.files&&input.files[0];if(!f)return;
   video.src=URL.createObjectURL(f);video.load();
   video.onloadeddata=function(){cb();draw(0)};});}
 load($("#feOwn"),own,function(){haveOwn=true;msg("আপনার ভিডিও নেওয়া হয়েছে ✅")});
 /* Saved dances: grid + thumbnails load ONLY on first tap (page stays fast);
    the chosen video file loads only when tapped. */
 var SAVED=[["01","সাদা হুডি"],["02","কালো শার্ট সানগ্লাস"],["03","নীল শার্ট সানগ্লাস"],["04","কালো-সাদা শার্ট"],["05","কালো শার্ট সাদা সানগ্লাস"],["06","পুলিশ ক্যাপ"],["07","প্যাটার্ন শার্ট"],["08","নীল জ্যাকেট ক্রাউন ক্যাপ"],["09","চেক শার্ট"],["10","ডান্স ১০"],["11","কালো-বাদামি শার্ট"],["12","সাদা হুডি চেইন"],["13","স্ট্রাইপ শার্ট"],["14","ডান্স ১৪"],["15","ডার্ক চেক শার্ট"],["16","ডার্ক চেক শার্ট ২"],["17","ডার্ক চেক শার্ট ৩"]];
 var savedBuilt=false;
 $("#feSavedBtn").onclick=function(){
  var g=$("#feSavedGrid");
  if(g.style.display!=="none"){g.style.display="none";return}
  g.style.display="block";
  if(savedBuilt)return; savedBuilt=true;
  g.innerHTML='<p class="fe-note">⏳ লোড হচ্ছে...</p>';
  var ts=document.createElement("script");ts.src="saved-dances/thumbs.js";
  ts.onload=function(){renderSaved(g)};ts.onerror=function(){renderSaved(g)};
  document.head.appendChild(ts);return;
 }
 function renderSaved(g){
  g.innerHTML='<p class="fe-note">👇 পছন্দের ভিডিওতে ক্লিক করুন, সেটাই আপনার ভিডিও হিসেবে বসে যাবে</p><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">'+
   SAVED.map(function(d){return '<button type="button" class="fe-saved" data-n="'+d[0]+'" style="background:#1a1206;border:2px solid #8a6a1a;border-radius:12px;padding:4px;cursor:pointer;color:#ffe9a8;font-weight:700;font-size:.8rem"><img loading="lazy" decoding="async" src="'+((window.__savedThumbs||{})[d[0]]||"")+'" alt="" style="width:100%;aspect-ratio:9/16;object-fit:cover;border-radius:8px;display:block">'+d[1]+'</button>'}).join("")+'</div>';
  g.querySelectorAll(".fe-saved").forEach(function(b){b.onclick=function(){
   g.querySelectorAll(".fe-saved").forEach(function(x){x.style.borderColor="#8a6a1a"});
   b.style.borderColor="#ffd76a";
   msg("⏳ সেভ ভিডিও লোড হচ্ছে...");
   var sc=document.createElement("script");sc.src="saved-dances/dance-"+b.dataset.n+".js";
   sc.onload=function(){own.src=window.__savedDance;own.load()};
   sc.onerror=function(){msg("ভিডিও লোড হয়নি, আবার ক্লিক করুন 🙏")};
   document.head.appendChild(sc);
   own.onloadeddata=function(){haveOwn=true;draw(0);msg("✅ সেভ ভিডিও বসানো হয়েছে — এখন মেয়ের ভিডিও দিন")};
   own.onerror=function(){msg("ভিডিও লোড হয়নি, আবার ক্লিক করুন 🙏")};
  }});
 };
 load($("#feGirl"),girl,function(){haveGirl=true;msg("মেয়ের ভিডিও নেওয়া হয়েছে ✅")});
 function msg(t){$("#feMsg").textContent=t}
 function draw(t){
  ctx.fillStyle="#000";ctx.fillRect(0,0,540,960);
  banner(ctx,$("#feTop").value,0,150,true,topImg);
  /* dance split 150..770, thick black border */
  ctx.save();ctx.beginPath();ctx.rect(0,150,266,576);ctx.clip();
  if(haveOwn)cover(ctx,own,0,150,266,576);else{ctx.fillStyle="#241a08";ctx.fillRect(0,150,266,576);ctx.fillStyle="#ffd76a";ctx.font="bold 22px sans-serif";ctx.textAlign="center";ctx.fillText("আপনার ভিডিও",133,470)}
  ctx.restore();
  ctx.save();ctx.beginPath();ctx.rect(274,150,266,576);ctx.clip();
  if(haveGirl)cover(ctx,girl,274,150,266,576);else{ctx.fillStyle="#2a0f1e";ctx.fillRect(274,150,266,576);ctx.fillStyle="#ffd76a";ctx.font="bold 22px sans-serif";ctx.textAlign="center";ctx.fillText("মেয়ের ভিডিও",407,470)}
  ctx.restore();
  ctx.fillStyle="#000";ctx.fillRect(266,150,8,576);ctx.fillRect(0,150,540,6);ctx.fillRect(0,720,540,6);
  /* watermark */
  ctx.font="bold 20px sans-serif";ctx.textAlign="center";
  ctx.fillStyle="rgba(255,215,106,.55)";ctx.fillText("Sumon The Legend",270,438);
  /* scrolling ticker */
  var tick=$("#feTick").value||"";
  ctx.fillStyle="#000";ctx.fillRect(0,726,540,44);
  ctx.strokeStyle="#ffd76a";ctx.lineWidth=2;ctx.strokeRect(0,726,540,44);
  ctx.font="bold 24px sans-serif";ctx.fillStyle="#fff";ctx.textAlign="left";
  var w=Math.max(ctx.measureText(tick).width,1),span=w+560;
  var x=540-(((t/1000)*130)%span);
  ctx.fillText(tick,x,757);ctx.fillText(tick,x+span,757);
  banner(ctx,$("#feBot").value,770,190,false,botImg);
 }
 function loadImg(id,cb){var el=$(id);if(!el)return;el.addEventListener("change",function(){var f=el.files&&el.files[0];if(!f)return;var im=new Image();im.onload=function(){cb(im);draw(0);msg("ব্যানার বসানো হয়েছে ✅")};im.src=URL.createObjectURL(f)})}
 loadImg("#feTopImg",function(im){topImg=im});
 loadImg("#feBotImg",function(im){botImg=im});
 var BANNER_PROMPT="প্রথম ব্যানার: এটা দিয়ে আমাকে সিনেমাটিক স্টাইলে একটি পেইজবুক কভার ফটো বানিয়ে দেন মধ্যে লেখা থাকবে \"Raseljoy\" এবং সবার ভালোবাসা ও সাপোর্ট চাই চেহারার কোন পরিবর্তন হবেনা একদম অরিজিনাল চেহারা থাকবে ছবি দুইটা আলাদা যেন বুঝা না যায় হাই কোয়ালিটি হবে, সাইজ 1640*650\nদ্বিতীয় ব্যানার: আরেকটা অন্য স্টাইলে দেন একজন আরেকজনকে জরিয়ে ধরে রাকবে একপাশে অন্য পাশে ছেলেটা মেয়েটা কোলে তুলে রাকবে চেহারার কোন পরিবর্তন হবেনা একদম অরিজিনাল চেহারা থাকবে পেইজবুক কভার ফটো সাইজ 1640*650\nদুইটা ব্যানার আলাদা আলাদা দুইটা ছবি হিসেবে দিবেন, এক ছবিতে একত্রে দিবেন না।";
 function copyPrompt(done){
   function fallback(){var ta=document.createElement("textarea");ta.value=BANNER_PROMPT;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.focus();ta.select();try{document.execCommand("copy");done()}catch(e){window.prompt("প্রম্পট কপি করুন:",BANNER_PROMPT)}ta.remove()}
   if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(BANNER_PROMPT).then(done,fallback);
   else fallback()}
 var pc=$("#fePromptCopy");if(pc)pc.onclick=function(){copyPrompt(function(){msg("✅ প্রম্পট কপি হয়েছে — এখন Muse / ChatGPT / Gemini বাটনে চাপ দিয়ে স্ক্রিনশট দুইটা দিয়ে প্রম্পট পেস্ট করুন, ব্যানার ডাউনলোড করে এখানে বসান।")})};
 document.querySelectorAll(".fe-ai").forEach(function(a){a.addEventListener("click",function(){copyPrompt(function(){msg("✅ প্রম্পট কপি হয়ে গেছে — AI-তে শুধু পেস্ট করে স্ক্রিনশট দুইটা দিয়ে সাবমিট করুন, নিজে লিখতে হবে না।")})})});
 function shot(video,name){if(!video.videoWidth){msg("আগে ভিডিও দিন, তারপর স্ক্রিনশট নিন 🙏");return}
   var c=document.createElement("canvas");c.width=video.videoWidth;c.height=video.videoHeight;
   c.getContext("2d").drawImage(video,0,0);
   var a=document.createElement("a");a.href=c.toDataURL("image/png");a.download=name;
   document.body.appendChild(a);a.click();a.remove();
   msg("✅ স্ক্রিনশট ডাউনলোড হয়েছে — AI-তে এই ছবি দিয়ে ব্যানার বানান।")}
 var so=$("#feShotOwn");if(so)so.onclick=function(){shot(own,"my-screenshot.png")};
 var sg=$("#feShotGirl");if(sg)sg.onclick=function(){shot(girl,"girl-screenshot.png")};
 draw(0);
 ["feTop","feBot","feTick"].forEach(function(id){$("#"+id).addEventListener("input",function(){draw(performance.now()-startT)})});
 function playBoth(){[own,girl].forEach(function(v){try{v.currentTime=0;v.play()}catch(e){}})}
 function stopAll(){if(raf)cancelAnimationFrame(raf);raf=null;[own,girl].forEach(function(v){v.pause()})}
 var recording=false,audioCtx=null,girlSource=null,audioDest=null,monitorGain=null,previewTimer=null;
 function stopPreviewTimer(){if(previewTimer){clearTimeout(previewTimer);previewTimer=null}}
 /* Sound: route the girl video through WebAudio BOTH to the phone speaker
    (monitor gain = 1, so the song is heard while previewing/recording) and
    to a MediaStreamDestination for the downloaded file. The old code used
    gain 0 for the speaker path, so recording was silent to listen to, and
    preview never unmuted the girl video at all.
    Must be called synchronously inside the tap so the browser allows sound. */
 function ensureGirlAudio(){
  girl.muted=false;girl.volume=1;
  try{
   var AC=window.AudioContext||window.webkitAudioContext;
   if(!AC)return false;
   if(!audioCtx)audioCtx=new AC();
   if(audioCtx.state==="suspended"){var rp=audioCtx.resume();if(rp&&rp.catch)rp.catch(function(){})}
   if(!girlSource){
    girlSource=audioCtx.createMediaElementSource(girl);
    monitorGain=audioCtx.createGain();monitorGain.gain.value=1;
    girlSource.connect(monitorGain);monitorGain.connect(audioCtx.destination);
    audioDest=audioCtx.createMediaStreamDestination();
    girlSource.connect(audioDest);
   }else if(monitorGain)monitorGain.gain.value=1;
   return true;
  }catch(e){return false}
 }
 function addGirlAudio(stream){
  girl.muted=false;girl.volume=1;
  if(ensureGirlAudio()&&audioDest){
   var tracks=audioDest.stream.getAudioTracks();
   if(tracks.length){tracks.forEach(function(tr){stream.addTrack(tr)});return true}
  }
  try{
   var gs=girl.captureStream?girl.captureStream():(girl.mozCaptureStream?girl.mozCaptureStream():null);
   if(gs&&gs.getAudioTracks().length){gs.getAudioTracks().forEach(function(tr){stream.addTrack(tr)});return true}
  }catch(e){}
  return false;
 }
 $("#fePreview").onclick=function(){
  if(!haveOwn||!haveGirl){msg("আগে দুইটা ভিডিওই দিন ভাই 🙏");return}
  stopPreviewTimer();stopAll();
  own.muted=true;ensureGirlAudio();
  try{own.currentTime=0}catch(e){}
  try{girl.currentTime=0}catch(e){}
  var p1,p2;
  try{p1=own.play()}catch(e){}
  try{p2=girl.play()}catch(e){}
  if(p1&&p1.catch)p1.catch(function(){});
  if(p2&&p2.catch)p2.catch(function(){msg("🔇 গান চালু হয়নি — আবার ▶ প্রিভিউ বাটনে চাপ দিন, গানসহ চলবে।")});
  startT=performance.now();
  (function loop(){draw(performance.now()-startT);raf=requestAnimationFrame(loop)})();
  msg("▶ প্রিভিউ চলছে গানসহ 🔊 — চলমান লেখা ডান থেকে বামে যাচ্ছে");
  previewTimer=setTimeout(function(){if(!recording)stopAll()},16000);
 };
 function waitPlaying(v){
  return new Promise(function(resolve){
   var done=false;
   function fin(){if(!done){done=true;resolve()}}
   if(!v.paused&&v.readyState>=2){fin();return}
   v.addEventListener("playing",fin,{once:true});
   setTimeout(fin,3000);
  });
 }
 $("#feMake").onclick=function(){
  if(recording)return;
  if(!haveOwn||!haveGirl){msg("আগে দুইটা ভিডিওই দিন ভাই 🙏");return}
  if(!window.MediaRecorder||!cv.captureStream){msg("এই ফোনের ব্রাউজারে ভিডিও বানানো যাচ্ছে না — Chrome দিয়ে চেষ্টা করুন।");return}
  var dur=Math.min(Math.max(parseInt($("#feDur").value,10)||15,1),30);
  recording=true;$("#feMake").disabled=true;stopPreviewTimer();stopAll();
  $("#feProg").style.display="block";
  msg("🎬 ভিডিও বানানো হচ্ছে গানসহ 🔊 "+dur+" সেকেন্ড অপেক্ষা করুন, পেজ বন্ধ করবেন না।");
  var wakeLock=null;
  if(navigator.wakeLock&&navigator.wakeLock.request)navigator.wakeLock.request("screen").then(function(w){wakeLock=w}).catch(function(){});
  /* Start both videos first (girl unmuted, inside the tap so sound is
     allowed), and only start recording once they are really playing.
     Recording used to start before playback, losing the sound. */
  own.muted=true;ensureGirlAudio();
  try{own.currentTime=0}catch(e){}
  try{girl.currentTime=0}catch(e){}
  var p1,p2;
  try{p1=own.play()}catch(e){}
  try{p2=girl.play()}catch(e){}
  if(p1&&p1.catch)p1.catch(function(){});
  if(p2&&p2.catch)p2.catch(function(){msg("🔇 গান চালু হয়নি — আবার বাটনে চাপ দিন।")});
  var audioReady=(audioCtx&&audioCtx.resume)?audioCtx.resume().catch(function(){}):Promise.resolve();
  Promise.all([waitPlaying(own),waitPlaying(girl),audioReady]).then(function(){
   if(!recording)return;
   var stream=cv.captureStream(0);
   var vtrack=stream.getVideoTracks()[0];
   var manualFrames=!!(vtrack&&vtrack.requestFrame);
   if(!manualFrames)stream=cv.captureStream(30);
   var hasSound=addGirlAudio(stream);
   var mime=["video/mp4;codecs=avc1.640028,mp4a.40.2","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].filter(function(m){try{return MediaRecorder.isTypeSupported(m)}catch(e){return false}})[0]||"";
   var rec;
   try{rec=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:3500000,audioBitsPerSecond:128000}:undefined)}
   catch(e){recording=false;$("#feMake").disabled=false;$("#feProg").style.display="none";msg("ভিডিও বানানো শুরু করা যায়নি: "+e.message);return}
   var chunks=[];rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};
   var stopTimer=null,finished=false;
   function finish(){
    if(finished)return;finished=true;
    if(stopTimer)clearInterval(stopTimer);
    try{if(rec.state!=="inactive")rec.stop()}catch(e){}
   }
   rec.onstop=function(){
    recording=false;stopAll();
    if(wakeLock&&wakeLock.release)wakeLock.release().catch(function(){});
    $("#feProg").style.display="none";$("#feMake").disabled=false;
    var type=rec.mimeType||mime||"video/webm";
    var blob=new Blob(chunks,{type:type});
    var a=document.createElement("a");
    a.href=URL.createObjectURL(blob);
    a.download="raseljoy-duet."+(type.indexOf("mp4")>=0?"mp4":"webm");
    document.body.appendChild(a);a.click();a.remove();
    msg("✅ ভিডিও তৈরি! "+dur+" সেকেন্ডের ভিডিও ডাউনলোড হয়েছে ("+(blob.size/1048576).toFixed(1)+" MB)"+(hasSound?" সাউন্ডসহ 🔊":" — এই ফোনে সাউন্ড ধরা যায়নি 🙏")+" — TikTok/Facebook-এ আপলোড করুন।");
   };
   draw(0);if(manualFrames)vtrack.requestFrame();
   startT=performance.now();
   rec.start(500);
   /* Stop on a wall-clock timer, not only requestAnimationFrame:
      rAF pauses when the page scrolls/hides, which cut recordings short. */
   stopTimer=setInterval(function(){
    var el=(performance.now()-startT)/1000;
    $("#feProg").firstElementChild.style.width=Math.min(100,el/dur*100)+"%";
    if(el>=dur)finish();
   },100);
   (function loop(){
    if(!recording||finished)return;
    draw(performance.now()-startT);
    if(manualFrames)vtrack.requestFrame();
    raf=requestAnimationFrame(loop);
   })();
  });
 };
 /* ---------- DP template ---------- */
 var dpc=$("#feDpCanvas"),dctx=dpc.getContext("2d"),dpImg=null;
 function drawDp(){
  var style=$("#feDpStyle").value;
  var g=dctx.createRadialGradient(360,320,80,360,360,520);
  g.addColorStop(0,"#4a3208");g.addColorStop(1,"#0d0903");
  dctx.fillStyle=g;dctx.fillRect(0,0,720,720);
  dctx.save();
  if(style==="round"){dctx.beginPath();dctx.arc(360,330,250,0,7);dctx.clip()}
  else{dctx.beginPath();dctx.rect(70,50,580,560);dctx.clip()}
  if(dpImg)cover(dctx,dpImg,style==="round"?110:70,style==="round"?80:50,style==="round"?500:580,style==="round"?500:560);
  else{dctx.fillStyle="#241a08";dctx.fillRect(0,0,720,720);dctx.fillStyle="#ffd76a";dctx.font="bold 34px sans-serif";dctx.textAlign="center";dctx.fillText("আপনার ছবি দিন 📷",360,350)}
  dctx.restore();
  dctx.strokeStyle="#ffd76a";dctx.lineWidth=style==="glow"?16:9;
  dctx.shadowColor="#d4a017";dctx.shadowBlur=style==="glow"?42:16;
  if(style==="round"){dctx.beginPath();dctx.arc(360,330,254,0,7);dctx.stroke();
    dctx.lineWidth=3;dctx.beginPath();dctx.arc(360,330,272,0,7);dctx.stroke();}
  else dctx.strokeRect(66,46,588,568);
  dctx.shadowBlur=0;dctx.textAlign="center";
  dctx.font="44px sans-serif";dctx.fillText("👑",360,style==="round"?108:96);
  var name=$("#feDpName").value.trim();
  if(name){dctx.font="bold 42px sans-serif";dctx.fillStyle="#ffe9a8";
    dctx.shadowColor="#000";dctx.shadowBlur=10;dctx.fillText(name,360,652);dctx.shadowBlur=0;}
  var prompt=$("#feDpPrompt").value.trim();
  if(prompt){dctx.font="bold 27px sans-serif";dctx.fillStyle="#ffd76a";
    wrap(dctx,prompt,360,name?692:662,640,32,1);}
 }
 drawDp();
 $("#feDpFile").addEventListener("change",function(){
  var f=this.files&&this.files[0];if(!f)return;
  var img=new Image();img.onload=function(){dpImg=img;drawDp();$("#feDpMsg").textContent="ছবি বসানো হয়েছে ✅ এবার ডাউনলোড করুন।"};
  img.src=URL.createObjectURL(f);
 });
 ["feDpPrompt","feDpName","feDpStyle"].forEach(function(id){
  $("#"+id).addEventListener("input",drawDp);$("#"+id).addEventListener("change",drawDp);});
 $("#feDpDl").onclick=function(){
  if(!dpImg){$("#feDpMsg").textContent="আগে আপনার ছবি দিন ভাই 🙏";return}
  drawDp();
  var a=document.createElement("a");a.href=dpc.toDataURL("image/png");
  a.download="raseljoy-dp.png";document.body.appendChild(a);a.click();a.remove();
  $("#feDpMsg").textContent="✅ DP ডাউনলোড হয়েছে!";
 };
}
var tries=0;(function wait(){
 if(document.getElementById("newPage")){build();return}
 if(tries++<30)setTimeout(wait,300);
})();
})();
