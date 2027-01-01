/* Raseljoy BD VIP subscription tools (2027-01-01): 12 paid tools.
   Preview free, download/copy needs editor or Muse subscription
   (window.RaselSub from subscription.js). All processing is on the
   member's phone (canvas/WebAudio/MediaRecorder) — no server cost.
   Honest limits are written inside each tool. */
(function(){
"use strict";
var TOOLS=[
 ["duet","👥","ডুয়েট মেকার প্রো","দুই ভিডিও পাশাপাশি, ব্যানারসহ"],
 ["enhance","✨","ভিডিও কোয়ালিটি বাড়ান","শার্প + রঙ বাড়িয়ে HD এক্সপোর্ট"],
 ["cover","🧽","ওয়াটারমার্ক ঢাকুন","ব্লার/ঢেকে লোগো লুকান"],
 ["bgchange","🌄","ব্যাকগ্রাউন্ড বদল","লায়ন · ইউনিভার্স · দুবাই"],
 ["sad","💔","স্যাড ভয়েস ভিডিও","ছবি + লেখা + ভয়েস"],
 ["voice","🎙️","স্টুডিও ভয়েস","বেস + ইকো প্রফেশনাল সাউন্ড"],
 ["pk","⚔️","PK ব্যানার মেকার","দুই ছবি দিয়ে জমকালো ব্যানার"],
 ["level","🏆","লেভেল-আপ পোস্টার প্রো","সোনালি লেভেল পোস্টার"],
 ["dp","⭕","DP মেকার প্রো","লাইটিং বর্ডার প্রোফাইল ছবি"],
 ["caption","💬","ক্যাপশন + হ্যাশট্যাগ","ভাইরাল ক্যাপশন এক ক্লিকে"],
 ["cutter","🎵","গান কাটার টুল","পছন্দের অংশ কেটে রিংটোন"],
 ["birthday","🎂","জন্মদিন পোস্টার","ছবি + নাম দিয়ে পোস্টার"],
 ["photovideo","🖼️","ছবি → ভিডিও প্রো","জুম ইফেক্ট + গানসহ ভিডিও"],
 ["merge","🎞️","ভিডিও জোড়া লাগান","একাধিক ভিডিও একসাথে"],
 ["photohd","📸","ছবি HD করুন","শার্প + বড় সাইজ ছবি"],
 ["grade","🎨","কালার গ্রেড প্রো","HDR · সিনেমাটিক · ওয়ার্ম"],
 ["textanim","✍️","লেখা অ্যানিমেশন","জ্বলজ্বলে স্লাইডিং লেখা"],
 ["banner","🖼️","প্রোফাইল ব্যানার মেকার","1640×650 কভার ব্যানার"],
 ["gift","🦁","গিফট ধন্যবাদ পোস্টার","লায়ন গিফট থ্যাংক-ইউ"],
 ["vchange","🎭","ভয়েস চেঞ্জার","গভীর · চিকন · রোবট গলা"]
];
var CSS="#vipPage{position:fixed;inset:0;z-index:9995;background:linear-gradient(180deg,#16030c,#0d0207);color:#fff;overflow-y:auto;display:none;font-family:'Noto Sans Bengali',sans-serif}"+
"#vipPage.open{display:block}.vip-top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;padding:12px 14px;background:rgba(22,3,12,.97);border-bottom:2px solid rgba(245,197,66,.5)}"+
".vip-top b{font-size:20px;color:#ffd75e;flex:1}.vip-back{background:transparent;border:2px solid #f5c542;color:#ffd75e;border-radius:12px;padding:8px 14px;font-weight:800;cursor:pointer}"+
".vip-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:14px;max-width:640px;margin:0 auto}"+
".vip-tool{background:linear-gradient(160deg,#2b0714,#1c0510);border:2px solid rgba(245,197,66,.55);border-radius:18px;padding:14px 4px 10px;color:#fff;cursor:pointer;text-align:center}"+
".vip-tool .ic{display:block;font-size:34px}.vip-tool .lb{display:block;font-size:13px;font-weight:800;margin-top:4px}.vip-tool .ds{display:block;font-size:11px;color:#ffe9a8;margin-top:2px}"+
"#vipPanel{max-width:680px;margin:0 auto;padding:10px 12px 90px}.vip-card{background:linear-gradient(160deg,#1c0510,#2b0714);border:2px solid rgba(245,197,66,.55);border-radius:18px;padding:16px}"+
".vip-card label{display:block;margin:10px 0 4px;font-weight:700}.vip-card input,.vip-card select,.vip-card textarea{width:100%;box-sizing:border-box;padding:11px;border-radius:12px;border:1px solid rgba(245,197,66,.5);background:#12030a;color:#fff;font-family:inherit}"+
".vip-btn{display:block;width:100%;padding:13px;border:none;border-radius:14px;background:linear-gradient(90deg,#c8102e,#e8a317);color:#fff;font-weight:800;font-size:16px;cursor:pointer;margin:8px 0;text-align:center;text-decoration:none;box-sizing:border-box}"+
".vip-note{background:rgba(245,197,66,.12);border:1px solid rgba(245,197,66,.45);border-radius:12px;padding:10px;margin:8px 0;line-height:1.55}"+
".vip-canvas{width:100%;max-width:420px;display:block;margin:10px auto;border-radius:14px;border:2px solid rgba(245,197,66,.5);background:#000}"+
".vip-msg{color:#ffe9a8;font-weight:600;min-height:22px}.vip-row{display:flex;gap:8px}.vip-row>*{flex:1}";
var page,panel,grid,hero,titleEl,current=null;
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function hasSub(){return !!(window.RaselSub&&window.RaselSub.has&&window.RaselSub.has());}
function gate(){if(hasSub())return true;if(window.RaselSub&&window.RaselSub.popup)window.RaselSub.popup();else alert("ডাউনলোড করতে সাবস্ক্রিপশন নিন 💳 এডিট পেজের সাবস্ক্রিপশন আইকনে চাপ দিন।");return false;}
function dl(blob,name){var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},4000);}
function gatedDl(blob,name){if(gate())dl(blob,name);}
function loadImg(file){return new Promise(function(res,rej){var i=new Image();i.onload=function(){res(i);};i.onerror=rej;i.src=URL.createObjectURL(file);});}
function loadVideo(file){return new Promise(function(res,rej){var v=document.createElement("video");v.muted=true;v.playsInline=true;v.preload="auto";v.onloadedmetadata=function(){res(v);};v.onerror=rej;v.src=URL.createObjectURL(file);});}
function cover(ctx,src,x,y,w,h){var sw=src.videoWidth||src.naturalWidth,sh=src.videoHeight||src.naturalHeight;if(!sw||!sh)return;var s=Math.max(w/sw,h/sh),dw=sw*s,dh=sh*s;ctx.drawImage(src,x+(w-dw)/2,y+(h-dh)/2,dw,dh);}
function mime(){var m=["video/mp4","video/webm;codecs=vp9,opus","video/webm"];for(var i=0;i<m.length;i++){if(window.MediaRecorder&&MediaRecorder.isTypeSupported(m[i]))return m[i];}return "";}
function ext(m){return m.indexOf("mp4")>=0?"mp4":"webm";}
function recordCanvas(cv,durSec,draw,audioStream,msg){
 return new Promise(function(resolve,reject){
  if(!window.MediaRecorder||!cv.captureStream){reject(new Error("এই ফোনের ব্রাউজারে ভিডিও বানানো যাচ্ছে না, Chrome দিয়ে খুলুন 🙏"));return;}
  var stream=cv.captureStream(30);
  if(audioStream)audioStream.getAudioTracks().forEach(function(t){stream.addTrack(t);});
  var m=mime(),rec=new MediaRecorder(stream,m?{mimeType:m,videoBitsPerSecond:8000000}:undefined),chunks=[];
  rec.ondataavailable=function(e){if(e.data.size)chunks.push(e.data);};
  rec.onstop=function(){resolve({blob:new Blob(chunks,{type:m||"video/webm"}),ext:ext(m||"webm")});};
  rec.onerror=function(){reject(new Error("ভিডিও বানাতে সমস্যা হয়েছে, আবার চেষ্টা করুন 🙏"));};
  var t0=performance.now();
  (function frame(){var t=(performance.now()-t0)/1000;draw(t);if(msg)msg("🎬 বানানো হচ্ছে… "+Math.min(100,Math.round(t/durSec*100))+"%");if(t<durSec&&rec.state==="recording")requestAnimationFrame(frame);})();
  rec.start(200);
  setTimeout(function(){if(rec.state==="recording")rec.stop();},durSec*1000+150);
 });
}
function audioOf(video){try{var AC=window.AudioContext||window.webkitAudioContext;var ctx=new AC();var src=ctx.createMediaElementSource(video);var dst=ctx.createMediaStreamDestination();src.connect(dst);return{ctx:ctx,stream:dst.stream};}catch(e){return null;}}
function wavBlob(buffer){
 var nCh=Math.min(2,buffer.numberOfChannels),len=buffer.length,rate=buffer.sampleRate;
 var bytes=44+len*nCh*2,ab=new ArrayBuffer(bytes),v=new DataView(ab);
 function ws(o,s){for(var i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));}
 ws(0,"RIFF");v.setUint32(4,bytes-8,true);ws(8,"WAVEfmt ");v.setUint32(16,16,true);
 v.setUint16(20,1,true);v.setUint16(22,nCh,true);v.setUint32(24,rate,true);
 v.setUint32(28,rate*nCh*2,true);v.setUint16(32,nCh*2,true);v.setUint16(34,16,true);
 ws(36,"data");v.setUint32(40,len*nCh*2,true);
 var chans=[];for(var c=0;c<nCh;c++)chans.push(buffer.getChannelData(c));
 var o=44;for(var i=0;i<len;i++)for(var c2=0;c2<nCh;c2++){var s=Math.max(-1,Math.min(1,chans[c2][i]));v.setInt16(o,s*32767,true);o+=2;}
 return new Blob([ab],{type:"audio/wav"});
}
function decodeAudio(file){return file.arrayBuffer().then(function(ab){var AC=window.AudioContext||window.webkitAudioContext;return new AC().decodeAudioData(ab);});}
function card(html){var d=document.createElement("div");d.className="vip-card";d.innerHTML=html;return d;}
function msgFn(c){return function(t){var m=c.querySelector(".vip-msg");if(m)m.textContent=t;};}
function fileVal(c,sel){var el=c.querySelector(sel);return el&&el.files&&el.files[0];}
function textVal(c,sel){var el=c.querySelector(sel);return el?el.value.trim():"";}
function goldText(ctx,text,x,y,size,color){ctx.font="800 "+size+"px 'Noto Sans Bengali',sans-serif";ctx.textAlign="center";ctx.shadowColor="rgba(0,0,0,.8)";ctx.shadowBlur=12;ctx.fillStyle=color||"#ffd75e";ctx.fillText(text,x,y);ctx.shadowBlur=0;}
function richBg(ctx,w,h,kind){
 var g=ctx.createLinearGradient(0,0,0,h);
 if(kind==="universe"){g.addColorStop(0,"#05001a");g.addColorStop(.6,"#1a0050");g.addColorStop(1,"#3a0a6a");}
 else if(kind==="dubai"){g.addColorStop(0,"#0a1a3a");g.addColorStop(.6,"#7a2a5a");g.addColorStop(1,"#e87a2a");}
 else{g.addColorStop(0,"#1a0a00");g.addColorStop(.6,"#4a1a00");g.addColorStop(1,"#8a4a00");}
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 if(kind==="universe"){ctx.fillStyle="#fff";for(var i=0;i<220;i++){ctx.globalAlpha=.4+((i*37)%60)/100;ctx.beginPath();ctx.arc((i*173)%w,(i*311)%h,1+((i*7)%3),0,7);ctx.fill();}ctx.globalAlpha=1;
  ctx.font=Math.round(w*.5)+"px serif";ctx.textAlign="center";ctx.fillText("🌌",w/2,h*.42);}
 if(kind==="lion"){ctx.font=Math.round(w*.62)+"px serif";ctx.textAlign="center";ctx.globalAlpha=.9;ctx.fillText("🦁",w/2,h*.45);ctx.globalAlpha=1;}
 if(kind==="dubai"){ctx.fillStyle="#0a0a1a";var bw=w/9;for(var j=0;j<9;j++){var bh=h*(.25+((j*29)%40)/100);ctx.fillRect(j*bw,h-bh,bw-6,bh);}
  ctx.fillStyle="#ffd75e";for(var k=0;k<160;k++){ctx.fillRect((k*137)%w,h-((k*211)%Math.round(h*.45))-10,4,6);}
  ctx.font=Math.round(w*.3)+"px serif";ctx.textAlign="center";ctx.fillText("🌆",w/2,h*.3);}
}
function keyOut(img,tol){
 var w=img.naturalWidth,h=img.naturalHeight,sc=Math.min(1,900/Math.max(w,h));
 w=Math.round(w*sc);h=Math.round(h*sc);
 var cv=document.createElement("canvas");cv.width=w;cv.height=h;var ctx=cv.getContext("2d");
 ctx.drawImage(img,0,0,w,h);var d=ctx.getImageData(0,0,w,h),px=d.data;
 function corner(x,y){var i=(y*w+x)*4;return[px[i],px[i+1],px[i+2]];}
 var cs=[corner(2,2),corner(w-3,2),corner(2,h-3),corner(w-3,h-3)],br=0,bg=0,bb=0;
 cs.forEach(function(c){br+=c[0];bg+=c[1];bb+=c[2];});br/=4;bg/=4;bb/=4;
 for(var i=0;i<px.length;i+=4){var dr=px[i]-br,dg=px[i+1]-bg,db=px[i+2]-bb,dist=Math.sqrt(dr*dr+dg*dg+db*db);
  if(dist<tol)px[i+3]=0;else if(dist<tol+30)px[i+3]=Math.round(255*(dist-tol)/30);}
 ctx.putImageData(d,0,0);return cv;
}

/* ---------- 1 Duet ---------- */
function toolDuet(){
 var c=card('<p>আপনার ভিডিও আর সঙ্গীর ভিডিও দিন — পাশাপাশি ডুয়েট হবে, উপরে-নিচে ব্যানারসহ। গান থাকবে সঙ্গীর ভিডিওর।</p>'+
 '<label>🎥 আপনার ভিডিও</label><input type="file" accept="video/*" class="f1">'+
 '<label>🎥 সঙ্গীর ভিডিও (গানসহ)</label><input type="file" accept="video/*" class="f2">'+
 '<label>👑 ব্যানারের লেখা</label><input type="text" class="t1" value="Sumon The Legend | Raseljoy">'+
 '<canvas class="vip-canvas" width="720" height="1280"></canvas><p class="vip-msg"></p>'+
 '<button class="vip-btn go" type="button">🎬 ডুয়েট বানান ও ডাউনলোড</button>');
 var msg=msgFn(c);
 c.querySelector(".go").onclick=async function(){
  var f1=fileVal(c,".f1"),f2=fileVal(c,".f2");
  if(!f1||!f2){msg("দুইটা ভিডিওই বেছে নিন 🙏");return;}
  if(!gate())return;
  try{
   msg("ভিডিও পড়া হচ্ছে…");
   var v1=await loadVideo(f1),v2=await loadVideo(f2);
   var dur=Math.min(30,v1.duration||15,v2.duration||15);
   var cv=c.querySelector("canvas"),ctx=cv.getContext("2d");
   var au=audioOf(v2);v2.muted=false;
   await v1.play();await v2.play();
   var out=await recordCanvas(cv,dur,function(){
    ctx.fillStyle="#000";ctx.fillRect(0,0,720,1280);
    var g=ctx.createLinearGradient(0,0,720,0);g.addColorStop(0,"#3a2a08");g.addColorStop(.5,"#f5c542");g.addColorStop(1,"#3a2a08");
    ctx.fillStyle=g;ctx.fillRect(0,0,720,110);ctx.fillRect(0,1170,720,110);
    goldText(ctx,"👑 Rasel Fan's Group",360,70,44,"#1a1205");
    cover(ctx,v1,0,110,356,1060);cover(ctx,v2,364,110,356,1060);
    ctx.fillStyle="#000";ctx.fillRect(356,110,8,1060);
    goldText(ctx,textVal(c,".t1")||"Sumon The Legend",360,1235,36,"#1a1205");
   },au?au.stream:null,msg);
   v1.pause();v2.pause();if(au)au.ctx.close();
   dl(out.blob,"raseljoy-duet-pro."+out.ext);msg("✅ ডুয়েট তৈরি ও ডাউনলোড হয়েছে!");
  }catch(e){msg(e.message||"সমস্যা হয়েছে, আবার চেষ্টা করুন 🙏");}
 };
 return c;
}
/* ---------- 2 Enhance ---------- */
function toolEnhance(){
 var c=card('<p>ঝাপসা ভিডিও দিন — শার্পনেস, রঙ আর আলো বাড়িয়ে HD (1080×1920) এক্সপোর্ট হবে।</p>'+
 '<div class="vip-note">সত্যি কথা: একদম নষ্ট/খুব ঝাপসা ভিডিও জাদু দিয়ে পরিষ্কার হয় না — তবে শার্প ও রঙ বাড়িয়ে আগের চেয়ে অনেক ভালো দেখাবে।</div>'+
 '<label>🎥 ভিডিও</label><input type="file" accept="video/*" class="f1">'+
 '<label>✨ শার্পনেস</label><input type="range" class="r1" min="0" max="100" value="60">'+
 '<canvas class="vip-canvas" width="540" height="960"></canvas><p class="vip-msg"></p>'+
 '<button class="vip-btn go" type="button">✨ কোয়ালিটি বাড়িয়ে ডাউনলোড</button>');
 var msg=msgFn(c);
 c.querySelector(".go").onclick=async function(){
  var f=fileVal(c,".f1");if(!f){msg("আগে ভিডিও বেছে নিন 🙏");return;}
  if(!gate())return;
  try{
   var v=await loadVideo(f),dur=Math.min(60,v.duration||15);
   var cv=c.querySelector("canvas");cv.width=1080;cv.height=1920;var ctx=cv.getContext("2d");
   var sharp=+c.querySelector(".r1").value/100;
   var au=audioOf(v);v.muted=false;await v.play();
   var out=await recordCanvas(cv,dur,function(){
    ctx.filter="contrast("+(1+sharp*.35)+") saturate("+(1+sharp*.5)+") brightness("+(1+sharp*.08)+")";
    cover(ctx,v,0,0,1080,1920);ctx.filter="none";
   },au?au.stream:null,msg);
   v.pause();if(au)au.ctx.close();
   dl(out.blob,"raseljoy-hd-video."+out.ext);msg("✅ HD ভিডিও ডাউনলোড হয়েছে!");
  }catch(e){msg(e.message||"সমস্যা হয়েছে 🙏");}
 };
 return c;
}
/* ---------- 3 Cover watermark ---------- */
function toolCover(){
 var c=card('<p>ভিডিও বা ছবির লোগো/লেখার জায়গাটা ব্লার বা রঙ দিয়ে ঢেকে দিন। স্লাইডার দিয়ে জায়গা ঠিক করুন।</p>'+
 '<div class="vip-note">সত্যি কথা: এটা AI দিয়ে মুছে ফেলা নয় — জায়গাটা ব্লার/ঢেকে লুকানো হয়, যাতে লেখা পড়া না যায়।</div>'+
 '<label>🎥 ভিডিও / ছবি</label><input type="file" accept="video/*,image/*" class="f1">'+
 '<div class="vip-row"><div><label>↔️ ডান-বাম (%)</label><input type="range" class="x" min="0" max="90" value="65"></div><div><label>↕️ উপর-নিচ (%)</label><input type="range" class="y" min="0" max="90" value="85"></div></div>'+
 '<div class="vip-row"><div><label>📏 চওড়া (%)</label><input type="range" class="w" min="5" max="60" value="32"></div><div><label>📐 লম্বা (%)</label><input type="range" class="h" min="3" max="40" value="10"></div></div>'+
 '<label>🎨 ঢাকার ধরন</label><select class="mode"><option value="blur">ব্লার (ঝাপসা)</option><option value="black">কালো বক্স</option><option value="gold">সোনালি ব্যানার (Raseljoy)</option></select>'+
 '<canvas class="vip-canvas" width="540" height="960"></canvas><p class="vip-msg"></p>'+
 '<button class="vip-btn prev" type="button">👁️ প্রিভিউ দেখুন (ফ্রি)</button>'+
 '<button class="vip-btn go" type="button">⬇️ বানিয়ে ডাউনলোড করুন</button>');
 var msg=msgFn(c),src=null,isVideo=false;
 function draw(ctx,W,H){
  if(!src)return;cover(ctx,src,0,0,W,H);
  var x=+c.querySelector(".x").value/100*W,y=+c.querySelector(".y").value/100*H,
      w=+c.querySelector(".w").value/100*W,h=+c.querySelector(".h").value/100*H,mode=c.querySelector(".mode").value;
  if(mode==="blur"){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.filter="blur(18px)";cover(ctx,src,0,0,W,H);ctx.restore();ctx.filter="none";}
  else if(mode==="black"){ctx.fillStyle="#000";ctx.fillRect(x,y,w,h);}
  else{var g=ctx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,"#b8860b");g.addColorStop(.5,"#f5c542");g.addColorStop(1,"#b8860b");ctx.fillStyle=g;ctx.fillRect(x,y,w,h);goldText(ctx,"👑 Raseljoy",x+w/2,y+h/2+12,Math.max(20,h*.45),"#1a1205");}
 }
 async function load(){
  var f=fileVal(c,".f1");if(!f){msg("আগে ভিডিও/ছবি বেছে নিন 🙏");return false;}
  isVideo=f.type.indexOf("video")===0;
  src=isVideo?await loadVideo(f):await loadImg(f);
  if(isVideo){src.currentTime=Math.min(1,(src.duration||2)/2);await new Promise(function(r){src.onseeked=r;setTimeout(r,800);});}
  var cv=c.querySelector("canvas");draw(cv.getContext("2d"),cv.width,cv.height);msg("প্রিভিউ দেখুন, স্লাইডার বদলে জায়গা মেলান ✅");return true;
 }
 c.querySelector(".f1").onchange=load;
 ["x","y","w","h","mode"].forEach(function(k){c.querySelector("."+k).addEventListener("input",function(){if(src){var cv=c.querySelector("canvas");draw(cv.getContext("2d"),cv.width,cv.height);}});});
 c.querySelector(".prev").onclick=load;
 c.querySelector(".go").onclick=async function(){
  if(!src&&!(await load()))return;
  if(!gate())return;
  try{
   var cv=c.querySelector("canvas");
   if(!isVideo){cv.toBlob(function(b){dl(b,"raseljoy-cover.png");msg("✅ ছবি ডাউনলোড হয়েছে!");},"image/png");return;}
   cv.width=720;cv.height=1280;var ctx=cv.getContext("2d");
   var dur=Math.min(60,src.duration||15),au=audioOf(src);src.muted=false;src.currentTime=0;await src.play();
   var out=await recordCanvas(cv,dur,function(){draw(ctx,720,1280);},au?au.stream:null,msg);
   src.pause();if(au)au.ctx.close();
   dl(out.blob,"raseljoy-cover-video."+out.ext);msg("✅ ভিডিও ডাউনলোড হয়েছে!");
  }catch(e){msg(e.message||"সমস্যা হয়েছে 🙏");}
 };
 return c;
}
/* ---------- 4 Background change ---------- */
function toolBg(){
 var c=card('<p>এক রঙের ব্যাকগ্রাউন্ডের ছবি দিন — পেছনে লায়ন / ইউনিভার্স / দুবাই ব্যাকগ্রাউন্ড বসবে। মুখ অরিজিনাল থাকবে।</p>'+
 '<div class="vip-note">সত্যি কথা: ব্যস্ত/রঙিন ব্যাকগ্রাউন্ডে কাটা নিখুঁত হয় না — সাদা/এক রঙের দেয়ালের ছবিতে সবচেয়ে ভালো হয়।</div>'+
 '<label>📷 আপনার ছবি</label><input type="file" accept="image/*" class="f1">'+
 '<label>🌄 ব্যাকগ্রাউন্ড</label><select class="kind"><option value="lion">🦁 লায়ন</option><option value="universe">🌌 ইউনিভার্স</option><option value="dubai">🌆 দুবাই</option></select>'+
 '<canvas class="vip-canvas" width="720" height="1280"></canvas><p class="vip-msg"></p>'+
 '<button class="vip-btn prev" type="button">👁️ প্রিভিউ দেখুন (ফ্রি)</button>'+
 '<button class="vip-btn go" type="button">⬇️ ডাউনলোড করুন</button>');
 var msg=msgFn(c);
 async function draw(){
  var f=fileVal(c,".f1");if(!f){msg("আগে ছবি বেছে নিন 🙏");return false;}
  var img=await loadImg(f),cut=keyOut(img,55);
  var cv=c.querySelector("canvas"),ctx=cv.getContext("2d");
  richBg(ctx,720,1280,c.querySelector(".kind").value);
  var s=Math.min(720/cut.width,1150/cut.height),w=cut.width*s,h=cut.height*s;
  ctx.drawImage(cut,(720-w)/2,1280-h,w,h);
  goldText(ctx,"👑 Rasel Fan's Group",360,90,42);
  msg("✅ প্রিভিউ তৈরি!");return true;
 }
 c.querySelector(".prev").onclick=draw;c.querySelector(".f1").onchange=draw;c.querySelector(".kind").onchange=draw;
 c.querySelector(".go").onclick=async function(){if(await draw()){if(!gate())return;c.querySelector("canvas").toBlob(function(b){dl(b,"raseljoy-bg-change.png");msg("✅ ডাউনলোড হয়েছে!");},"image/png");}};
 return c;
}
/* ---------- 5 Sad video ---------- */
function toolSad(){
 var c=card('<p>নিজের ছবি, কষ্টের লেখা আর নিজের ভয়েস/গান দিন — স্যাড ভিডিও তৈরি হবে।</p>'+
 '<label>📷 আপনার ছবি</label><input type="file" accept="image/*" class="f1">'+
 '<label>💔 কষ্টের লেখা</label><textarea class="t1" rows="3" placeholder="তুমি বলেছিলে, কখনো ছেড়ে যাবে না…"></textarea>'+
 '<label>🎤 ভয়েস / গান (অডিও ফাইল)</label><input type="file" accept="audio/*" class="f2">'+
 '<canvas class="vip-canvas" width="720" height="1280"></canvas><p class="vip-msg"></p>'+
 '<button class="vip-btn go" type="button">💔 স্যাড ভিডিও বানিয়ে ডাউনলোড</button>');
 var msg=msgFn(c);
 c.querySelector(".go").onclick=async function(){
  var f1=fileVal(c,".f1"),f2=fileVal(c,".f2");
  if(!f1){msg("আগে ছবি বেছে নিন 🙏");return;}
  if(!gate())return;
  try{
   var img=await loadImg(f1),cv=c.querySelector("canvas"),ctx=cv.getContext("2d");
   var lines=(textVal(c,".t1")||"কষ্টের দুনিয়া 💔").split("\n");
   var auCtx=null,stream=null,dur=15;
   if(f2){var buf=await decodeAudio(f2);dur=Math.min(60,buf.duration);
    var AC=window.AudioContext||window.webkitAudioContext;auCtx=new AC();
    var src=auCtx.createBufferSource();src.buffer=buf;var dst=auCtx.createMediaStreamDestination();
    src.connect(dst);stream=dst.stream;src.start();}
   var out=await recordCanvas(cv,dur,function(t){
    ctx.fillStyle="#000";ctx.fillRect(0,0,720,1280);
    var z=1+t*.012;ctx.save();ctx.translate(360,560);ctx.scale(z,z);ctx.translate(-360,-560);
    ctx.globalAlpha=.92;cover(ctx,img,40,120,640,880);ctx.restore();ctx.globalAlpha=1;
    goldText(ctx,"💔 কষ্টের দুনিয়া",360,90,46);
    lines.slice(0,4).forEach(function(l,i){goldText(ctx,l,360,1080+i*52,38,"#ffffff");});
    goldText(ctx,"👑 Sumon The Legend",360,1245,30);
   },stream,msg);
   if(auCtx)auCtx.close();
   dl(out.blob,"raseljoy-sad-video."+out.ext);msg("✅ স্যাড ভিডিও ডাউনলোড হয়েছে!");
  }catch(e){msg(e.message||"সমস্যা হয়েছে 🙏");}
 };
 return c;
}
/* ---------- 6 Studio voice ---------- */
function toolVoice(){
 var c=card('<p>নিজের ভয়েসের অডিও দিন — বেস আর হালকা ইকো দিয়ে স্টুডিও সাউন্ড হবে। আপনার গলা আর পিচ একই থাকবে।</p>'+
 '<label>🎤 ভয়েস অডিও</label><input type="file" accept="audio/*" class="f1">'+
 '<label>🔊 বেস</label><input type="range" class="bass" min="0" max="18" value="9">'+
 '<label>🔁 ইকো</label><input type="range" class="echo" min="0" max="60" value="25">'+
 '<p class="vip-msg"></p><audio controls style="width:100%;display:none" class="player"></audio>'+
 '<button class="vip-btn prev" type="button">▶️ প্রিভিউ শুনুন (ফ্রি)</button>'+
 '<button class="vip-btn go" type="button">⬇️ স্টুডিও ভয়েস ডাউনলোড (WAV)</button>');
 var msg=msgFn(c),rendered=null;
 async function render(){
  var f=fileVal(c,".f1");if(!f){msg("আগে ভয়েস অডিও বেছে নিন 🙏");return null;}
  msg("🎙️ স্টুডিও সাউন্ড বানানো হচ্ছে…");
  var buf=await decodeAudio(f);
  var off=new OfflineAudioContext(2,buf.length+buf.sampleRate,buf.sampleRate);
  var src=off.createBufferSource();src.buffer=buf;
  var bass=off.createBiquadFilter();bass.type="lowshelf";bass.frequency.value=180;bass.gain.value=+c.querySelector(".bass").value;
  var comp=off.createDynamicsCompressor();
  var delay=off.createDelay(1);delay.delayTime.value=.22;
  var fb=off.createGain();fb.gain.value=+c.querySelector(".echo").value/100*.6;
  var wet=off.createGain();wet.gain.value=+c.querySelector(".echo").value/100*.5;
  src.connect(bass);bass.connect(comp);comp.connect(off.destination);
  comp.connect(delay);delay.connect(fb);fb.connect(delay);delay.connect(wet);wet.connect(off.destination);
  src.start();rendered=await off.startRendering();msg("✅ তৈরি! প্রিভিউ শুনে ডাউনলোড করুন।");return rendered;
 }
 c.querySelector(".prev").onclick=async function(){var r=await render();if(!r)return;var p=c.querySelector(".player");p.src=URL.createObjectURL(wavBlob(r));p.style.display="block";p.play();};
 c.querySelector(".go").onclick=async function(){var r=rendered||await render();if(!r)return;if(!gate())return;dl(wavBlob(r),"raseljoy-studio-voice.wav");msg("✅ ডাউনলোড হয়েছে!");};
 return c;
}
/* ---------- poster helpers ---------- */
function posterTool(opts){
 var c=card(opts.html+'<canvas class="vip-canvas" width="'+opts.w+'" height="'+opts.h+'"></canvas><p class="vip-msg"></p>'+
 '<button class="vip-btn prev" type="button">👁️ প্রিভিউ দেখুন (ফ্রি)</button>'+
 '<button class="vip-btn go" type="button">⬇️ ডাউনলোড করুন</button>');
 var msg=msgFn(c);
 async function draw(){try{await opts.draw(c,c.querySelector("canvas"));msg("✅ প্রিভিউ তৈরি!");return true;}catch(e){msg(e.message||"ছবি বেছে নিন 🙏");return false;}}
 c.querySelector(".prev").onclick=draw;
 c.querySelector(".go").onclick=async function(){if(await draw()){if(!gate())return;c.querySelector("canvas").toBlob(function(b){dl(b,opts.name);msg("✅ ডাউনলোড হয়েছে!");},"image/png");}};
 return c;
}
function circlePhoto(ctx,img,cx,cy,r){
 ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.clip();cover(ctx,img,cx-r,cy-r,r*2,r*2);ctx.restore();
 ctx.lineWidth=10;ctx.strokeStyle="#f5c542";ctx.shadowColor="#f5c542";ctx.shadowBlur=28;
 ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();ctx.shadowBlur=0;
}
/* ---------- 7 PK banner ---------- */
function toolPk(){
 return posterTool({w:1080,h:1350,name:"raseljoy-pk-banner.png",
 html:'<p>দুইজনের ছবি আর নাম দিন — জমকালো PK ব্যানার তৈরি হবে। মুখ অরিজিনাল থাকবে।</p>'+
 '<label>📷 বাম দিকের ছবি</label><input type="file" accept="image/*" class="f1">'+
 '<label>📷 ডান দিকের ছবি</label><input type="file" accept="image/*" class="f2">'+
 '<div class="vip-row"><div><label>নাম ১</label><input type="text" class="n1" value="Raseljoy"></div><div><label>নাম ২</label><input type="text" class="n2" value="Opponent"></div></div>'+
 '<label>📅 তারিখ / সময়</label><input type="text" class="t1" placeholder="১৩ জানুয়ারি রাত ১০টা">',
 draw:async function(c,cv){
  var f1=fileVal(c,".f1"),f2=fileVal(c,".f2");if(!f1||!f2)throw new Error("দুইটা ছবিই বেছে নিন 🙏");
  var i1=await loadImg(f1),i2=await loadImg(f2),ctx=cv.getContext("2d");
  richBg(ctx,1080,1350,"lion");
  goldText(ctx,"⚔️ BIG PK MATCH ⚔️",540,130,72);
  goldText(ctx,"👑 RASEL FAN'S GROUP",540,205,46);
  circlePhoto(ctx,i1,270,560,215);circlePhoto(ctx,i2,810,560,215);
  goldText(ctx,"VS",540,590,90,"#ff3355");
  goldText(ctx,textVal(c,".n1")||"Raseljoy",270,860,48,"#ffffff");
  goldText(ctx,textVal(c,".n2")||"Opponent",810,860,48,"#ffffff");
  if(textVal(c,".t1"))goldText(ctx,"📅 "+textVal(c,".t1"),540,1010,52);
  goldText(ctx,"সবাইকে আসার দাওয়াত রইল ❤️",540,1140,46,"#ffffff");
  goldText(ctx,"🦁 10 Lions Punishment 🦁",540,1250,44);
 }});
}
/* ---------- 8 Level poster ---------- */
function toolLevel(){
 return posterTool({w:1080,h:1920,name:"raseljoy-levelup-poster.png",
 html:'<p>ছবি, নাম আর লেভেল দিন — সোনালি লেভেল-আপ পোস্টার তৈরি হবে।</p>'+
 '<label>📷 ছবি</label><input type="file" accept="image/*" class="f1">'+
 '<label>নাম</label><input type="text" class="n1" placeholder="আপনার নাম">'+
 '<label>🏆 লেভেল</label><input type="number" class="lv" value="43" min="1" max="99">'+
 '<label>গ্রুপের নাম</label><input type="text" class="g1" value="RASEL FAN\'S GROUP">',
 draw:async function(c,cv){
  var f=fileVal(c,".f1");if(!f)throw new Error("আগে ছবি বেছে নিন 🙏");
  var img=await loadImg(f),ctx=cv.getContext("2d");
  richBg(ctx,1080,1920,"universe");
  goldText(ctx,"🎉 CONGRATULATIONS 🎉",540,190,64);
  goldText(ctx,textVal(c,".g1")||"RASEL FAN'S GROUP",540,290,54);
  circlePhoto(ctx,img,540,760,300);
  goldText(ctx,textVal(c,".n1")||"আপনার নাম",540,1230,66,"#ffffff");
  ctx.font="160px serif";ctx.textAlign="center";ctx.fillText("🏆",540,1480);
  goldText(ctx,"LEVEL "+(textVal(c,".lv")||"1")+" UP!",540,1620,84);
  goldText(ctx,"অভিনন্দন! এগিয়ে যান ❤️",540,1760,46,"#ffffff");
 }});
}
/* ---------- 9 DP maker ---------- */
function toolDp(){
 return posterTool({w:1080,h:1080,name:"raseljoy-dp-pro.png",
 html:'<p>ছবি দিন — লাইটিং বর্ডারসহ গোল DP তৈরি হবে। মুখ অরিজিনাল থাকবে।</p>'+
 '<label>📷 ছবি</label><input type="file" accept="image/*" class="f1">'+
 '<label>নাম (নিচে লেখা)</label><input type="text" class="n1" placeholder="Sumon The Legend">',
 draw:async function(c,cv){
  var f=fileVal(c,".f1");if(!f)throw new Error("আগে ছবি বেছে নিন 🙏");
  var img=await loadImg(f),ctx=cv.getContext("2d");
  richBg(ctx,1080,1080,"lion");
  for(var i=0;i<3;i++){ctx.lineWidth=8;ctx.strokeStyle=["#f5c542","#ff3355","#33ccff"][i];ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=30;ctx.beginPath();ctx.arc(540,500,400-i*26,0,7);ctx.stroke();}
  ctx.shadowBlur=0;circlePhoto(ctx,img,540,500,372);
  if(textVal(c,".n1"))goldText(ctx,"👑 "+textVal(c,".n1"),540,1010,52);
 }});
}
/* ---------- 10 Caption ---------- */
function toolCaption(){
 var c=card('<p>ভিডিওর ধরন বাছুন — ভাইরাল ক্যাপশন + হ্যাশট্যাগ তৈরি হবে।</p>'+
 '<label>🎬 ভিডিওর ধরন</label><select class="kind"><option value="dance">💜 ডুয়েট ডান্স</option><option value="pk">⚔️ PK ম্যাচ</option><option value="sad">💔 স্যাড / রোমান্টিক</option><option value="live">🔴 লাইভ</option><option value="thanks">❤️ ধন্যবাদ / সাপোর্ট</option></select>'+
 '<label>🎵 গানের নাম (থাকলে)</label><input type="text" class="song" placeholder="গানের নাম">'+
 '<label>আপনার নাম</label><input type="text" class="n1" value="Sumon The Legend">'+
 '<textarea class="out" rows="8" readonly></textarea><p class="vip-msg"></p>'+
 '<button class="vip-btn prev" type="button">✍️ ক্যাপশন বানান (ফ্রি)</button>'+
 '<button class="vip-btn go" type="button">📋 কপি করুন</button>');
 var msg=msgFn(c);
 var T={
  dance:["💜 Couple Dance 💜\nতালে তালে দুজনের ডান্স, দেখলেই মন ভালো হয়ে যাবে 🥰","💜 Couple Dance 💜\nবিটের সাথে তাল মিলিয়ে ঝাকানাকা ডান্স, পুরোটা দেখুন 🥰"],
  pk:["⚔️ BIG PK MATCH ⚔️\nরাসেল ভাইয়ের বিগ PK ম্যাচে সবাইকে আসার দাওয়াত রইল 🦁","⚔️ PK ম্যাচ ⚔️\nসবাই লাইভে এসে সাপোর্ট করুন, জয় আমাদেরই হবে ইনশাআল্লাহ ❤️"],
  sad:["💔 তুমি বলেছিলে কখনো ছেড়ে যাবে না…\nকেমন লাগলো কমেন্টে জানাবেন","💔 কষ্টের দুনিয়া 💔\nভালোবাসা মানে কষ্ট, তবুও ভালোবাসি…"],
  live:["🔴 লাইভে আছি, সবাই জয়েন করুন ❤️\nআড্ডা আর গান হবে, মিস করবেন না 🥰"],
  thanks:["❤️ সবার ভালোবাসা ও সাপোর্টের জন্য অনেক ধন্যবাদ\nআপনাদের জন্যই এগিয়ে যাচ্ছি 🥰"]};
 var H={dance:"#CoupleDance #Dance #DanceVideo #ViralDance #TrendingDance #DanceReels #Bangladesh #Raseljoy #fyp #foryou #viral",
  pk:"#PKMatch #Raseljoy #TikTokLive #Bangladesh #RaselFansGroup #fyp #foryou #viral",
  sad:"#Sad #SadVideo #কষ্টেরভিডিও #Romantic #Bangladesh #Raseljoy #fyp #foryou #viral",
  live:"#Live #TikTokLive #Raseljoy #Bangladesh #fyp #foryou",
  thanks:"#ThankYou #Support #Raseljoy #Bangladesh #fyp #foryou #viral"};
 function make(){
  var k=c.querySelector(".kind").value,arr=T[k],body=arr[Math.floor(Math.random()*arr.length)];
  var song=textVal(c,".song"),name=textVal(c,".n1")||"Sumon The Legend";
  c.querySelector(".out").value=(song?"🎵 "+song+"\n":"")+body+"\n👑 "+name+" | Raseljoy\nসবার ভালোবাসা ও সাপোর্ট চাই ❤️\nকেমন লাগলো কমেন্টে জানাবেন\n"+H[k];
  msg("✅ ক্যাপশন তৈরি!");return c.querySelector(".out").value;
 }
 c.querySelector(".prev").onclick=make;
 c.querySelector(".go").onclick=async function(){
  var t=c.querySelector(".out").value||make();
  if(!gate())return;
  try{await navigator.clipboard.writeText(t);msg("✅ কপি হয়েছে! ভিডিওতে পেস্ট করুন।");}
  catch(e){c.querySelector(".out").select();msg("লেখাটা চেপে ধরে কপি করুন 🙏");}
 };
 return c;
}
/* ---------- 11 Song cutter ---------- */
function toolCutter(){
 var c=card('<p>গান/অডিও দিন, শুরু-শেষের সেকেন্ড ঠিক করুন — ওই অংশটা কেটে রিংটোন হবে।</p>'+
 '<label>🎵 গান / অডিও</label><input type="file" accept="audio/*" class="f1">'+
 '<div class="vip-row"><div><label>▶️ শুরু (সেকেন্ড)</label><input type="number" class="s1" value="0" min="0"></div><div><label>⏹️ শেষ (সেকেন্ড)</label><input type="number" class="s2" value="30" min="1"></div></div>'+
 '<p class="vip-msg"></p><audio controls style="width:100%;display:none" class="player"></audio>'+
 '<button class="vip-btn prev" type="button">▶️ কাটা অংশ শুনুন (ফ্রি)</button>'+
 '<button class="vip-btn go" type="button">⬇️ রিংটোন ডাউনলোড (WAV)</button>');
 var msg=msgFn(c),cut=null;
 async function make(){
  var f=fileVal(c,".f1");if(!f){msg("আগে গান বেছে নিন 🙏");return null;}
  msg("🎵 গান কাটা হচ্ছে…");
  var buf=await decodeAudio(f);
  var s=Math.max(0,+c.querySelector(".s1").value||0),e=Math.min(buf.duration,+c.querySelector(".s2").value||30);
  if(e<=s){msg("শেষের সেকেন্ড শুরুর চেয়ে বেশি দিন 🙏");return null;}
  var off=new OfflineAudioContext(2,Math.ceil((e-s)*buf.sampleRate),buf.sampleRate);
  var src=off.createBufferSource();src.buffer=buf;src.connect(off.destination);src.start(0,s,e-s);
  cut=await off.startRendering();msg("✅ "+Math.round(e-s)+" সেকেন্ডের অংশ তৈরি!");return cut;
 }
 c.querySelector(".prev").onclick=async function(){var r=await make();if(!r)return;var p=c.querySelector(".player");p.src=URL.createObjectURL(wavBlob(r));p.style.display="block";p.play();};
 c.querySelector(".go").onclick=async function(){var r=cut||await make();if(!r)return;if(!gate())return;dl(wavBlob(r),"raseljoy-ringtone.wav");msg("✅ ডাউনলোড হয়েছে!");};
 return c;
}
/* ---------- 12 Birthday ---------- */
function toolBirthday(){
 return posterTool({w:1080,h:1350,name:"raseljoy-birthday-poster.png",
 html:'<p>ছবি আর নাম দিন — জন্মদিনের পোস্টার তৈরি হবে।</p>'+
 '<label>📷 ছবি</label><input type="file" accept="image/*" class="f1">'+
 '<label>নাম</label><input type="text" class="n1" placeholder="যার জন্মদিন তার নাম">'+
 '<label>🎂 শুভেচ্ছা লেখা</label><input type="text" class="t1" value="তোমার জীবন সুখ আর সফলতায় ভরে উঠুক ❤️">',
 draw:async function(c,cv){
  var f=fileVal(c,".f1");if(!f)throw new Error("আগে ছবি বেছে নিন 🙏");
  var img=await loadImg(f),ctx=cv.getContext("2d");
  richBg(ctx,1080,1350,"universe");
  ctx.font="110px serif";ctx.textAlign="center";ctx.fillText("🎂🎉🎈",540,170);
  goldText(ctx,"শুভ জন্মদিন",540,300,84);
  circlePhoto(ctx,img,540,650,260);
  goldText(ctx,textVal(c,".n1")||"আপনার নাম",540,1040,64,"#ffffff");
  goldText(ctx,textVal(c,".t1"),540,1160,38);
  goldText(ctx,"👑 Rasel Fan's Group",540,1280,40);
 }});
}

/* ---------- 14 Photo to video ---------- */
function toolPhotoVideo(){
 var c=card('<p>ছবি দিন — জুম ইফেক্টসহ ভিডিও হবে, চাইলে গানও যোগ করুন।</p>'+
 '<label>📷 ছবি</label><input type="file" accept="image/*" class="f1">'+
 '<label>🎵 গান (ইচ্ছা হলে)</label><input type="file" accept="audio/*" class="f2">'+
 '<div class="vip-row"><div><label>⏱️ কত সেকেন্ড</label><input type="number" class="dur" value="10" min="3" max="60"></div>'+
 '<div><label>🔍 জুম</label><select class="zoom"><option value="in">ভিতরে জুম</option><option value="out">বাইরে জুম</option><option value="pan">ডান-বাম নড়াচড়া</option></select></div></div>'+
 '<label>✍️ লেখা (ইচ্ছা হলে)</label><input type="text" class="t1" placeholder="ভিডিওতে লেখা">'+
 '<canvas class="vip-canvas" width="720" height="1280"></canvas><p class="vip-msg"></p>'+
 '<button class="vip-btn go" type="button">🎬 ভিডিও বানিয়ে ডাউনলোড</button>');
 var msg=msgFn(c);
 c.querySelector(".go").onclick=async function(){
  var f1=fileVal(c,".f1");if(!f1){msg("আগে ছবি বেছে নিন 🙏");return;}
  if(!gate())return;
  try{
   var img=await loadImg(f1),dur=Math.max(3,Math.min(60,+c.querySelector(".dur").value||10));
   var cv=c.querySelector("canvas"),ctx=cv.getContext("2d"),mode=c.querySelector(".zoom").value;
   var auCtx=null,stream=null,f2=fileVal(c,".f2");
   if(f2){var buf=await decodeAudio(f2);var AC=window.AudioContext||window.webkitAudioContext;auCtx=new AC();
    var src=auCtx.createBufferSource();src.buffer=buf;var dst=auCtx.createMediaStreamDestination();src.connect(dst);stream=dst.stream;src.start();}
   var out=await recordCanvas(cv,dur,function(t){
    var p=t/dur;ctx.fillStyle="#000";ctx.fillRect(0,0,720,1280);
    ctx.save();
    if(mode==="in"){var z=1+p*.25;ctx.translate(360,640);ctx.scale(z,z);ctx.translate(-360,-640);}
    else if(mode==="out"){var z2=1.25-p*.25;ctx.translate(360,640);ctx.scale(z2,z2);ctx.translate(-360,-640);}
    else ctx.translate(-40+p*80,0);
    cover(ctx,img,-60,0,840,1280);ctx.restore();
    if(textVal(c,".t1"))goldText(ctx,textVal(c,".t1"),360,1180,44,"#ffffff");
   },stream,msg);
   if(auCtx)auCtx.close();
   dl(out.blob,"raseljoy-photo-video."+out.ext);msg("✅ ভিডিও ডাউনলোড হয়েছে!");
  }catch(e){msg(e.message||"সমস্যা হয়েছে 🙏");}
 };
 return c;
}
/* ---------- 18 Merge videos ---------- */
function toolMerge(){
 var c=card('<p>২টা বা তার বেশি ভিডিও বাছুন — পরপর জোড়া লেগে একটা ভিডিও হবে। গান থাকবে প্রতিটা ভিডিওর নিজের।</p>'+
 '<label>🎥 ভিডিওগুলো (একসাথে বাছুন)</label><input type="file" accept="video/*" class="f1" multiple>'+
 '<canvas class="vip-canvas" width="720" height="1280"></canvas><p class="vip-msg"></p>'+
 '<button class="vip-btn go" type="button">🎞️ জোড়া লাগিয়ে ডাউনলোড</button>');
 var msg=msgFn(c);
 c.querySelector(".go").onclick=async function(){
  var files=[].slice.call(c.querySelector(".f1").files||[]);
  if(files.length<2){msg("কমপক্ষে ২টা ভিডিও বাছুন 🙏");return;}
  if(!gate())return;
  try{
   var vids=[];for(var i=0;i<files.length;i++)vids.push(await loadVideo(files[i]));
   var total=vids.reduce(function(a,v){return a+(v.duration||0);},0);
   if(total>120){msg("সব মিলিয়ে ২ মিনিটের বেশি হলে ফোনে ভারী হবে — ছোট ভিডিও দিন 🙏");return;}
   var cv=c.querySelector("canvas"),ctx=cv.getContext("2d");
   var AC=window.AudioContext||window.webkitAudioContext,auCtx=new AC(),dst=auCtx.createMediaStreamDestination();
   vids.forEach(function(v){try{auCtx.createMediaElementSource(v).connect(dst);}catch(e){}v.muted=false;});
   var idx=0,started=false;
   var out=await recordCanvas(cv,total,function(){
    var v=vids[idx];
    if(!started){started=true;v.play();}
    if(v.ended&&idx<vids.length-1){idx++;vids[idx].play();v=vids[idx];}
    ctx.fillStyle="#000";ctx.fillRect(0,0,720,1280);cover(ctx,v,0,0,720,1280);
   },dst.stream,msg);
   vids.forEach(function(v){v.pause();});auCtx.close();
   dl(out.blob,"raseljoy-merged-video."+out.ext);msg("✅ জোড়া লাগানো ভিডিও ডাউনলোড হয়েছে!");
  }catch(e){msg(e.message||"সমস্যা হয়েছে 🙏");}
 };
 return c;
}
/* ---------- 19 Photo HD ---------- */
function toolPhotoHd(){
 return posterTool({w:1080,h:1350,name:"raseljoy-photo-hd.png",
 html:'<p>ছবি দিন — শার্পনেস, রঙ আর আলো বাড়িয়ে বড় সাইজে HD ছবি হবে।</p>'+
 '<div class="vip-note">সত্যি কথা: খুব ঝাপসা ছবি জাদু দিয়ে পরিষ্কার হয় না — তবে আগের চেয়ে শার্প ও সুন্দর দেখাবে।</div>'+
 '<label>📷 ছবি</label><input type="file" accept="image/*" class="f1">'+
 '<label>✨ শার্পনেস</label><input type="range" class="r1" min="0" max="100" value="60">',
 draw:async function(c,cv){
  var f=fileVal(c,".f1");if(!f)throw new Error("আগে ছবি বেছে নিন 🙏");
  var img=await loadImg(f);
  var scale=Math.min(2,2048/Math.max(img.naturalWidth,img.naturalHeight));
  cv.width=Math.round(img.naturalWidth*scale);cv.height=Math.round(img.naturalHeight*scale);
  var ctx=cv.getContext("2d"),sharp=+c.querySelector(".r1").value/100;
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
  ctx.filter="contrast("+(1+sharp*.3)+") saturate("+(1+sharp*.45)+") brightness("+(1+sharp*.06)+")";
  ctx.drawImage(img,0,0,cv.width,cv.height);ctx.filter="none";
  /* sharpen convolution */
  var d=ctx.getImageData(0,0,cv.width,cv.height),src=new Uint8ClampedArray(d.data),px=d.data,W=cv.width,H=cv.height,k=sharp*.8;
  for(var y=1;y<H-1;y++)for(var x=1;x<W-1;x++){var i=(y*W+x)*4;
   for(var ch=0;ch<3;ch++){var v=src[i+ch]*(1+4*k)-k*(src[i-4+ch]+src[i+4+ch]+src[i-W*4+ch]+src[i+W*4+ch]);px[i+ch]=Math.max(0,Math.min(255,v));}}
  ctx.putImageData(d,0,0);
 }});
}
/* ---------- 20 Color grade pro ---------- */
function toolGrade(){
 var c=card('<p>ভিডিও দিন আর স্টাইল বাছুন — প্রফেশনাল কালার গ্রেড হয়ে ডাউনলোড হবে।</p>'+
 '<label>🎥 ভিডিও</label><input type="file" accept="video/*" class="f1">'+
 '<label>🎨 স্টাইল</label><select class="style"><option value="hdr">🌈 HDR (ঝকঝকে রঙ)</option><option value="cine">🎬 সিনেমাটিক</option><option value="warm">🌅 ওয়ার্ম (সোনালি)</option><option value="cool">❄️ কুল (নীলচে)</option><option value="bw">⬛ সাদা-কালো</option></select>'+
 '<canvas class="vip-canvas" width="720" height="1280"></canvas><p class="vip-msg"></p>'+
 '<button class="vip-btn go" type="button">🎨 গ্রেড করে ডাউনলোড</button>');
 var msg=msgFn(c);
 var F={hdr:"contrast(1.25) saturate(1.6) brightness(1.06)",cine:"contrast(1.2) saturate(.85) sepia(.25) brightness(.98)",
  warm:"contrast(1.1) saturate(1.35) sepia(.35) brightness(1.05)",cool:"contrast(1.12) saturate(1.1) hue-rotate(18deg) brightness(1.02)",
  bw:"grayscale(1) contrast(1.25) brightness(1.03)"};
 c.querySelector(".go").onclick=async function(){
  var f=fileVal(c,".f1");if(!f){msg("আগে ভিডিও বেছে নিন 🙏");return;}
  if(!gate())return;
  try{
   var v=await loadVideo(f),dur=Math.min(60,v.duration||15);
   var cv=c.querySelector("canvas");cv.width=1080;cv.height=1920;var ctx=cv.getContext("2d");
   var au=audioOf(v);v.muted=false;await v.play();
   var out=await recordCanvas(cv,dur,function(){
    ctx.filter=F[c.querySelector(".style").value];cover(ctx,v,0,0,1080,1920);ctx.filter="none";
   },au?au.stream:null,msg);
   v.pause();if(au)au.ctx.close();
   dl(out.blob,"raseljoy-color-grade."+out.ext);msg("✅ কালার গ্রেড ভিডিও ডাউনলোড হয়েছে!");
  }catch(e){msg(e.message||"সমস্যা হয়েছে 🙏");}
 };
 return c;
}
/* ---------- 21 Text animation ---------- */
function toolTextAnim(){
 var c=card('<p>লেখা দিন — জ্বলজ্বলে স্লাইডিং লেখার ভিডিও হবে। চাইলে পেছনে ছবিও দিন।</p>'+
 '<label>✍️ লেখা</label><textarea class="t1" rows="3" placeholder="RASEL FAN\'S GROUP"></textarea>'+
 '<label>📷 পেছনের ছবি (ইচ্ছা হলে)</label><input type="file" accept="image/*" class="f1">'+
 '<label>🎵 গান (ইচ্ছা হলে)</label><input type="file" accept="audio/*" class="f2">'+
 '<canvas class="vip-canvas" width="720" height="1280"></canvas><p class="vip-msg"></p>'+
 '<button class="vip-btn go" type="button">✍️ অ্যানিমেশন বানিয়ে ডাউনলোড</button>');
 var msg=msgFn(c);
 c.querySelector(".go").onclick=async function(){
  var lines=(textVal(c,".t1")||"RASEL FAN'S GROUP").split("\n").slice(0,4);
  if(!gate())return;
  try{
   var img=fileVal(c,".f1")?await loadImg(fileVal(c,".f1")):null;
   var cv=c.querySelector("canvas"),ctx=cv.getContext("2d");
   var auCtx=null,stream=null,f2=fileVal(c,".f2");
   if(f2){var buf=await decodeAudio(f2);var AC=window.AudioContext||window.webkitAudioContext;auCtx=new AC();
    var src=auCtx.createBufferSource();src.buffer=buf;var dst=auCtx.createMediaStreamDestination();src.connect(dst);stream=dst.stream;src.start();}
   var out=await recordCanvas(cv,8,function(t){
    if(img){ctx.globalAlpha=.55;cover(ctx,img,0,0,720,1280);ctx.globalAlpha=1;ctx.fillStyle="rgba(0,0,0,.45)";ctx.fillRect(0,0,720,1280);}
    else richBg(ctx,720,1280,"universe");
    lines.forEach(function(l,i){
     var start=i*.7,p=Math.max(0,Math.min(1,(t-start)/.8));
     var x=720-(720-360)*p*(2-p),glow=18+14*Math.sin(t*5+i);
     ctx.font="800 58px 'Noto Sans Bengali',sans-serif";ctx.textAlign="center";
     ctx.shadowColor="#f5c542";ctx.shadowBlur=glow;ctx.fillStyle=i%2?"#ffffff":"#ffd75e";
     ctx.fillText(l,x,520+i*110);ctx.shadowBlur=0;
    });
    goldText(ctx,"👑 Raseljoy",360,1180,36);
   },stream,msg);
   if(auCtx)auCtx.close();
   dl(out.blob,"raseljoy-text-animation."+out.ext);msg("✅ অ্যানিমেশন ভিডিও ডাউনলোড হয়েছে!");
  }catch(e){msg(e.message||"সমস্যা হয়েছে 🙏");}
 };
 return c;
}
/* ---------- 22 Profile banner ---------- */
function toolBanner(){
 return posterTool({w:1640,h:650,name:"raseljoy-profile-banner.png",
 html:'<p>ছবি আর নাম দিন — TikTok/Facebook প্রোফাইলের 1640×650 কভার ব্যানার হবে।</p>'+
 '<label>📷 আপনার ছবি</label><input type="file" accept="image/*" class="f1">'+
 '<label>নাম</label><input type="text" class="n1" value="Sumon The Legend">'+
 '<label>নিচের লেখা</label><input type="text" class="t1" value="RASEL FAN\'S GROUP">',
 draw:async function(c,cv){
  var f=fileVal(c,".f1");if(!f)throw new Error("আগে ছবি বেছে নিন 🙏");
  var img=await loadImg(f),ctx=cv.getContext("2d");
  richBg(ctx,1640,650,"lion");
  circlePhoto(ctx,img,330,325,240);
  ctx.textAlign="left";
  ctx.font="800 92px 'Noto Sans Bengali',sans-serif";ctx.shadowColor="#000";ctx.shadowBlur=14;ctx.fillStyle="#ffd75e";
  ctx.fillText("👑 "+(textVal(c,".n1")||"Sumon The Legend"),640,300);
  ctx.font="800 56px 'Noto Sans Bengali',sans-serif";ctx.fillStyle="#ffffff";
  ctx.fillText(textVal(c,".t1")||"RASEL FAN'S GROUP",645,400);ctx.shadowBlur=0;
 }});
}
/* ---------- 23 Gift thank-you ---------- */
function toolGift(){
 return posterTool({w:1080,h:1350,name:"raseljoy-gift-thanks.png",
 html:'<p>গিফট দেওয়া সদস্যের ছবি, নাম আর গিফটের নাম দিন — ধন্যবাদ পোস্টার হবে।</p>'+
 '<label>📷 গিফটদাতার ছবি</label><input type="file" accept="image/*" class="f1">'+
 '<label>নাম</label><input type="text" class="n1" placeholder="গিফটদাতার নাম">'+
 '<label>🎁 গিফট</label><select class="g1"><option>🦁 Lion</option><option>🌌 Universe</option><option>🚀 Rocket</option><option>🌹 Rose</option><option>🎁 Gift</option></select>'+
 '<label>কয়টা / কত কয়েন</label><input type="text" class="t1" placeholder="১০টা Lion">',
 draw:async function(c,cv){
  var f=fileVal(c,".f1");if(!f)throw new Error("আগে ছবি বেছে নিন 🙏");
  var img=await loadImg(f),ctx=cv.getContext("2d");
  richBg(ctx,1080,1350,"lion");
  goldText(ctx,"❤️ THANK YOU ❤️",540,150,76);
  goldText(ctx,"👑 RASEL FAN'S GROUP",540,235,44);
  circlePhoto(ctx,img,540,580,250);
  goldText(ctx,textVal(c,".n1")||"সাপোর্টার",540,950,62,"#ffffff");
  goldText(ctx,c.querySelector(".g1").value+(textVal(c,".t1")?" · "+textVal(c,".t1"):""),540,1060,56);
  goldText(ctx,"আপনার ভালোবাসার জন্য অনেক ধন্যবাদ 🥰",540,1190,42,"#ffffff");
 }});
}
/* ---------- 24 Voice changer ---------- */
function toolVChange(){
 var c=card('<p>ভয়েস অডিও দিন আর গলার ধরন বাছুন — বদলে যাওয়া গলার অডিও হবে।</p>'+
 '<div class="vip-note">সত্যি কথা: গভীর/চিকন গলায় কথা একটু ধীর/দ্রুতও হবে — এভাবেই ফোনে গলা বদলায়।</div>'+
 '<label>🎤 ভয়েস অডিও</label><input type="file" accept="audio/*" class="f1">'+
 '<label>🎭 গলার ধরন</label><select class="kind"><option value="deep">🦁 গভীর গলা</option><option value="chip">🐿️ চিকন গলা</option><option value="robot">🤖 রোবট গলা</option><option value="echo">🏔️ পাহাড়ি ইকো</option></select>'+
 '<p class="vip-msg"></p><audio controls style="width:100%;display:none" class="player"></audio>'+
 '<button class="vip-btn prev" type="button">▶️ প্রিভিউ শুনুন (ফ্রি)</button>'+
 '<button class="vip-btn go" type="button">⬇️ ডাউনলোড করুন (WAV)</button>');
 var msg=msgFn(c),rendered=null;
 async function render(){
  var f=fileVal(c,".f1");if(!f){msg("আগে ভয়েস অডিও বেছে নিন 🙏");return null;}
  msg("🎭 গলা বদলানো হচ্ছে…");
  var buf=await decodeAudio(f),kind=c.querySelector(".kind").value;
  var rate=kind==="deep"?.78:kind==="chip"?1.35:1;
  var off=new OfflineAudioContext(2,Math.ceil(buf.length/rate)+buf.sampleRate,buf.sampleRate);
  var src=off.createBufferSource();src.buffer=buf;src.playbackRate.value=rate;
  if(kind==="robot"){
   var g=off.createGain();g.gain.value=0;
   var osc=off.createOscillator();osc.frequency.value=55;
   var og=off.createGain();og.gain.value=.9;
   osc.connect(og);og.connect(g.gain);src.connect(g);g.connect(off.destination);osc.start();
  }else if(kind==="echo"){
   var delay=off.createDelay(1);delay.delayTime.value=.3;
   var fb=off.createGain();fb.gain.value=.45;var wet=off.createGain();wet.gain.value=.5;
   src.connect(off.destination);src.connect(delay);delay.connect(fb);fb.connect(delay);delay.connect(wet);wet.connect(off.destination);
  }else{
   var bass=off.createBiquadFilter();bass.type="lowshelf";bass.frequency.value=180;bass.gain.value=kind==="deep"?8:-4;
   src.connect(bass);bass.connect(off.destination);
  }
  src.start();rendered=await off.startRendering();msg("✅ তৈরি! প্রিভিউ শুনুন।");return rendered;
 }
 c.querySelector(".prev").onclick=async function(){var r=await render();if(!r)return;var p=c.querySelector(".player");p.src=URL.createObjectURL(wavBlob(r));p.style.display="block";p.play();};
 c.querySelector(".go").onclick=async function(){var r=rendered||await render();if(!r)return;if(!gate())return;dl(wavBlob(r),"raseljoy-voice-changer.wav");msg("✅ ডাউনলোড হয়েছে!");};
 return c;
}

var BUILD={duet:toolDuet,enhance:toolEnhance,cover:toolCover,bgchange:toolBg,sad:toolSad,voice:toolVoice,pk:toolPk,level:toolLevel,dp:toolDp,caption:toolCaption,cutter:toolCutter,birthday:toolBirthday,photovideo:toolPhotoVideo,merge:toolMerge,photohd:toolPhotoHd,grade:toolGrade,textanim:toolTextAnim,banner:toolBanner,gift:toolGift,vchange:toolVChange};
function showHome(){
 current=null;panel.innerHTML="";panel.style.display="none";grid.style.display="";hero.style.display="";
 titleEl.textContent="👑 VIP টুলস";page.scrollTop=0;
}
function openTool(t){
 current=t[0];grid.style.display="none";hero.style.display="none";panel.style.display="";panel.innerHTML="";
 titleEl.textContent=t[1]+" "+t[2];
 var h=document.createElement("h3");h.style.cssText="color:#ffd75e;font-size:22px;margin:8px 2px";h.textContent=t[1]+" "+t[2];
 panel.appendChild(h);panel.appendChild(BUILD[t[0]]());page.scrollTop=0;
}
function build(){
 if(document.getElementById("vipPage"))return;
 var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
 page=document.createElement("div");page.id="vipPage";
 page.innerHTML='<div class="vip-top"><button class="vip-back" type="button">⬅ ফিরুন</button><b id="vipTitle">👑 VIP টুলস</b></div>'+
 '<div id="vipHero" style="text-align:center;padding:18px 14px 4px"><h2 style="margin:0;color:#ffd75e;font-size:26px">👑 VIP টুলস</h2>'+
 '<p style="margin:6px 0;color:#ffe9a8">সাবস্ক্রিপশন সদস্যদের ২০টি প্রো টুল — প্রিভিউ ফ্রি, ডাউনলোড সাবস্ক্রিপশনে ❤️</p></div>'+
 '<div class="vip-grid" id="vipGrid"></div><div id="vipPanel" style="display:none"></div>';
 document.body.appendChild(page);
 panel=page.querySelector("#vipPanel");grid=page.querySelector("#vipGrid");
 hero=page.querySelector("#vipHero");titleEl=page.querySelector("#vipTitle");
 TOOLS.forEach(function(t){
  var b=document.createElement("button");b.className="vip-tool";b.type="button";
  b.innerHTML='<span class="ic">'+t[1]+'</span><span class="lb">'+esc(t[2])+'</span><span class="ds">'+esc(t[3])+'</span>';
  b.onclick=function(){openTool(t);};grid.appendChild(b);
 });
 page.querySelector(".vip-back").onclick=function(){
  if(current)showHome();
  else{page.classList.remove("open");document.body.style.overflow="";}
 };
 /* entry button inside editor grid + subscription card note */
 var tries=0,iv=setInterval(function(){
  tries++;
  var eg=document.getElementById("epGrid");
  if(eg&&!document.getElementById("vipEntry")){
   var b=document.createElement("button");b.className="ep-tool";b.type="button";b.id="vipEntry";
   b.innerHTML='<span class="ic">👑</span><span class="lb">VIP টুলস (২০টি)</span>';
   b.onclick=function(){page.classList.add("open");document.body.style.overflow="hidden";showHome();};
   var subBtn=null;
   eg.querySelectorAll(".ep-tool").forEach(function(x){if(x.textContent.indexOf("সাবস্ক্রিপশন")>=0)subBtn=x;});
   if(subBtn)eg.insertBefore(b,subBtn);else eg.appendChild(b);
  }
  var sc=document.getElementById("editorSubscription");
  if(sc&&!document.getElementById("vipSubNote")){
   var p=document.createElement("p");p.id="vipSubNote";
   p.style.cssText="border:2px solid #ffd76a;border-radius:12px;padding:10px";
   p.innerHTML="👑 <b>সাবস্ক্রিপশন কিনলেই ২০টি VIP টুল আনলক:</b> ডুয়েট মেকার প্রো, ভিডিও কোয়ালিটি বাড়ানো, ওয়াটারমার্ক ঢাকা, ব্যাকগ্রাউন্ড বদল, স্যাড ভয়েস ভিডিও, স্টুডিও ভয়েস, PK ব্যানার, লেভেল-আপ পোস্টার প্রো, DP মেকার প্রো, ক্যাপশন+হ্যাশট্যাগ, গান কাটার টুল, জন্মদিন পোস্টার, ছবি→ভিডিও প্রো, ভিডিও জোড়া লাগানো, ছবি HD, কালার গ্রেড প্রো, লেখা অ্যানিমেশন, প্রোফাইল ব্যানার মেকার, গিফট ধন্যবাদ পোস্টার, ভয়েস চেঞ্জার। এডিট পেজের <b>👑 VIP টুলস</b> আইকনে পাবেন।";
   sc.appendChild(p);
  }
  if((document.getElementById("vipEntry")&&document.getElementById("vipSubNote"))||tries>40)clearInterval(iv);
 },500);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build);else build();
window.RaselVipTools={tools:TOOLS.map(function(t){return t[0];}),hasSub:hasSub};
})();
