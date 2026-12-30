/* Raseljoy BD "ফলোয়ার ও লাইক ডান পোস্টার" (owner 2026-12-31).
   Cinematic congratulations poster like the owner's reference:
   10 rich backgrounds (golden car, historic palace, moon neon,
   historic fort, neon letter, royal house, sea, bridge night,
   golden city, waterfall). Everything is typed by the member from
   the person's profile: Bangla name, English name, @id, milestone
   (Likes or Followers + number), Following/Followers/Likes counts
   shown like a TikTok profile card, thanks text, editor name,
   group name + logo (other groups can use it too), 3 DP photos.
   Poster exactly 1080x1920 (TikTok size). Preview free; download
   button is inside the editor page so the subscription lock popup
   applies like every editor download. */
(function(){
"use strict";
var W=1080,H=1920;
var TEMPLATES=[
 {name:"১. সোনালি গাড়ি",bg:1,dark:.45,accent:"#ffd21c"},
 {name:"২. ঐতিহাসিক প্রাসাদ",scene:"palace",top:"#1a0b2e",bottom:"#3a1408",accent:"#ff4fd8"},
 {name:"৩. চাঁদ নিয়ন",bg:2,dark:.32,accent:"#19e3d2"},
 {name:"৪. ঐতিহাসিক দুর্গ",scene:"fort",top:"#0b1e3a",bottom:"#2e1a05",accent:"#ffb020"},
 {name:"৫. নিয়ন লেটার",bg:3,dark:.32,accent:"#19b8ff"},
 {name:"৬. রাজকীয় বাড়ি",scene:"house",top:"#2e0b1e",bottom:"#12041f",accent:"#ffd75e"},
 {name:"৭. সমুদ্র পর্যটন",bg:4,dark:.25,accent:"#ff5d8f"},
 {name:"৮. সেতু রাত",scene:"bridge",top:"#04122e",bottom:"#0a2a3a",accent:"#19e3d2"},
 {name:"৯. সোনালি শহর",bg:5,dark:.42,accent:"#ffd21c"},
 {name:"১০. ঝরনা প্রকৃতি",scene:"waterfall",top:"#043a2e",bottom:"#021f2e",accent:"#7ac74f"}
];
var bgCache={},bgLoading=null;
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
 if(!bgLoading){
  bgLoading=[];
  var sc=document.createElement("script");
  sc.src="levelup-bg.js?v=1";
  sc.onload=sc.onerror=function(){var q=bgLoading;bgLoading=null;q.forEach(function(f){f();});};
  document.head.appendChild(sc);
 }
 bgLoading.push(use);
}
var CSS=
".cg-card{background:linear-gradient(160deg,#1c0510,#2b0714);border:2px solid rgba(245,197,66,.55);border-radius:18px;padding:16px;color:#fff}"+
".cg-card label{display:block;margin:12px 0 4px;font-weight:700}"+
".cg-card input,.cg-card select{width:100%;box-sizing:border-box;padding:11px;border-radius:12px;border:1px solid rgba(245,197,66,.5);background:#12030a;color:#fff;font-size:16px}"+
".cg-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}"+
".cg-canvas{width:100%;max-width:400px;display:block;margin:12px auto;border-radius:14px;border:2px solid rgba(245,197,66,.6)}"+
".cg-msg{color:#ffe9a8;font-weight:600;line-height:1.6}"+
".cg-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:10px 0}"+
".cg-tpl{border:3px solid rgba(245,197,66,.35);border-radius:12px;overflow:hidden;background:#000;cursor:pointer;padding:0;color:#fff}"+
".cg-tpl.sel{border-color:#ffd21c;box-shadow:0 0 14px rgba(255,210,28,.8)}"+
".cg-tpl canvas{width:100%;display:block}"+
".cg-tpl span{display:block;font-size:12px;font-weight:700;padding:5px 2px;background:rgba(0,0,0,.75)}";
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function cover(ctx,img,x,y,w,h){var s=Math.max(w/img.naturalWidth,h/img.naturalHeight);var dw=img.naturalWidth*s,dh=img.naturalHeight*s;ctx.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);}
function fitText(ctx,text,maxW,base,weight,family){
 var size=base;
 ctx.font=weight+" "+size+"px "+family;
 while(ctx.measureText(text).width>maxW&&size>20){size-=4;ctx.font=weight+" "+size+"px "+family;}
 return size;
}
function stars(ctx,n,seed){
 ctx.fillStyle="rgba(255,255,255,.75)";
 for(var i=0;i<n;i++){var x=(i*173+seed*57)%W,y=(i*269+seed*91)%1100;ctx.beginPath();ctx.arc(x,y,i%5===0?3:1.8,0,Math.PI*2);ctx.fill();}
}
function silhouette(ctx,scene){
 ctx.save();ctx.fillStyle="rgba(5,5,18,.72)";
 if(scene==="palace"||scene==="fort"){
  ctx.fillRect(60,760,960,420);
  [90,330,640,880].forEach(function(x){ctx.fillRect(x,560,110,620);ctx.beginPath();ctx.moveTo(x-18,560);ctx.lineTo(x+55,430);ctx.lineTo(x+128,560);ctx.closePath();ctx.fill();});
  ctx.beginPath();ctx.arc(540,760,190,Math.PI,0);ctx.fill();
  ctx.fillRect(528,500,24,90);
  ctx.fillStyle="rgba(255,210,90,.95)";
  for(var i=0;i<26;i++)ctx.fillRect(110+(i%9)*104,820+Math.floor(i/9)*120,34,52);
 }else if(scene==="house"){
  ctx.fillRect(180,820,720,380);
  ctx.beginPath();ctx.moveTo(130,830);ctx.lineTo(540,560);ctx.lineTo(950,830);ctx.closePath();ctx.fill();
  ctx.fillRect(470,980,140,220);
  ctx.fillStyle="rgba(255,220,120,.95)";
  [260,660].forEach(function(x){ctx.fillRect(x,900,110,110);ctx.fillRect(x,1060,110,90);});
 }else if(scene==="bridge"){
  ctx.fillRect(0,1080,W,60);
  [180,850].forEach(function(x){ctx.fillRect(x,560,44,560);});
  ctx.strokeStyle="rgba(25,227,210,.9)";ctx.lineWidth=10;
  ctx.beginPath();ctx.moveTo(0,1080);ctx.quadraticCurveTo(540,620,W,1080);ctx.stroke();
  ctx.lineWidth=4;
  for(var j=0;j<=10;j++){var bx=j*108;ctx.beginPath();ctx.moveTo(bx,1080);ctx.lineTo(bx,1080-Math.sin(j/10*Math.PI)*300);ctx.stroke();}
  ctx.fillStyle="rgba(255,255,255,.9)";ctx.beginPath();ctx.arc(880,240,78,0,Math.PI*2);ctx.fill();
 }else if(scene==="waterfall"){
  ctx.beginPath();ctx.moveTo(0,1920);ctx.lineTo(0,700);ctx.lineTo(360,520);ctx.lineTo(430,1920);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(W,1920);ctx.lineTo(W,700);ctx.lineTo(720,520);ctx.lineTo(650,1920);ctx.closePath();ctx.fill();
  var g=ctx.createLinearGradient(430,0,650,0);
  g.addColorStop(0,"rgba(120,220,255,.25)");g.addColorStop(.5,"rgba(230,250,255,.95)");g.addColorStop(1,"rgba(120,220,255,.25)");
  ctx.fillStyle=g;ctx.fillRect(430,520,220,1400);
  ctx.fillStyle="rgba(255,255,255,.8)";
  for(var k=0;k<40;k++){ctx.beginPath();ctx.arc(460+(k*47)%170,600+(k*131)%1200,4,0,Math.PI*2);ctx.fill();}
 }
 ctx.restore();
}
function drawBg(ctx,st,thumb){
 var tpl=TEMPLATES[st.tpl||0]||TEMPLATES[0];
 if(tpl.bg&&st.bgImg){
  cover(ctx,st.bgImg,0,0,W,H);
  ctx.fillStyle="rgba(0,0,0,"+(tpl.dark||.35)+")";ctx.fillRect(0,0,W,H);
 }else{
  var g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,tpl.top||"#1a0b2e");g.addColorStop(.55,"#20060f");g.addColorStop(1,tpl.bottom||"#3a1408");
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  stars(ctx,110,st.tpl||0);
  /* fire ring behind title */
  var rg=ctx.createRadialGradient(540,330,80,540,330,430);
  rg.addColorStop(0,"rgba(255,160,30,.30)");rg.addColorStop(.75,"rgba(255,90,0,.12)");rg.addColorStop(1,"rgba(255,90,0,0)");
  ctx.fillStyle=rg;ctx.fillRect(0,0,W,900);
  ctx.save();ctx.strokeStyle="rgba(255,150,20,.75)";ctx.lineWidth=16;
  ctx.shadowColor="#ff7a00";ctx.shadowBlur=42;
  ctx.beginPath();ctx.arc(540,330,318,0,Math.PI*2);ctx.stroke();ctx.restore();
  if(tpl.scene)silhouette(ctx,tpl.scene);
 }
 var vg=ctx.createLinearGradient(0,0,0,H);
 vg.addColorStop(0,"rgba(0,0,0,.28)");vg.addColorStop(.45,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.55)");
 ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
 /* golden side arcs */
 ctx.save();ctx.strokeStyle="rgba(245,197,66,.85)";ctx.lineWidth=14;
 ctx.beginPath();ctx.arc(-260,960,620,-.7,.7);ctx.stroke();
 ctx.beginPath();ctx.arc(W+260,960,620,Math.PI-.7,Math.PI+.7);ctx.stroke();ctx.restore();
}
function drawDp(ctx,img,cx,cy,r,ring,label){
 ctx.save();
 ctx.beginPath();ctx.arc(cx,cy,r+9,0,Math.PI*2);
 ctx.shadowColor=ring;ctx.shadowBlur=42;ctx.lineWidth=15;ctx.strokeStyle=ring;ctx.stroke();
 ctx.shadowBlur=0;
 ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
 var g=ctx.createRadialGradient(cx,cy-r*.4,30,cx,cy,r*1.3);
 g.addColorStop(0,"#3a4a8f");g.addColorStop(1,"#070b24");
 ctx.fillStyle=g;ctx.fillRect(cx-r,cy-r,r*2,r*2);
 if(img)cover(ctx,img,cx-r,cy-r,r*2,r*2);
 else{
  ctx.fillStyle="#ffd75e";ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.font="900 "+Math.round(r*.62)+"px Arial,sans-serif";ctx.fillText("★",cx,cy-r*.18);
  ctx.fillStyle="#fff";ctx.font="700 "+Math.round(r*.26)+"px Arial,sans-serif";ctx.fillText(label||"DP",cx,cy+r*.42);
 }
 ctx.restore();
}
function drawPoster(ctx,st){
 var tpl=TEMPLATES[st.tpl||0]||TEMPLATES[0];
 drawBg(ctx,st);
 ctx.textAlign="center";ctx.textBaseline="middle";
 /* title */
 ctx.save();
 ctx.shadowColor="rgba(0,0,0,.65)";ctx.shadowBlur=16;ctx.shadowOffsetY=6;
 fitText(ctx,"অভিনন্দন,",900,118,"900","'Noto Sans Bengali',Arial,sans-serif");
 ctx.fillStyle="#19e3d2";ctx.fillText("অভিনন্দন,",540,118);
 var nm=(st.nameBn||"")+"!";
 fitText(ctx,nm,980,112,"900","'Noto Sans Bengali',Arial,sans-serif");
 ctx.fillStyle="#ff7ae0";ctx.fillText(nm,540,240);
 ctx.restore();
 /* milestone badge */
 ctx.save();
 rr(ctx,300,318,480,196,54);
 ctx.fillStyle="rgba(20,0,30,.78)";ctx.fill();
 ctx.lineWidth=9;ctx.strokeStyle="#ff4fd8";ctx.shadowColor="#ff4fd8";ctx.shadowBlur=28;ctx.stroke();
 ctx.shadowBlur=0;
 fitText(ctx,st.milestone||"400K",430,128,"900","'Arial Black',Arial,sans-serif");
 var mg=ctx.createLinearGradient(320,0,760,0);
 mg.addColorStop(0,"#7dff3a");mg.addColorStop(1,"#19b8ff");
 ctx.fillStyle=mg;ctx.fillText(st.milestone||"400K",540,398);
 ctx.font="800 54px Arial,sans-serif";ctx.fillStyle="#7ae0ff";
 ctx.fillText(st.milestoneType||"Likes",540,478);
 ctx.restore();
 /* DPs: centre big */
 drawDp(ctx,st.dpLeft,190,700,150,"#ff4f6d","DP");
 drawDp(ctx,st.dpRight,890,700,150,"#19b8ff","DP");
 drawDp(ctx,st.dpCenter||st.logo,540,712,196,"#ff4fd8","DP");
 /* English name + id */
 ctx.save();ctx.shadowColor="rgba(0,0,0,.7)";ctx.shadowBlur=14;ctx.shadowOffsetY=5;
 fitText(ctx,(st.nameEn||"").toUpperCase(),980,74,"900","'Arial Black',Arial,sans-serif");
 ctx.fillStyle="#ffd75e";ctx.fillText((st.nameEn||"").toUpperCase(),540,972);
 ctx.font="800 52px Arial,sans-serif";ctx.fillStyle="#ff9ae0";
 ctx.fillText(st.tiktokId||"",540,1036);
 ctx.restore();
 /* TikTok profile card: typed Following / Followers / Likes */
 ctx.save();
 rr(ctx,56,1084,968,196,40);
 ctx.shadowColor="rgba(0,0,0,.5)";ctx.shadowBlur=24;ctx.shadowOffsetY=10;
 ctx.fillStyle="#ffffff";ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 ctx.lineWidth=6;ctx.strokeStyle="#f5c542";ctx.stroke();
 var cols=[[st.following,"Following","#0aa6b8"],[st.followers,"Followers","#222"],[st.likes,"Likes","#e8433a"]];
 ctx.strokeStyle="#ddd";ctx.lineWidth=3;
 [379,701].forEach(function(x){ctx.beginPath();ctx.moveTo(x,1120);ctx.lineTo(x,1244);ctx.stroke();});
 cols.forEach(function(c,i){
  var cx=218+i*322;
  fitText(ctx,String(c[0]||"0"),300,78,"900","Arial,sans-serif");
  ctx.fillStyle=c[2];ctx.fillText(String(c[0]||"0"),cx,1152);
  ctx.font="700 44px Arial,sans-serif";ctx.fillStyle="#555";
  ctx.fillText(c[1],cx,1226);
 });
 ctx.restore();
 /* gold name plate */
 ctx.save();
 rr(ctx,150,1316,780,104,26);
 var pg=ctx.createLinearGradient(0,1316,0,1420);
 pg.addColorStop(0,"#ffe98a");pg.addColorStop(1,"#e8a317");
 ctx.fillStyle=pg;ctx.fill();ctx.lineWidth=6;ctx.strokeStyle="#7ac74f";ctx.stroke();
 fitText(ctx,(st.nameEn||"").toUpperCase(),730,64,"900","'Arial Black',Arial,sans-serif");
 ctx.fillStyle="#20160a";ctx.fillText((st.nameEn||"").toUpperCase(),540,1370);
 ctx.restore();
 /* thanks */
 ctx.save();ctx.shadowColor="rgba(0,0,0,.7)";ctx.shadowBlur=12;
 var lines=String(st.thanks||"").split("\n").slice(0,3);
 lines.forEach(function(line,i){
  fitText(ctx,line,980,58,"800","'Noto Sans Bengali',Arial,sans-serif");
  ctx.fillStyle=i%2?"#ffd75e":"#19e3d2";
  ctx.fillText(line,540,1496+i*76);
 });
 ctx.restore();
 /* group name + logo BIG and raised up; editor name below it (owner 2026-12-31) */
 drawDp(ctx,st.logo,138,1742,92,"#ffffff","★");
 ctx.textAlign="left";
 fitText(ctx,st.group||"Rasel Fan's Group",800,88,"900","'Noto Sans Bengali','Arial Black',Arial,sans-serif");
 ctx.save();ctx.lineWidth=16;ctx.strokeStyle="rgba(0,0,0,.8)";
 ctx.shadowColor="rgba(0,0,0,.65)";ctx.shadowBlur=18;ctx.shadowOffsetY=6;
 ctx.strokeText(st.group||"Rasel Fan's Group",258,1746);
 ctx.fillStyle=tpl.accent||"#ffd21c";
 ctx.fillText(st.group||"Rasel Fan's Group",258,1746);ctx.restore();
 ctx.textAlign="center";
 ctx.save();ctx.shadowColor="rgba(0,0,0,.7)";ctx.shadowBlur=12;
 ctx.font="800 52px Arial,sans-serif";ctx.fillStyle="#ff7ae0";
 ctx.fillText("📷 "+(st.editor||""),540,1884);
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
 var card=document.createElement("div");card.className="cg-card";
 card.innerHTML=
 '<style>'+CSS+'</style>'+
 '<p>যার জন্য পোস্টার বানাবেন, তার প্রোফাইল দেখে সব তথ্য <b>টাইপ করে বসান</b> — পোস্টারে ঠিক TikTok প্রোফাইলের মতো দেখাবে। পোস্টার হবে <b>1080×1920 (TikTok সাইজ)</b>। লাইক হলে <b>Likes</b>, ফলোয়ার হলে <b>Followers</b> বেছে নিন।</p>'+
 '<label>🎨 টেমপ্লেট বেছে নিন (১০টা রিচ ব্যাকগ্রাউন্ড ডিজাইন)</label><div class="cg-grid" id="cgGrid"></div>'+
 '<div class="cg-row"><div><label>✍️ নাম (বাংলা)</label><input type="text" id="cgNameBn" value="জাবেদ হোসাইন" maxlength="40"></div>'+
 '<div><label>✍️ নাম (ইংরেজি)</label><input type="text" id="cgNameEn" value="JABED HOSSAIN" maxlength="40"></div></div>'+
 '<label>🆔 TikTok আইডি</label><input type="text" id="cgId" value="@raju46961" maxlength="40">'+
 '<div class="cg-row"><div><label>🏆 কিসের পোস্টার</label><select id="cgType"><option value="Likes">❤️ লাইক (Likes)</option><option value="Followers">👥 ফলোয়ার (Followers)</option></select></div>'+
 '<div><label>🔢 সংখ্যা (যেমন 400K)</label><input type="text" id="cgMilestone" value="400K" maxlength="12"></div></div>'+
 '<p class="cg-msg">👇 প্রোফাইল দেখে টাইপ করুন — পোস্টারে প্রোফাইলের মতোই দেখাবে:</p>'+
 '<div class="cg-row"><div><label>Following</label><input type="text" id="cgFollowing" value="3,753" maxlength="16"></div>'+
 '<div><label>Followers</label><input type="text" id="cgFollowers" value="16.4K" maxlength="16"></div></div>'+
 '<label>Likes</label><input type="text" id="cgLikes" value="400K" maxlength="16">'+
 '<label>📷 বামের DP ছবি</label><input type="file" accept="image/*" id="cgDpLeft">'+
 '<label>📷 মাঝের বড় DP ছবি (না দিলে গ্রুপের লোগো বসবে)</label><input type="file" accept="image/*" id="cgDpCenter">'+
 '<label>📷 ডানের DP ছবি</label><input type="file" accept="image/*" id="cgDpRight">'+
 '<label>💬 ধন্যবাদের লেখা (Enter দিলে নতুন লাইন)</label><input type="text" id="cgThanks" value="400K ভালোবাসার জন্য ধন্যবাদ! এভাবেই এগিয়ে যাও!" maxlength="90">'+
 '<label>👥 গ্রুপের নাম (অন্য গ্রুপ নিজেদের নাম বসাতে পারবে)</label><input type="text" id="cgGroup" value="Rasel Fan\'s Group" maxlength="40">'+
 '<label>🖼️ গ্রুপের লোগো (অপশনাল — না দিলে আগের লোগো থাকবে)</label><input type="file" accept="image/*" id="cgLogo">'+
 '<label>✍️ এডিটরের নাম</label><input type="text" id="cgEditor" value="JAF SUMON" maxlength="30">'+
 '<canvas class="cg-canvas" id="cgCanvas" width="'+W+'" height="'+H+'"></canvas>'+
 '<p class="cg-msg" id="cgMsg"></p>'+
 '<button class="ep-btn" id="cgDl" type="button">⬇️ পোস্টার ডাউনলোড করুন (1080×1920)</button>';
 var st={tpl:0,bgImg:null,dpLeft:null,dpCenter:null,dpRight:null,logo:null};
 var cv=card.querySelector("#cgCanvas");
 function val(id){return card.querySelector(id).value.trim();}
 function redraw(){
  st.nameBn=val("#cgNameBn");st.nameEn=val("#cgNameEn");st.tiktokId=val("#cgId");
  st.milestoneType=card.querySelector("#cgType").value;
  st.milestone=val("#cgMilestone");
  st.following=val("#cgFollowing");st.followers=val("#cgFollowers");st.likes=val("#cgLikes");
  st.thanks=val("#cgThanks");st.group=val("#cgGroup");st.editor=val("#cgEditor");
  drawPoster(cv.getContext("2d"),st);
 }
 function bind(id,key){
  card.querySelector(id).addEventListener("change",function(e){
   loadImg((e.target.files||[])[0],function(im){st[key]=im;redraw();});
  });
 }
 bind("#cgDpLeft","dpLeft");bind("#cgDpCenter","dpCenter");
 bind("#cgDpRight","dpRight");bind("#cgLogo","logo");
 ["#cgNameBn","#cgNameEn","#cgId","#cgType","#cgMilestone","#cgFollowing",
  "#cgFollowers","#cgLikes","#cgThanks","#cgGroup","#cgEditor"].forEach(function(id){
  card.querySelector(id).addEventListener("input",redraw);
  card.querySelector(id).addEventListener("change",redraw);
 });
 var grid=card.querySelector("#cgGrid");
 TEMPLATES.forEach(function(t,i){
  var b=document.createElement("button");b.type="button";
  b.className="cg-tpl"+(i===0?" sel":"");
  var tc=document.createElement("canvas");tc.width=216;tc.height=384;
  var tx=tc.getContext("2d");tx.scale(216/W,384/H);
  var thumbSt={tpl:i,bgImg:null,nameBn:"জাবেদ হোসাইন",nameEn:"JABED HOSSAIN",
   tiktokId:"@raju46961",milestone:i%2?"100K":"400K",
   milestoneType:i%2?"Followers":"Likes",following:"3,753",
   followers:"16.4K",likes:"400K",thanks:"ভালোবাসার জন্য ধন্যবাদ!",
   group:"Rasel Fan's Group",editor:"JAF SUMON"};
  drawPoster(tx,thumbSt);
  if(t.bg)loadBg(t.bg,function(img){
   if(img){thumbSt.bgImg=img;tx.setTransform(216/W,0,0,384/H,0,0);drawPoster(tx,thumbSt);}
  });
  b.appendChild(tc);
  var sp=document.createElement("span");sp.textContent=t.name;b.appendChild(sp);
  b.addEventListener("click",function(){
   st.tpl=i;st.bgImg=null;
   grid.querySelectorAll(".cg-tpl").forEach(function(x){x.classList.remove("sel");});
   b.classList.add("sel");
   if(t.bg)loadBg(t.bg,function(img){st.bgImg=img;redraw();});
   redraw();
  });
  grid.appendChild(b);
 });
 if(TEMPLATES[0].bg)loadBg(TEMPLATES[0].bg,function(img){st.bgImg=img;redraw();});
 var logo=new Image();
 logo.onload=function(){if(!st.logo)st.logo=logo;redraw();};
 logo.onerror=function(){redraw();};
 logo.src="group-logo.jpg";
 redraw();
 card.querySelector("#cgDl").addEventListener("click",function(){
  redraw();
  var msg=card.querySelector("#cgMsg");
  function save(href){
   var a=document.createElement("a");a.href=href;
   a.download="raseljoy-congrats-"+(st.milestone||"poster")+"-"+(st.milestoneType||"")+".png";
   document.body.appendChild(a);a.click();a.remove();
   msg.textContent="✅ পোস্টার ডাউনলোড হয়েছে (1080×1920)।";
  }
  if(cv.toBlob){
   cv.toBlob(function(blob){
    if(!blob){msg.textContent="ডাউনলোড হয়নি, আবার চাপ দিন 🙏";return;}
    var url=URL.createObjectURL(blob);save(url);
    setTimeout(function(){URL.revokeObjectURL(url);},4000);
   },"image/png");
  }else save(cv.toDataURL("image/png"));
 });
 return card;
}
window.RaselCongratsPoster={build:build};
})();
