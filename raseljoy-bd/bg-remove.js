/* Raseljoy BD AI background remove (owner 2026-12-30).
   Free in-browser AI person segmentation (MediaPipe Selfie
   Segmentation via CDN, runs on the phone, no server cost) —
   precise person cut like remove.bg for person photos, plus many
   one-tap backgrounds, own background upload, blurred original
   background and transparent PNG download. Download keeps the
   subscription lock (subscription.js intercepts download clicks
   inside the editor page). Honest limit written in the page:
   first use downloads the AI model (internet needed), best for
   person photos; very fine hair may not be 100% perfect. */
(function(){
"use strict";
var CSS=
".bgr-card{background:linear-gradient(160deg,#1c0510,#2b0714);border:2px solid rgba(245,197,66,.55);border-radius:18px;padding:16px;color:#fff}"+
".bgr-card label{display:block;margin:12px 0 4px;font-weight:700}"+
".bgr-card input[type=file]{width:100%;box-sizing:border-box;padding:11px;border-radius:12px;border:1px solid rgba(245,197,66,.5);background:#12030a;color:#fff}"+
".bgr-card input[type=range]{width:100%}"+
".bgr-canvas{width:100%;max-width:440px;display:block;margin:10px auto;border-radius:14px;border:2px solid rgba(245,197,66,.5);background:repeating-conic-gradient(#3a3a3a 0 25%,#222 0 50%) 0 0/24px 24px}"+
".bgr-btn{display:block;width:100%;padding:14px;border:none;border-radius:14px;background:linear-gradient(90deg,#c8102e,#e8a317);color:#fff;font-weight:800;font-size:17px;cursor:pointer;margin:8px 0;text-align:center;text-decoration:none;box-sizing:border-box}"+
".bgr-btn.ghost{background:transparent;border:2px solid #f5c542;color:#ffd75e}"+
".bgr-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:8px 0}"+
".bgr-bg{height:56px;border-radius:12px;border:3px solid rgba(255,255,255,.25);cursor:pointer;color:#fff;font-size:11px;font-weight:800;text-shadow:0 1px 3px #000;padding:2px}"+
".bgr-bg.on{border-color:#f5c542;box-shadow:0 0 0 2px #f5c542}"+
".bgr-note{background:rgba(245,197,66,.12);border:1px solid rgba(245,197,66,.45);border-radius:12px;padding:10px;margin:8px 0;line-height:1.55;font-size:14px}";

var BGS=[
 {id:"transparent",label:"স্বচ্ছ",css:"repeating-conic-gradient(#444 0 25%,#222 0 50%) 0 0/16px 16px"},
 {id:"white",label:"সাদা",css:"#ffffff"},
 {id:"black",label:"কালো",css:"#000000"},
 {id:"gold",label:"সোনালি",css:"linear-gradient(135deg,#f5c542,#b8860b)"},
 {id:"redstage",label:"লাল স্টেজ",css:"linear-gradient(180deg,#7a1020,#2b0714)"},
 {id:"purple",label:"বেগুনি",css:"linear-gradient(135deg,#7b2ff7,#f107a3)"},
 {id:"sky",label:"আকাশ",css:"linear-gradient(180deg,#4facfe,#e0f7ff)"},
 {id:"nature",label:"সবুজ",css:"linear-gradient(180deg,#11998e,#38ef7d)"},
 {id:"sunset",label:"সূর্যাস্ত",css:"linear-gradient(180deg,#ff9966,#ff5e62)"},
 {id:"night",label:"রাত",css:"linear-gradient(180deg,#0f2027,#2c5364)"},
 {id:"pink",label:"গোলাপি",css:"linear-gradient(135deg,#ff9a9e,#fecfef)"},
 {id:"maroon",label:"রয়্যাল",css:"linear-gradient(135deg,#3a0d12,#8e0e2e)"},
 {id:"teal",label:"নীলচে",css:"linear-gradient(135deg,#00c9ff,#92fe9d)"},
 {id:"orange",label:"কমলা",css:"linear-gradient(135deg,#f83600,#f9d423)"},
 {id:"studio",label:"স্টুডিও",css:"radial-gradient(circle at 50% 35%,#e8e8e8,#8a8a8a)"},
 {id:"rainbow",label:"রঙধনু",css:"linear-gradient(90deg,#ff0000,#ff7f00,#ffff00,#00c853,#2979ff,#aa00ff)"},
 {id:"sparkle",label:"ঝিকমিক",css:"radial-gradient(circle at 20% 20%,#ffe98a 0 4px,transparent 5px),radial-gradient(circle at 80% 30%,#ffe98a 0 3px,transparent 4px),linear-gradient(160deg,#1a1205,#3a2a08)"},
 {id:"blur",label:"ঝাপসা আসল",css:"linear-gradient(135deg,#666,#bbb)"}
];

function grad(ctx,id,w,h){
 function lin(x0,y0,x1,y1,stops){var g=ctx.createLinearGradient(x0,y0,x1,y1);stops.forEach(function(s){g.addColorStop(s[0],s[1]);});return g;}
 switch(id){
  case "white":return "#fff"; case "black":return "#000";
  case "gold":return lin(0,0,w,h,[[0,"#ffe98a"],[.5,"#f5c542"],[1,"#9a6b00"]]);
  case "redstage":return lin(0,0,0,h,[[0,"#a3122a"],[.6,"#5c0a18"],[1,"#2b0714"]]);
  case "purple":return lin(0,0,w,h,[[0,"#7b2ff7"],[1,"#f107a3"]]);
  case "sky":return lin(0,0,0,h,[[0,"#2f80ed"],[.7,"#aee3ff"],[1,"#eaf9ff"]]);
  case "nature":return lin(0,0,0,h,[[0,"#0b6e4f"],[1,"#7be495"]]);
  case "sunset":return lin(0,0,0,h,[[0,"#ff9966"],[.6,"#ff5e62"],[1,"#7a1e4f"]]);
  case "night":return lin(0,0,0,h,[[0,"#0f2027"],[1,"#2c5364"]]);
  case "pink":return lin(0,0,w,h,[[0,"#ff9a9e"],[1,"#fecfef"]]);
  case "maroon":return lin(0,0,w,h,[[0,"#3a0d12"],[1,"#a3122a"]]);
  case "teal":return lin(0,0,w,h,[[0,"#00c9ff"],[1,"#92fe9d"]]);
  case "orange":return lin(0,0,w,h,[[0,"#f83600"],[1,"#f9d423"]]);
  case "rainbow":return lin(0,0,w,0,[[0,"#ff0000"],[.2,"#ff7f00"],[.4,"#ffee00"],[.6,"#00c853"],[.8,"#2979ff"],[1,"#aa00ff"]]);
  case "studio":var r=ctx.createRadialGradient(w/2,h*.35,10,w/2,h*.4,Math.max(w,h));r.addColorStop(0,"#f2f2f2");r.addColorStop(1,"#777");return r;
  case "sparkle":return lin(0,0,0,h,[[0,"#241a06"],[1,"#0d0a04"]]);
  default:return "#fff";
 }
}

var segPromise=null;
function loadAI(){
 if(segPromise)return segPromise;
 segPromise=new Promise(function(resolve,reject){
  function make(){
   try{
    var seg=new window.SelfieSegmentation({locateFile:function(f){
     return "https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@0.1.1675465747/"+f;}});
    seg.setOptions({modelSelection:0});
    resolve(seg);
   }catch(e){reject(e);}
  }
  if(window.SelfieSegmentation){make();return;}
  var s=document.createElement("script");
  s.src="https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@0.1.1675465747/selfie_segmentation.js";
  s.onload=make; s.onerror=function(){segPromise=null;reject(new Error("load"));};
  document.head.appendChild(s);
 });
 return segPromise;
}


/* Edge refinement + despill (owner 2026-12-30: purple halo on hair).
   1) erode the soft AI mask a couple of px so background-coloured
      fringe pixels are cut, then lightly feather;
   2) estimate the background colour from low-mask pixels and
      un-mix it from semi-transparent edge pixels;
   3) suppress background-colour spill in a band just inside the
      edge (e.g. purple light on black hair -> neutral dark).
   Face/interior pixels (full alpha, away from edge) untouched. */
function refinePixels(px,w,h,mask,thr){
 var n=w*h,i,x,y;
 var a0=new Float32Array(n),soft=.12;
 var br=0,bgc=0,bb=0,bn=0;
 for(i=0;i<n;i++){
  var m=mask[i*4]/255;
  var a=(m-(thr-soft))/(2*soft); if(a<0)a=0; if(a>1)a=1;
  a0[i]=a*a*(3-2*a);
  if(m<.08&&(i%7===0)){br+=px[i*4];bgc+=px[i*4+1];bb+=px[i*4+2];bn++;}
 }
 if(bn>0){br/=bn;bgc/=bn;bb/=bn;}else{br=bgc=bb=128;}
 function minFilter(src,r){
  var tmp=new Float32Array(n),out=new Float32Array(n);
  for(y=0;y<h;y++)for(x=0;x<w;x++){
   var mn=1;for(var dx=-r;dx<=r;dx++){var xx=x+dx;if(xx<0)xx=0;if(xx>=w)xx=w-1;
    var v=src[y*w+xx];if(v<mn)mn=v;}tmp[y*w+x]=mn;}
  for(y=0;y<h;y++)for(x=0;x<w;x++){
   var mn2=1;for(var dy=-r;dy<=r;dy++){var yy=y+dy;if(yy<0)yy=0;if(yy>=h)yy=h-1;
    var v2=tmp[yy*w+x];if(v2<mn2)mn2=v2;}out[y*w+x]=mn2;}
  return out;
 }
 var erodeR=w>900?2:1;
 var alpha=minFilter(a0,erodeR);
 /* 1px feather */
 var fe=new Float32Array(n);
 for(y=0;y<h;y++)for(x=0;x<w;x++){
  var sum=0,cnt=0;
  for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){
   var xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=w||yy>=h)continue;
   sum+=alpha[yy*w+xx];cnt++;}
  fe[y*w+x]=sum/cnt;
 }
 alpha=fe;
 var near=minFilter(alpha,erodeR+2);
 var bgLum=.299*br+.587*bgc+.114*bb;
 var spill=[Math.max(0,br-bgLum),Math.max(0,bgc-bgLum),Math.max(0,bb-bgLum)];
 var bgCol=[br,bgc,bb];
 for(i=0;i<n;i++){
  var a=alpha[i],o=i*4;
  px[o+3]=Math.round(255*a);
  if(a<=0)continue;
  if(a<.99){
   var s=(1-a)*.9,den=Math.max(a,.18);
   for(var c=0;c<3;c++){
    var un=(px[o+c]-(1-a)*bgCol[c])/den;
    if(un<0)un=0;if(un>255)un=255;
    px[o+c]=Math.round(px[o+c]*(1-s)+un*s);
   }
  }
  if(near[i]<.99){
   var ef=Math.min(1,(1-near[i])*1.6+.25);
   var lum=.299*px[o]+.587*px[o+1]+.114*px[o+2];
   for(var c2=0;c2<3;c2++){
    if(spill[c2]<=4)continue;
    var excess=Math.max(0,px[o+c2]-lum);
    var cut=.85*ef*Math.min(excess,spill[c2]*1.3);
    px[o+c2]=Math.max(0,Math.round(px[o+c2]-cut));
   }
  }
 }
 return px;
}

/* Async chunked version: yields to the browser between row slices so
   the phone screen never hangs, with edge-aware alpha (pixels whose
   colour is close to the background colour near the edge fade out)
   and stronger despill for the purple halo. token cancels stale runs. */
function yieldNow(){return new Promise(function(r){setTimeout(r,0);});}
async function refinePixelsAsync(px,w,h,mask,thr,token,onProg){
 var n=w*h,i,x,y,soft=.08;
 var a0=new Float32Array(n);
 var br=0,bgc=0,bb=0,bn=0;
 for(y=0;y<h;y++){
  for(x=0;x<w;x++){i=y*w+x;var m=mask[i*4]/255;
   var a=(m-(thr-soft))/(2*soft);if(a<0)a=0;if(a>1)a=1;
   a0[i]=a*a*(3-2*a);
   if(m<.08&&(i%5===0)){br+=px[i*4];bgc+=px[i*4+1];bb+=px[i*4+2];bn++;}}
  if(y%64===63){if(token&&token.cancelled)return null;if(onProg)onProg(Math.round(20*y/h));await yieldNow();}
 }
 if(bn>0){br/=bn;bgc/=bn;bb/=bn;}else{br=bgc=bb=128;}
 async function minFilter(src,r,base){
  var tmp=new Float32Array(n),out=new Float32Array(n);
  for(y=0;y<h;y++){for(x=0;x<w;x++){var mn=1;
    for(var dx=-r;dx<=r;dx++){var xx=x+dx;if(xx<0)xx=0;if(xx>=w)xx=w-1;
     var v=src[y*w+xx];if(v<mn)mn=v;}tmp[y*w+x]=mn;}
   if(y%64===63){if(token&&token.cancelled)return null;await yieldNow();}}
  for(y=0;y<h;y++){for(x=0;x<w;x++){var mn2=1;
    for(var dy=-r;dy<=r;dy++){var yy=y+dy;if(yy<0)yy=0;if(yy>=h)yy=h-1;
     var v2=tmp[yy*w+x];if(v2<mn2)mn2=v2;}out[y*w+x]=mn2;}
   if(y%64===63){if(token&&token.cancelled)return null;if(onProg)onProg(base+Math.round(15*y/h));await yieldNow();}}
  return out;
 }
 var erodeR=w>800?2:1;
 var alpha=await minFilter(a0,erodeR,20); if(!alpha)return null;
 var fe=new Float32Array(n);
 for(y=0;y<h;y++){for(x=0;x<w;x++){var sum=0,cnt=0;
   for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){
    var xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=w||yy>=h)continue;
    sum+=alpha[yy*w+xx];cnt++;}
   fe[y*w+x]=sum/cnt;}
  if(y%64===63){if(token&&token.cancelled)return null;await yieldNow();}}
 alpha=fe;
 var near=await minFilter(alpha,erodeR+2,55); if(!near)return null;
 var bgLum=.299*br+.587*bgc+.114*bb;
 var spill=[Math.max(0,br-bgLum),Math.max(0,bgc-bgLum),Math.max(0,bb-bgLum)];
 var bgCol=[br,bgc,bb];
 for(y=0;y<h;y++){
  for(x=0;x<w;x++){i=y*w+x;var a=alpha[i],o=i*4;
   /* edge-aware: near-edge pixel coloured like background -> fade */
   if(a>0&&near[i]<.99){
    var dr=px[o]-br,dg=px[o+1]-bgc,db=px[o+2]-bb;
    var dist=Math.sqrt(dr*dr+dg*dg+db*db);
    if(dist<70)a*=Math.max(0,(dist-18)/52);
   }
   px[o+3]=Math.round(255*a);
   if(a<=0)continue;
   if(a<.99){
    var s2=(1-a)*.95,den=Math.max(a,.15);
    for(var c=0;c<3;c++){
     var un=(px[o+c]-(1-a)*bgCol[c])/den;
     if(un<0)un=0;if(un>255)un=255;
     px[o+c]=Math.round(px[o+c]*(1-s2)+un*s2);
    }
   }
   if(near[i]<.99){
    var ef=Math.min(1,(1-near[i])*1.8+.35);
    var lum=.299*px[o]+.587*px[o+1]+.114*px[o+2];
    for(var c2=0;c2<3;c2++){
     if(spill[c2]<=4)continue;
     var excess=Math.max(0,px[o+c2]-lum);
     var cut=.9*ef*Math.min(excess,spill[c2]*1.4);
     px[o+c2]=Math.max(0,Math.round(px[o+c2]-cut));
    }
   }
  }
  if(y%48===47){if(token&&token.cancelled)return null;if(onProg)onProg(70+Math.round(30*y/h));await yieldNow();}
 }
 return px;
}

function build(){
 if(!document.getElementById("bgrStyle")){
  var st=document.createElement("style");st.id="bgrStyle";st.textContent=CSS;document.head.appendChild(st);
 }
 var card=document.createElement("div");card.className="bgr-card";
 card.innerHTML=
 '<p>📷 ছবি দিন — <b>AI দিয়ে নিখুঁতভাবে ব্যাকগ্রাউন্ড মুছে</b> যাবে (remove.bg-এর মতো), চেহারা একদম অরিজিনাল থাকবে। তারপর পছন্দের ব্যাকগ্রাউন্ডে চাপ দিলেই বসে যাবে, অথবা <b>ব্যাকগ্রাউন্ড ছাড়া স্বচ্ছ ছবি</b> ডাউনলোড করুন।</p>'+
 '<p class="bgr-note">সত্যি কথা: AI-টা আপনার ফোনেই চলে, সম্পূর্ণ ফ্রি। প্রথমবার AI মডেল ডাউনলোড হতে ইন্টারনেট লাগবে ও একটু সময় লাগতে পারে। মানুষের ছবিতে সবচেয়ে নিখুঁত হয়; খুব সরু চুলের কিনারা ১০০% নাও হতে পারে।</p>'+
 '<label>📷 আপনার ছবি</label><input type="file" accept="image/*" id="bgrFile">'+
 '<canvas class="bgr-canvas" id="bgrCanvas" width="720" height="900"></canvas>'+
 '<p id="bgrMsg" style="color:#ffe9a8;font-weight:700"></p>'+
 '<button class="bgr-btn" id="bgrMake" type="button">🪄 AI দিয়ে ব্যাকগ্রাউন্ড মুছুন</button>'+
 '<label>🎚️ কিনারা ঠিক করুন (কম/বেশি হলে বদলান)</label><input type="range" id="bgrTol" min="25" max="80" value="55">'+
 '<label>🌄 নতুন ব্যাকগ্রাউন্ড বেছে নিন (চাপ দিলেই বসবে)</label><div class="bgr-grid" id="bgrGrid"></div>'+
 '<label>🖼️ অথবা নিজের ব্যাকগ্রাউন্ড ছবি দিন</label><input type="file" accept="image/*" id="bgrOwnBg">'+
 '<a class="bgr-btn" id="bgrDl" download="raseljoy-bg-remove.png" style="display:none">⬇️ ডাউনলোড করুন</a>';
 var img=null,cutout=null,ownBg=null,currentBg="transparent",maskCanvas=null,srcCanvas=null,runToken=null,sliderTimer=null;
 function msg(t){card.querySelector("#bgrMsg").textContent=t;}
 var grid=card.querySelector("#bgrGrid");
 BGS.forEach(function(b){
  var btn=document.createElement("button");btn.type="button";btn.className="bgr-bg"+(b.id===currentBg?" on":"");
  btn.style.background=b.css;btn.textContent=b.label;btn.setAttribute("data-bg",b.id);
  btn.addEventListener("click",function(){
   currentBg=b.id;ownBg=null;
   grid.querySelectorAll(".bgr-bg").forEach(function(x){x.classList.toggle("on",x.getAttribute("data-bg")===b.id);});
   render();
  });
  grid.appendChild(btn);
 });
 function render(){
  var cv=card.querySelector("#bgrCanvas"),ctx=cv.getContext("2d");
  if(!cutout){return;}
  cv.width=cutout.width;cv.height=cutout.height;
  ctx.clearRect(0,0,cv.width,cv.height);
  if(ownBg){
   var s=Math.max(cv.width/ownBg.naturalWidth,cv.height/ownBg.naturalHeight);
   var w=ownBg.naturalWidth*s,h=ownBg.naturalHeight*s;
   ctx.drawImage(ownBg,(cv.width-w)/2,(cv.height-h)/2,w,h);
  }else if(currentBg==="blur"&&srcCanvas){
   ctx.save();try{ctx.filter="blur(18px) brightness(1.05)";}catch(e){}
   ctx.drawImage(srcCanvas,-20,-20,cv.width+40,cv.height+40);ctx.restore();
  }else if(currentBg!=="transparent"){
   ctx.fillStyle=grad(ctx,currentBg,cv.width,cv.height);ctx.fillRect(0,0,cv.width,cv.height);
   if(currentBg==="sparkle"){
    ctx.fillStyle="#ffe98a";
    for(var i=0;i<90;i++){var x=(i*137.5)%cv.width,y=(i*89.3)%cv.height,r=1+(i%3);
     ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();}
   }
   if(currentBg==="night"){
    ctx.fillStyle="#fff";
    for(var j=0;j<110;j++){ctx.globalAlpha=.4+((j*37)%60)/100;
     ctx.beginPath();ctx.arc((j*173.3)%cv.width,(j*97.7)%(cv.height*.7),1.4,0,7);ctx.fill();}
    ctx.globalAlpha=1;
   }
  }
  ctx.drawImage(cutout,0,0);
  var dl=card.querySelector("#bgrDl");
  dl.style.display="block";
  dl.textContent=currentBg==="transparent"&&!ownBg?"⬇️ ব্যাকগ্রাউন্ড ছাড়া স্বচ্ছ ছবি ডাউনলোড করুন":"⬇️ এই ব্যাকগ্রাউন্ডসহ ডাউনলোড করুন";
 }
 async function applyMask(){
  if(!srcCanvas||!maskCanvas)return;
  if(runToken)runToken.cancelled=true;
  var token={cancelled:false};runToken=token;
  var w=srcCanvas.width,h=srcCanvas.height;
  var mc=document.createElement("canvas");mc.width=w;mc.height=h;
  var mctx=mc.getContext("2d");
  mctx.imageSmoothingEnabled=true;mctx.imageSmoothingQuality="high";
  try{mctx.filter="blur(1px)";}catch(e){}
  mctx.drawImage(maskCanvas,0,0,w,h);
  var data=srcCanvas.getContext("2d").getImageData(0,0,w,h);
  var mdata=mctx.getImageData(0,0,w,h).data;
  var thr=+card.querySelector("#bgrTol").value/100;
  msg("⏳ কিনারা নিখুঁত করা হচ্ছে… 0%");
  var out=await refinePixelsAsync(data.data,w,h,mdata,thr,token,function(p){
   if(!token.cancelled)msg("⏳ কিনারা নিখুঁত করা হচ্ছে… "+p+"%");});
  if(!out||token.cancelled)return;
  cutout=document.createElement("canvas");cutout.width=w;cutout.height=h;
  cutout.getContext("2d").putImageData(data,0,0);
  render();
  msg("✅ AI দিয়ে ব্যাকগ্রাউন্ড মোছা হয়েছে! এখন ব্যাকগ্রাউন্ড বেছে নিন, অথবা স্বচ্ছ ছবি ডাউনলোড করুন।");
 }
 function colourKeyFallback(){
  /* plain-background fallback if AI cannot load */
  if(!srcCanvas)return;
  var w=srcCanvas.width,h=srcCanvas.height;
  var data=srcCanvas.getContext("2d").getImageData(0,0,w,h),px=data.data;
  function corner(x,y){var i=(y*w+x)*4;return[px[i],px[i+1],px[i+2]];}
  var cs=[corner(2,2),corner(w-3,2),corner(2,h-3),corner(w-3,h-3)],br=0,bg=0,bb=0;
  cs.forEach(function(c){br+=c[0];bg+=c[1];bb+=c[2];});br/=4;bg/=4;bb/=4;
  for(var i=0;i<px.length;i+=4){
   var dr=px[i]-br,dg=px[i+1]-bg,db=px[i+2]-bb,d=Math.sqrt(dr*dr+dg*dg+db*db);
   px[i+3]=d<55?0:(d<90?Math.round(255*(d-55)/35):255);
  }
  cutout=document.createElement("canvas");cutout.width=w;cutout.height=h;
  cutout.getContext("2d").putImageData(data,0,0);render();
  msg("AI লোড হয়নি (ইন্টারনেট দেখুন) — সাধারণ পদ্ধতিতে মোছা হয়েছে। আবার চেষ্টা করুন 🙏");
 }
 function make(){
  if(!img){msg("আগে আপনার ছবি বেছে নিন 📷");return;}
  var max=1024,scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
  var w=Math.max(2,Math.round(img.naturalWidth*scale)),h=Math.max(2,Math.round(img.naturalHeight*scale));
  srcCanvas=document.createElement("canvas");srcCanvas.width=w;srcCanvas.height=h;
  srcCanvas.getContext("2d").drawImage(img,0,0,w,h);
  msg("⏳ AI ব্যাকগ্রাউন্ড মুছছে… প্রথমবার একটু সময় লাগতে পারে, অপেক্ষা করুন 🙏");
  loadAI().then(function(seg){
   return new Promise(function(resolve,reject){
    var done=false;
    seg.onResults(function(res){
     if(done)return;done=true;
     maskCanvas=document.createElement("canvas");
     maskCanvas.width=w;maskCanvas.height=h;
     maskCanvas.getContext("2d").drawImage(res.segmentationMask,0,0,w,h);
     applyMask();resolve();
    });
    seg.send({image:srcCanvas}).catch(reject);
    setTimeout(function(){if(!done){done=true;reject(new Error("timeout"));}},60000);
   });
  }).catch(function(){colourKeyFallback();});
 }
 card.querySelector("#bgrFile").addEventListener("change",function(e){
  var f=(e.target.files||[])[0];if(!f)return;
  var im=new Image();
  im.onload=function(){img=im;cutout=null;maskCanvas=null;
   var sc=Math.min(1,1024/Math.max(im.naturalWidth,im.naturalHeight));
   var pw=Math.max(2,Math.round(im.naturalWidth*sc)),ph=Math.max(2,Math.round(im.naturalHeight*sc));
   var cv=card.querySelector("#bgrCanvas");cv.width=pw;cv.height=ph;
   cv.getContext("2d").drawImage(im,0,0,pw,ph);
   msg("⏳ ছবি তৈরি হচ্ছে…");
   setTimeout(make,60);};
  im.onerror=function(){msg("ছবিটা পড়া যায়নি, অন্য ছবি দিন 🙏");};
  im.src=URL.createObjectURL(f);
 });
 card.querySelector("#bgrOwnBg").addEventListener("change",function(e){
  var f=(e.target.files||[])[0];if(!f)return;
  var im=new Image();
  im.onload=function(){ownBg=im;currentBg="own";
   grid.querySelectorAll(".bgr-bg").forEach(function(x){x.classList.remove("on");});
   if(cutout)render();else msg("আগে ছবি দিয়ে ব্যাকগ্রাউন্ড মুছুন, তারপর নিজের ব্যাকগ্রাউন্ড বসবে।");};
  im.src=URL.createObjectURL(f);
 });
 card.querySelector("#bgrMake").addEventListener("click",make);
 card.querySelector("#bgrDl").addEventListener("click",function(e){
  e.preventDefault();
  var cv=card.querySelector("#bgrCanvas");if(!cutout)return;
  msg("⏳ ডাউনলোড তৈরি হচ্ছে…");
  cv.toBlob(function(blob){
   if(!blob){msg("ডাউনলোড তৈরি হয়নি, আবার চেষ্টা করুন 🙏");return;}
   var a=document.createElement("a");
   a.href=URL.createObjectURL(blob);a.download="raseljoy-bg-remove.png";
   document.body.appendChild(a);a.click();a.remove();
   setTimeout(function(){URL.revokeObjectURL(a.href);},4000);
   msg("✅ ডাউনলোড হয়ে গেছে!");
  },"image/png");
 });
 card.querySelector("#bgrTol").addEventListener("input",function(){
  if(!maskCanvas)return;clearTimeout(sliderTimer);
  sliderTimer=setTimeout(applyMask,280);});
 return card;
}
window.RaselBgRemove={build:build,_refine:refinePixels,_refineAsync:refinePixelsAsync};
})();
