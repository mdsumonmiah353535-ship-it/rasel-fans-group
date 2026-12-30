/* Raseljoy BD level-up poster template (owner 2026-12-30).
   Fixed design like the owner's reference poster (green/yellow,
   Congratulations brother, FOR LEVEL + big gold number, Rasel Fan's
   Group + editor pill at the bottom). The member only gives:
   DP photo, level number, level-up screenshot, score screenshot and
   editor name (a second DP for the right circle is optional).
   DP background: plain/one-colour background is colour-key removed
   in the browser and the face stays original, then the DP sits on a
   glowing gradient inside the round frame. Honest limit written in
   the page: free browser app has no AI cut for busy backgrounds.
   Poster is exactly 1080x1920 (TikTok size). Preview is free; the
   download button lives inside the editor page, so the existing
   subscription lock popup applies to it like every editor download. */
(function(){
"use strict";
var W=1080,H=1920;
/* 22 templates: 12 colour themes + 10 rich photo backgrounds
   (owner-supplied images, two treatments each). Fixed in every
   template: Congratulations brother / FOR LEVEL. Score screenshot
   optional; group name + logo editable (other groups use it too). */
var TEMPLATES=[
 {name:"১. সবুজ-হলুদ",top:"#0a7a3d",bottom:"#e8c90e"},
 {name:"২. রয়্যাল কালো-সোনালি",top:"#141414",bottom:"#3a2a05"},
 {name:"৩. নিয়ন বেগুনি",top:"#2a0a4a",bottom:"#12002e"},
 {name:"৪. লাল স্টেজ",top:"#7a0a1e",bottom:"#2e0208"},
 {name:"৫. নীল ওশান",top:"#064a7a",bottom:"#021e3a"},
 {name:"৬. এমারল্ড সবুজ",top:"#04503a",bottom:"#021f16"},
 {name:"৭. গোলাপি",top:"#8f1d5a",bottom:"#38081f"},
 {name:"৮. কমলা সূর্যাস্ত",top:"#a83c05",bottom:"#3a1202"},
 {name:"৯. সিনেমাটিক ডার্ক",top:"#1a0505",bottom:"#000000"},
 {name:"১০. সাদা-সোনালি",top:"#8a7a4a",bottom:"#f2e6c4"},
 {name:"১১. গ্যালাক্সি",top:"#120a3a",bottom:"#050214"},
 {name:"১২. টিল-সোনালি",top:"#045a5a",bottom:"#3a2f05"},
 {name:"১৩. সোনালি গাড়ি",bg:1,dark:.42},
 {name:"১৪. চাঁদ নিয়ন A",bg:2,dark:.30},
 {name:"১৫. নিয়ন M",bg:3,dark:.30},
 {name:"১৬. রঙিন সমুদ্র",bg:4,dark:.28},
 {name:"১৭. সোনালি শহর",bg:5,dark:.40},
 {name:"১৮. সোনালি গাড়ি ডার্ক",bg:1,dark:.62},
 {name:"১৯. চাঁদ নিয়ন উজ্জ্বল",bg:2,dark:.12},
 {name:"২০. নিয়ন M বেগুনি",bg:3,dark:.45,tint:"rgba(90,0,160,.35)"},
 {name:"২১. সমুদ্র গোলাপি",bg:4,dark:.12,tint:"rgba(255,60,160,.22)"},
 {name:"২২. সোনালি শহর ডার্ক",bg:5,dark:.62}
];
var bgCache={};
var bgScriptLoading=null;
function loadBg(n,cb){
 if(bgCache[n]){cb(bgCache[n]);return;}
 function use(){
  var src=(window.RaselLevelUpBg||{})[n];
  if(!src){cb(null);return;}
  var im=new Image();
  im.onload=function(){bgCache[n]=im;cb(im);};
  im.onerror=function(){cb(null);};
  im.src=src;
 }
 if(window.RaselLevelUpBg){use();return;}
 if(!bgScriptLoading){
  bgScriptLoading=[];
  var sc=document.createElement("script");
  sc.src="levelup-bg.js?v=1";
  sc.onload=function(){var q=bgScriptLoading;bgScriptLoading=null;q.forEach(function(f){f();});};
  sc.onerror=function(){var q=bgScriptLoading;bgScriptLoading=null;q.forEach(function(f){f();});};
  document.head.appendChild(sc);
 }
 bgScriptLoading.push(use);
}
var CSS=
".lu-card{background:linear-gradient(160deg,#1c0510,#2b0714);border:2px solid rgba(245,197,66,.55);border-radius:18px;padding:16px;color:#fff}"+
".lu-card label{display:block;margin:12px 0 4px;font-weight:700}"+
".lu-card input[type=file],.lu-card input[type=text],.lu-card input[type=number]{width:100%;box-sizing:border-box;padding:11px;border-radius:12px;border:1px solid rgba(245,197,66,.5);background:#12030a;color:#fff;font-size:16px}"+
".lu-card input[type=range]{width:100%}"+
".lu-canvas{width:100%;max-width:400px;display:block;margin:12px auto;border-radius:14px;border:2px solid rgba(245,197,66,.6)}"+
".lu-msg{color:#ffe9a8;font-weight:600;line-height:1.6}"+
".lu-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:10px 0}"+
".lu-tpl{border:3px solid rgba(245,197,66,.35);border-radius:12px;overflow:hidden;background:#000;cursor:pointer;padding:0;color:#fff}"+
".lu-tpl.sel{border-color:#ffd21c;box-shadow:0 0 14px rgba(255,210,28,.8)}"+
".lu-tpl canvas{width:100%;display:block}"+
".lu-tpl span{display:block;font-size:12px;font-weight:700;padding:5px 2px;background:rgba(0,0,0,.75)}";

function roundRect(ctx,x,y,w,h,r){
 ctx.beginPath();
 ctx.moveTo(x+r,y);
 ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
 ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r);
 ctx.closePath();
}
function coverDraw(ctx,img,x,y,w,h){
 var s=Math.max(w/img.naturalWidth,h/img.naturalHeight);
 var dw=img.naturalWidth*s,dh=img.naturalHeight*s;
 ctx.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
}
/* Colour-key background removal for a DP photo (plain background).
   Returns a canvas; falls back to the original photo if removal
   would erase almost everything (busy background). */
function cutDp(img,tol){
 var max=640;
 var s=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
 var w=Math.max(2,Math.round(img.naturalWidth*s)),h=Math.max(2,Math.round(img.naturalHeight*s));
 var c=document.createElement("canvas"); c.width=w; c.height=h;
 var ctx=c.getContext("2d"); ctx.drawImage(img,0,0,w,h);
 var data;
 try{data=ctx.getImageData(0,0,w,h);}catch(e){return c;}
 var px=data.data;
 function corner(x,y){var i=(y*w+x)*4;return [px[i],px[i+1],px[i+2]];}
 var cs=[corner(2,2),corner(w-3,2),corner(2,h-3),corner(w-3,h-3)];
 var br=0,bg=0,bb=0; cs.forEach(function(v){br+=v[0];bg+=v[1];bb+=v[2];});
 br/=4;bg/=4;bb/=4;
 var soft=34,cleared=0,total=w*h;
 for(var i=0;i<px.length;i+=4){
  var dr=px[i]-br,dg=px[i+1]-bg,db=px[i+2]-bb;
  var dist=Math.sqrt(dr*dr+dg*dg+db*db);
  if(dist<tol){px[i+3]=0;cleared++;}
  else if(dist<tol+soft)px[i+3]=Math.round(255*(dist-tol)/soft);
 }
 if(cleared/total>0.88){ /* busy background: keep original photo */
  var c2=document.createElement("canvas"); c2.width=w; c2.height=h;
  c2.getContext("2d").drawImage(img,0,0,w,h); return c2;
 }
 ctx.putImageData(data,0,0);
 return c;
}
function drawDpCircle(ctx,img,tol,cx,cy,r,ringA,ringB,fallbackText){
 ctx.save();
 /* glow ring */
 var grad=ctx.createLinearGradient(cx-r,cy-r,cx+r,cy+r);
 grad.addColorStop(0,ringA); grad.addColorStop(1,ringB);
 ctx.beginPath(); ctx.arc(cx,cy,r+10,0,Math.PI*2);
 ctx.shadowColor=ringB; ctx.shadowBlur=45;
 ctx.lineWidth=16; ctx.strokeStyle=grad; ctx.stroke();
 ctx.shadowBlur=0;
 /* backdrop inside circle */
 ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.clip();
 var bg=ctx.createRadialGradient(cx,cy-r*0.4,40,cx,cy,r*1.25);
 bg.addColorStop(0,"#3a4a8f"); bg.addColorStop(0.55,"#1b2350"); bg.addColorStop(1,"#070b24");
 ctx.fillStyle=bg; ctx.fillRect(cx-r,cy-r,r*2,r*2);
 if(img){
  var cut=cutDp(img,tol);
  var s=Math.max((r*2)/cut.width,(r*2)/cut.height);
  var dw=cut.width*s,dh=cut.height*s;
  ctx.drawImage(cut,cx-dw/2,cy-dh/2,dw,dh);
 }else{
  ctx.fillStyle="#ffd75e"; ctx.textAlign="center"; ctx.textBaseline="middle";
  ctx.font="900 120px 'Arial Black',Arial,sans-serif";
  ctx.fillText(fallbackText||"★",cx,cy-30);
  ctx.font="700 44px Arial,sans-serif"; ctx.fillStyle="#fff";
  ctx.fillText("DP",cx,cy+70);
 }
 ctx.restore();
}
function drawShotBar(ctx,img,x,y,w,h,border,placeholder){
 ctx.save();
 ctx.shadowColor="rgba(0,0,0,.45)"; ctx.shadowBlur=18; ctx.shadowOffsetY=8;
 roundRect(ctx,x,y,w,h,42);
 ctx.fillStyle="#ffffff"; ctx.fill();
 ctx.shadowBlur=0; ctx.shadowOffsetY=0;
 ctx.save(); roundRect(ctx,x,y,w,h,42); ctx.clip();
 if(img)coverDraw(ctx,img,x,y,w,h);
 else{
  var g=ctx.createLinearGradient(x,y,x+w,y);
  g.addColorStop(0,"#4b3bbf"); g.addColorStop(1,"#7a2ea0");
  ctx.fillStyle=g; ctx.fillRect(x,y,w,h);
  ctx.fillStyle="#fff"; ctx.textAlign="center"; ctx.textBaseline="middle";
  ctx.font="700 46px Arial,sans-serif";
  ctx.fillText(placeholder,x+w/2,y+h/2);
 }
 ctx.restore();
 roundRect(ctx,x,y,w,h,42);
 ctx.lineWidth=10; ctx.strokeStyle=border; ctx.stroke();
 ctx.restore();
}
function drawPoster(ctx,st){
 var tpl=TEMPLATES[st.tpl||0]||TEMPLATES[0];
 if(tpl.bg&&st.bgImg){
  coverDraw(ctx,st.bgImg,0,0,W,H);
  ctx.fillStyle="rgba(0,0,0,"+(tpl.dark||.35)+")"; ctx.fillRect(0,0,W,H);
  if(tpl.tint){ctx.fillStyle=tpl.tint;ctx.fillRect(0,0,W,H);}
  var vg=ctx.createLinearGradient(0,0,0,H);
  vg.addColorStop(0,"rgba(0,0,0,.25)"); vg.addColorStop(.5,"rgba(0,0,0,0)"); vg.addColorStop(1,"rgba(0,0,0,.45)");
  ctx.fillStyle=vg; ctx.fillRect(0,0,W,H);
 }else{
  ctx.fillStyle=tpl.top; ctx.fillRect(0,0,W,1060);
  var gg=ctx.createLinearGradient(0,0,0,1060);
  gg.addColorStop(0,"rgba(255,255,255,.14)"); gg.addColorStop(1,"rgba(0,0,0,.22)");
  ctx.fillStyle=gg; ctx.fillRect(0,0,W,1060);
  ctx.fillStyle=tpl.bottom; ctx.fillRect(0,1060,W,H-1060);
  var yg=ctx.createLinearGradient(0,1060,0,H);
  yg.addColorStop(0,"rgba(255,255,255,.10)"); yg.addColorStop(1,"rgba(120,80,0,.25)");
  ctx.fillStyle=yg; ctx.fillRect(0,1060,W,H-1060);
 }
 /* texture dots */
 ctx.fillStyle="rgba(0,0,0,.07)";
 for(var i=0;i<900;i++){
  var dx=(i*137)%W,dy=(i*251)%H;
  ctx.fillRect(dx,dy,4,4);
 }
 /* diagonal stripes (colour themes only; photo bg stays clean) */
 if(!tpl.bg){ctx.save(); ctx.translate(W/2,1010); ctx.rotate(-0.32);
 var cols=["#e64b12","#f07d12","#c8102e","#e64b12","#f5a312"];
 for(var k=0;k<cols.length;k++){
  ctx.fillStyle=cols[k];
  ctx.fillRect(-900,-120+k*52,1800,30);
 }
 ctx.restore();}

 /* DP circles */
 drawDpCircle(ctx,st.dp,st.tol,272,302,192,"#ff4fa3","#ffd75e","★");
 drawDpCircle(ctx,st.dp2,st.tol,800,302,245,"#19e3d2","#19b8ff","Lv "+st.level); /* level-up person DP bigger (owner) */

 /* Congratulations, multicolour letters */
 var word="Congratulations";
 var palette=["#ffc21c","#ff7a1a","#3fa9f5","#ff4f6d","#7ac74f","#ff9f1c","#4fc3f7","#ef476f","#ffd166","#06d6a0","#f78c6b","#ffd21c","#ff5d8f","#ffa62b"];
 ctx.textBaseline="middle";
 ctx.font="900 138px 'Arial Black',Arial,sans-serif";
 var widths=[],total=0;
 for(var a=0;a<word.length;a++){var ww=ctx.measureText(word[a]).width*0.92;widths.push(ww);total+=ww;}
 var scale=Math.min(1,1010/total);
 ctx.save(); ctx.translate(W/2,668); ctx.scale(scale,scale);
 var cx=-total/2;
 ctx.textAlign="left";
 for(var b=0;b<word.length;b++){
  ctx.save(); ctx.translate(cx+widths[b]/2,(b%2?8:-8)); ctx.rotate(b%2?0.045:-0.045);
  ctx.lineWidth=14; ctx.strokeStyle="rgba(20,20,20,.85)"; ctx.textAlign="center";
  ctx.strokeText(word[b],0,0);
  ctx.fillStyle=palette[b%palette.length];
  ctx.fillText(word[b],0,0);
  ctx.restore();
  cx+=widths[b];
 }
 ctx.restore();

 /* brother pill */
 ctx.save();
 roundRect(ctx,W/2-190,742,380,86,28);
 ctx.fillStyle="rgba(0,0,0,.55)"; ctx.fill();
 ctx.fillStyle="#fff"; ctx.textAlign="center"; ctx.textBaseline="middle";
 ctx.font="900 64px 'Arial Black',Arial,sans-serif";
 ctx.fillText("brother",W/2,788);
 ctx.restore();

 /* FOR LEVEL + big gold number */
 ctx.textAlign="left"; ctx.textBaseline="middle";
 ctx.font="900 76px 'Arial Black',Arial,sans-serif";
 ctx.lineWidth=10; ctx.strokeStyle="rgba(0,0,0,.35)";
 ctx.strokeText("FOR LEVEL",64,952);
 ctx.fillStyle="#ffb3ab"; ctx.fillText("FOR LEVEL",64,952);
 var lvl=String(st.level||"");
 ctx.font="900 300px 'Arial Black',Arial,sans-serif";
 var lw=ctx.measureText(lvl).width;
 var ls=Math.min(1,470/Math.max(lw,1));
 ctx.save(); ctx.translate(1016,950); ctx.scale(ls,ls); ctx.textAlign="right";
 var gold=ctx.createLinearGradient(0,-160,0,160);
 gold.addColorStop(0,"#fff3b0"); gold.addColorStop(0.35,"#ffd21c");
 gold.addColorStop(0.65,"#e8a317"); gold.addColorStop(1,"#9a6408");
 ctx.shadowColor="rgba(0,0,0,.5)"; ctx.shadowBlur=16; ctx.shadowOffsetY=10;
 ctx.lineWidth=16; ctx.strokeStyle="#7a4d05"; ctx.strokeText(lvl,0,0);
 ctx.shadowBlur=0; ctx.shadowOffsetY=0;
 ctx.fillStyle=gold; ctx.fillText(lvl,0,0);
 ctx.restore();

 /* screenshots */
 drawShotBar(ctx,st.levelShot,56,1108,968,158,"#2e9e4f","⬆ reached gifter Lv."+st.level+" 💎");
 if(st.scoreShot)drawShotBar(ctx,st.scoreShot,28,1318,1024,158,"#19c8d8","");

 /* bottom: group logo + name + editor pill */
 ctx.save();
 ctx.beginPath(); ctx.arc(198,1692,154,0,Math.PI*2);
 ctx.lineWidth=14; ctx.strokeStyle="#ffffff";
 ctx.shadowColor="rgba(0,0,0,.45)"; ctx.shadowBlur=20; ctx.stroke();
 ctx.shadowBlur=0;
 ctx.beginPath(); ctx.arc(198,1692,146,0,Math.PI*2); ctx.clip();
 if(st.logo)coverDraw(ctx,st.logo,52,1546,292,292);
 else{
  ctx.fillStyle="#7a1020"; ctx.fillRect(52,1546,292,292);
  ctx.fillStyle="#ffd75e"; ctx.textAlign="center"; ctx.textBaseline="middle";
  ctx.font="900 62px 'Arial Black',Arial,sans-serif";
  ctx.fillText("RFG",198,1692);
 }
 ctx.restore();

 ctx.textAlign="left"; ctx.textBaseline="middle";
 ctx.font="900 86px 'Arial Black',Arial,sans-serif";
 var name=st.group||"Rasel Fan's Group";
 var nw=ctx.measureText(name).width;
 var ns=Math.min(1,680/Math.max(nw,1));
 ctx.save(); ctx.translate(384,1648); ctx.scale(ns,ns);
 ctx.lineWidth=16; ctx.strokeStyle="#111"; ctx.strokeText(name,0,0);
 ctx.fillStyle="#ffd21c"; ctx.fillText(name,0,0);
 ctx.restore();

 var editor=(st.editor||"RJF SUMON").toUpperCase();
 roundRect(ctx,540,1746,486,96,48);
 ctx.fillStyle="#111"; ctx.fill();
 ctx.beginPath(); ctx.arc(596,1794,40,0,Math.PI*2);
 ctx.fillStyle="#ffd21c"; ctx.fill();
 ctx.font="44px Arial,sans-serif"; ctx.textAlign="center";
 ctx.fillText("📷",596,1798);
 ctx.font="900 52px 'Arial Black',Arial,sans-serif";
 var ew=ctx.measureText(editor).width;
 var es=Math.min(1,352/Math.max(ew,1));
 ctx.save(); ctx.translate(652,1796); ctx.scale(es,es); ctx.textAlign="left";
 ctx.fillStyle="#ffd75e"; ctx.fillText(editor,0,0);
 ctx.restore();
}

function loadImg(file,cb){
 if(!file){cb(null);return;}
 var im=new Image();
 im.onload=function(){cb(im);};
 im.onerror=function(){cb(null);};
 im.src=URL.createObjectURL(file);
}

function build(){
 var card=document.createElement("div"); card.className="lu-card";
 card.innerHTML=
 '<style>'+CSS+'</style>'+
 '<p>নিচের তথ্যগুলো দিন — বাকি ডিজাইন <b>ঠিক এইভাবেই</b> থাকবে, পোস্টার হবে <b>1080×1920 (TikTok সাইজ)</b>। DP-র পেছনের এক রঙের ব্যাকগ্রাউন্ড নিজে নিজে মুছে সুন্দর করে গোল ফ্রেমে বসবে, চেহারা অরিজিনাল থাকবে।</p>'+
 '<label>🎨 টেমপ্লেট বেছে নিন (২২টা ডিজাইন — যেটা দিয়ে বানাতে চান সেটায় চাপ দিন)</label><div class="lu-grid" id="luGrid"></div>'+
 '<p class="lu-msg">সত্যি কথা: ফ্রি ব্রাউজার অ্যাপে AI দিয়ে ব্যস্ত/রঙিন ব্যাকগ্রাউন্ড কাটা যায় না — এক রঙের ব্যাকগ্রাউন্ডের DP-তে সবচেয়ে সুন্দর হবে।</p>'+
 '<label>📷 ১. DP ছবি (বামের গোল ফ্রেমে)</label><input type="file" accept="image/*" id="luDp">'+
 '<label>📷 ২. যার লেভেল আপ, তার DP ছবি (ডানের গোল ফ্রেমে, না দিলে লেভেল নম্বর বসবে)</label><input type="file" accept="image/*" id="luDp2">'+
 '<label>🔢 ৩. লেভেল নম্বর</label><input type="number" id="luLevel" min="1" max="99" value="26">'+
 '<label>🖼️ ৪. লেভেল আপের স্ক্রিনশট (reached gifter লেখা বারটা)</label><input type="file" accept="image/*" id="luLevelShot">'+
 '<label>🖼️ ৫. স্কোরের স্ক্রিনশট (অপশনাল — না দিলে ওই জায়গায় ব্যাকগ্রাউন্ডই দেখাবে)</label><input type="file" accept="image/*" id="luScoreShot">'+
 '<label>👥 ৭. গ্রুপের নাম (অন্য গ্রুপ নিজেদের নাম বসাতে পারবে)</label><input type="text" id="luGroup" value="Rasel Fan\'s Group" maxlength="32">'+
 '<label>🖼️ ৮. গ্রুপের লোগো (অপশনাল — না দিলে আগের লোগো থাকবে)</label><input type="file" accept="image/*" id="luLogo">'+
 '<label>✍️ ৬. এডিটরের নাম</label><input type="text" id="luEditor" value="RJF SUMON" maxlength="24">'+
 '<label>🎚️ DP ব্যাকগ্রাউন্ড কতটা মুছবে</label><input type="range" id="luTol" min="10" max="140" value="55">'+
 '<canvas class="lu-canvas" id="luCanvas" width="'+W+'" height="'+H+'"></canvas>'+
 '<p class="lu-msg" id="luMsg"></p>'+
 '<button class="ep-btn" id="luDl" type="button">⬇️ পোস্টার ডাউনলোড করুন (1080×1920)</button>';
 var st={dp:null,dp2:null,levelShot:null,scoreShot:null,logo:null,level:"26",editor:"RJF SUMON",tol:55,tpl:0,bgImg:null,group:"Rasel Fan's Group"};
 var cv=card.querySelector("#luCanvas");
 function redraw(){
  st.level=card.querySelector("#luLevel").value||"";
  st.editor=card.querySelector("#luEditor").value.trim();
  st.tol=+card.querySelector("#luTol").value;
  st.group=card.querySelector("#luGroup").value.trim();
  drawPoster(cv.getContext("2d"),st);
 }
 function bind(id,key){
  card.querySelector(id).addEventListener("change",function(e){
   loadImg((e.target.files||[])[0],function(im){st[key]=im;redraw();});
  });
 }
 bind("#luDp","dp"); bind("#luDp2","dp2");
 bind("#luLevelShot","levelShot"); bind("#luScoreShot","scoreShot"); bind("#luLogo","logo");
 ["#luLevel","#luEditor","#luTol","#luGroup"].forEach(function(id){
  card.querySelector(id).addEventListener("input",redraw);
 });
 /* template gallery thumbnails */
 var grid=card.querySelector("#luGrid");
 TEMPLATES.forEach(function(t,i){
  var b=document.createElement("button"); b.type="button";
  b.className="lu-tpl"+(i===0?" sel":"");
  var tc=document.createElement("canvas"); tc.width=216; tc.height=384;
  var tx=tc.getContext("2d");
  function paint(img){
   if(img)coverDraw(tx,img,0,0,216,384);
   else{tx.fillStyle=t.top;tx.fillRect(0,0,216,212);tx.fillStyle=t.bottom;tx.fillRect(0,212,216,172);}
   tx.fillStyle="rgba(0,0,0,.35)";tx.fillRect(0,120,216,90);
   tx.fillStyle="#ffd21c";tx.textAlign="center";tx.font="900 25px Arial,sans-serif";
   tx.fillText("Congratulations",108,158);
   tx.fillStyle="#fff";tx.font="700 19px Arial,sans-serif";
   tx.fillText("brother · Lv.26",108,188);
  }
  paint(null);
  if(t.bg)loadBg(t.bg,function(img){if(img)paint(img);});
  b.appendChild(tc);
  var sp=document.createElement("span"); sp.textContent=t.name; b.appendChild(sp);
  b.addEventListener("click",function(){
   st.tpl=i; st.bgImg=null;
   grid.querySelectorAll(".lu-tpl").forEach(function(x){x.classList.remove("sel");});
   b.classList.add("sel");
   if(t.bg)loadBg(t.bg,function(img){st.bgImg=img;redraw();});
   redraw();
  });
  grid.appendChild(b);
 });
 var logo=new Image();
 logo.onload=function(){st.logo=logo;redraw();};
 logo.onerror=function(){redraw();};
 logo.src="group-logo.jpg";
 redraw();
 card.querySelector("#luDl").addEventListener("click",function(){
  redraw();
  var msg=card.querySelector("#luMsg");
  if(cv.toBlob){
   cv.toBlob(function(blob){
    if(!blob){msg.textContent="ডাউনলোড হয়নি, আবার চাপ দিন 🙏";return;}
    var a=document.createElement("a");
    a.href=URL.createObjectURL(blob);
    a.download="raseljoy-levelup-"+(st.level||"poster")+".png";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){URL.revokeObjectURL(a.href);},4000);
    msg.textContent="✅ পোস্টার ডাউনলোড হয়েছে (1080×1920)।";
   },"image/png");
  }else{
   var a2=document.createElement("a");
   a2.href=cv.toDataURL("image/png");
   a2.download="raseljoy-levelup-"+(st.level||"poster")+".png";
   document.body.appendChild(a2); a2.click(); a2.remove();
  }
 });
 return card;
}
window.RaselLevelUpPoster={build:build};
})();
