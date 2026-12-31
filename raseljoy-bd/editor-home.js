/* Raseljoy BD one-page CapCut-like editor home (owner 2026-12-30).
   Tap "✂️ এডিট" -> a single full-screen page opens, CapCut style:
   big icon grid (duet, background remove, trim/join, speed, colour,
   text, music, photo-to-video, DP, caption, hashtag, sticker, poster,
   subscription). Every icon opens its REAL existing tool inside this
   same page — the existing sections are moved in and moved back
   untouched, so nothing is deleted and all settings stay simple.
   Background remove: real in-browser colour-key removal for photos
   with a plain/one-colour background (transparent PNG download),
   plus the existing background-change tool. Honest limit written in
   the page: free browser app has no AI background cut for busy
   backgrounds. Video download keeps the subscription lock. */
(function(){
"use strict";
var TOOLS=[
 {id:"duet",ico:"👥",label:"ডুয়েট",sel:"#freeEditor"},
 {id:"bgremove",ico:"🪄",label:"ব্যাকগ্রাউন্ড রিমুভ",custom:"bg"},
 {id:"trim",ico:"✂️",label:"কাটা ও জোড়া",cc:"ccPanelTrim"},
 {id:"speed",ico:"🐢",label:"স্লো / স্পিড",cc:"ccPanelTrim",note:"প্রতিটা ভিডিওর নিচে স্পিড বেছে নিন — 0.5x স্লো থেকে 2x স্পিড 🐢⚡"},
 {id:"color",ico:"🎨",label:"রঙ / ফিল্টার",cc:"ccPanelColor"},
 {id:"text",ico:"✍️",label:"লেখা",cc:"ccPanelText"},
 {id:"music",ico:"🎵",label:"গান",cc:"ccPanelMusic"},
 {id:"photovideo",ico:"🖼️",label:"ছবি → ভিডিও",cc:"ccPanelTrim",note:"নিচে 🖼️ ছবি যোগ করুন — ছবি থেকে জুম ইফেক্টসহ ভিডিও হবে, কত সেকেন্ড দেখাবে তাও ঠিক করা যাবে।"},
 {id:"bgchange",ico:"🌄",label:"ব্যাকগ্রাউন্ড বদল",sel:".cb-background"},
 {id:"dp",ico:"⭕",label:"DP বানান",sel:".cb-profileframe"},
 {id:"caption",ico:"💬",label:"ক্যাপশন",sel:".cb-caption"},
 {id:"hashtag",ico:"#️⃣",label:"হ্যাশট্যাগ",sel:".cb-hashtag"},
 {id:"sticker",ico:"🏷️",label:"নামের স্টিকার",sel:".mt-sticker"},
 {id:"poster",ico:"👑",label:"গ্রুপ পোস্টার",sel:".cb-groupposter"},
 {id:"levelup",ico:"🏆",label:"লেভেল আপ পোস্টার",custom:"levelup"},
 {id:"congrats",ico:"🎉",label:"ফলোয়ার ও লাইক ডান পোস্টার",custom:"congrats"},
 {id:"royal",ico:"👑",label:"রয়্যাল অভিনন্দন পোস্টার",custom:"royal"},
 {id:"groupsong",ico:"🎵",label:"গ্রুপের গান",sel:".cb-groupsongs",note:"গান শোনা সবার জন্য ফ্রি 🎵 ডাউনলোড করতে সাবস্ক্রিপশন লাগবে।"},
 {id:"sub",ico:"💳",label:"সাবস্ক্রিপশন",sel:"#editorSubscription"}
];
var CSS=
"#editorPage{position:fixed;inset:0;z-index:9990;background:linear-gradient(180deg,#16030c,#0d0207);color:#fff;overflow-y:auto;display:none;font-family:'Noto Sans Bengali',sans-serif}"+
"#editorPage.open{display:block}"+
".ep-top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;padding:12px 14px;background:rgba(22,3,12,.96);border-bottom:2px solid rgba(245,197,66,.5)}"+
".ep-top b{font-size:20px;color:#ffd75e;flex:1}"+
".ep-back{background:transparent;border:2px solid #f5c542;color:#ffd75e;border-radius:12px;padding:8px 14px;font-weight:800;font-size:16px;cursor:pointer}"+
".ep-hero{text-align:center;padding:18px 14px 4px}"+
".ep-hero h2{margin:0;color:#ffd75e;font-size:26px}"+
".ep-hero p{margin:6px 0;color:#ffe9a8}"+
".ep-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:14px;max-width:640px;margin:0 auto}"+
".ep-tool{background:linear-gradient(160deg,#2b0714,#1c0510);border:2px solid rgba(245,197,66,.55);border-radius:18px;padding:14px 4px 10px;color:#fff;cursor:pointer;text-align:center}"+
".ep-tool:active{transform:scale(.96)}"+
".ep-tool .ic{display:block;font-size:34px;line-height:1.2}"+
".ep-tool .lb{display:block;font-size:13px;font-weight:700;margin-top:4px}"+
".ep-note{max-width:640px;margin:0 auto 18px;padding:0 14px;color:#ffe9a8;font-size:14px;line-height:1.6}"+
"#epPanel{max-width:680px;margin:0 auto;padding:10px 12px 90px}"+
".ep-tooltitle{color:#ffd75e;font-size:22px;margin:8px 2px}"+
".ep-toolnote{background:rgba(245,197,66,.12);border:1px solid rgba(245,197,66,.45);border-radius:12px;padding:10px;margin:8px 0;line-height:1.55}"+
".ep-bottombar{position:fixed;left:0;right:0;bottom:0;z-index:6;display:none;gap:4px;overflow-x:auto;padding:8px;background:rgba(18,3,10,.97);border-top:2px solid rgba(245,197,66,.5)}"+
".ep-bottombar.show{display:flex}"+
".ep-bb{flex:0 0 auto;background:transparent;border:1px solid rgba(245,197,66,.4);border-radius:12px;color:#fff;padding:6px 10px;cursor:pointer;text-align:center;font-size:11px;font-weight:700}"+
".ep-bb .ic{display:block;font-size:22px}"+
".ep-bb.on{background:linear-gradient(90deg,#c8102e,#e8a317)}"+
"#editBigBtn{display:block;width:calc(100% - 24px);max-width:680px;margin:12px auto;padding:16px;border:none;border-radius:18px;background:linear-gradient(90deg,#c8102e,#e8a317);color:#fff;font-weight:800;font-size:20px;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.4)}"+
".ep-bg-card{background:linear-gradient(160deg,#1c0510,#2b0714);border:2px solid rgba(245,197,66,.55);border-radius:18px;padding:16px;color:#fff}"+
".ep-bg-card label{display:block;margin:10px 0 4px;font-weight:700}"+
".ep-bg-card input[type=file]{width:100%;box-sizing:border-box;padding:11px;border-radius:12px;border:1px solid rgba(245,197,66,.5);background:#12030a;color:#fff}"+
".ep-bg-card input[type=range]{width:100%}"+
".ep-bg-canvas{width:100%;max-width:420px;display:block;margin:10px auto;border-radius:14px;border:2px solid rgba(245,197,66,.5);background:repeating-conic-gradient(#333 0 25%,#222 0 50%) 0 0/24px 24px}"+
".ep-btn{display:block;width:100%;padding:13px;border:none;border-radius:14px;background:linear-gradient(90deg,#c8102e,#e8a317);color:#fff;font-weight:800;font-size:16px;cursor:pointer;margin:8px 0;text-align:center;text-decoration:none;box-sizing:border-box}"+
".ep-btn.ghost{background:transparent;border:2px solid #f5c542;color:#ffd75e}";

var page,panel,grid,hero,note,bottombar,titleEl;
var moved=null; /* {el,parent,next} */
var current=null;

function restore(){
 if(moved&&moved.el){
  if(moved.next&&moved.next.parentNode===moved.parent)moved.parent.insertBefore(moved.el,moved.next);
  else moved.parent.appendChild(moved.el);
  moved=null;
 }
 /* show all capcut panels again in their home place */
 ["ccPanelTrim","ccPanelColor","ccPanelText","ccPanelMusic","ccStage","ccIntro"].forEach(function(id){
  var el=document.getElementById(id); if(el)el.style.display="";
 });
}
function moveIn(el){
 restore();
 moved={el:el,parent:el.parentNode,next:el.nextSibling};
 panel.appendChild(el);
}
function showHome(){
 restore(); current=null;
 panel.innerHTML=""; panel.style.display="none";
 grid.style.display=""; hero.style.display=""; note.style.display="";
 bottombar.classList.remove("show");
 titleEl.textContent="✂️ এডিট";
 page.scrollTop=0;
 markBottom();
}
function markBottom(){
 bottombar.querySelectorAll(".ep-bb").forEach(function(b){
  b.classList.toggle("on",b.getAttribute("data-tool")===current);
 });
}
function openTool(tool){
 current=tool.id;
 grid.style.display="none"; hero.style.display="none"; note.style.display="none";
 panel.style.display=""; panel.innerHTML="";
 titleEl.textContent=tool.ico+" "+tool.label;
 var h=document.createElement("h3"); h.className="ep-tooltitle";
 h.textContent=tool.ico+" "+tool.label; panel.appendChild(h);
 if(tool.note){
  var n=document.createElement("p"); n.className="ep-toolnote"; n.textContent=tool.note; panel.appendChild(n);
 }
 if(tool.custom==="bg"){ panel.appendChild(window.RaselBgRemove?window.RaselBgRemove.build():buildBgRemove()); }
 else if(tool.custom==="congrats"){
  if(window.RaselCongratsPoster)panel.appendChild(window.RaselCongratsPoster.build());
  else panel.innerHTML+="<p>পোস্টার টেমপ্লেট লোড হচ্ছে, একটু পরে আবার চাপ দিন 🙏</p>";
 }
 else if(tool.custom==="royal"){
  if(window.RaselRoyalPoster)panel.appendChild(window.RaselRoyalPoster.build());
  else panel.innerHTML+="<p>পোস্টার টেমপ্লেট লোড হচ্ছে, একটু পরে আবার চাপ দিন 🙏</p>";
 }
 else if(tool.custom==="levelup"){
  if(window.RaselLevelUpPoster)panel.appendChild(window.RaselLevelUpPoster.build());
  else panel.innerHTML+="<p>পোস্টার টেমপ্লেট লোড হচ্ছে, একটু পরে আবার চাপ দিন 🙏</p>";
 }
 else if(tool.cc){
  var cc=document.getElementById("capcutEditor");
  if(cc){
   moveIn(cc);
   ["ccPanelTrim","ccPanelColor","ccPanelText","ccPanelMusic"].forEach(function(id){
    var el=document.getElementById(id); if(el)el.style.display=(id===tool.cc?"":"none");
   });
   var intro=document.getElementById("ccIntro"); if(intro)intro.style.display="none";
  }else panel.innerHTML+="<p>এডিটর লোড হচ্ছে, একটু পরে আবার চাপ দিন 🙏</p>";
 }
 else if(tool.sel){
  var el=document.querySelector(tool.sel);
  if(el)moveIn(el);
  else panel.innerHTML+="<p>এই অপশনটা লোড হচ্ছে, একটু পরে আবার চাপ দিন 🙏</p>";
 }
 bottombar.classList.add("show"); markBottom();
 page.scrollTop=0;
}
function openPage(){
 page.classList.add("open");
 document.body.style.overflow="hidden";
 showHome();
}
function closePage(){
 restore(); current=null;
 page.classList.remove("open");
 document.body.style.overflow="";
}

/* ---- Background remove: real colour-key removal (plain background) ---- */
function buildBgRemove(){
 var card=document.createElement("div"); card.className="ep-bg-card";
 card.innerHTML=
 '<p>ছবি দিন — পেছনের <b>এক রঙের ব্যাকগ্রাউন্ড</b> (সাদা/নীল/সবুজ দেয়াল বা পর্দা) মুছে <b>স্বচ্ছ (transparent) PNG</b> ডাউনলোড হবে। চেহারা একদম অরিজিনাল থাকবে।</p>'+
 '<p class="ep-toolnote">সত্যি কথা: ফ্রি ব্রাউজার অ্যাপে AI দিয়ে ব্যস্ত/রঙিন ব্যাকগ্রাউন্ড কাটা যায় না। এক রঙের ব্যাকগ্রাউন্ডের ছবিতে এটা সবচেয়ে ভালো কাজ করে। ব্যস্ত ব্যাকগ্রাউন্ড হলে নিচের 🌄 ব্যাকগ্রাউন্ড বদল অপশনটা ব্যবহার করুন।</p>'+
 '<label>📷 আপনার ছবি</label><input type="file" accept="image/*" id="epBgFile">'+
 '<label>🎚️ কতটা মুছবে (বেশি দিলে বেশি মুছবে)</label><input type="range" id="epBgTol" min="10" max="140" value="55">'+
 '<canvas class="ep-bg-canvas" id="epBgCanvas" width="720" height="900"></canvas>'+
 '<p id="epBgMsg" style="color:#ffe9a8;font-weight:600"></p>'+
 '<button class="ep-btn ghost" id="epBgMake" type="button">🪄 ব্যাকগ্রাউন্ড মুছুন</button>'+
 '<a class="ep-btn" id="epBgDl" download="raseljoy-bg-remove.png" style="display:none">⬇️ স্বচ্ছ ছবি ডাউনলোড করুন</a>';
 var img=null;
 function msg(t){card.querySelector("#epBgMsg").textContent=t;}
 function draw(){
  var cv=card.querySelector("#epBgCanvas"),ctx=cv.getContext("2d");
  ctx.clearRect(0,0,cv.width,cv.height);
  if(!img){msg("আগে আপনার ছবি বেছে নিন 📷");return;}
  var scale=Math.min(cv.width/img.naturalWidth,cv.height/img.naturalHeight);
  var w=Math.round(img.naturalWidth*scale),h=Math.round(img.naturalHeight*scale);
  var tmp=document.createElement("canvas"); tmp.width=w; tmp.height=h;
  var tctx=tmp.getContext("2d"); tctx.drawImage(img,0,0,w,h);
  var data;
  try{data=tctx.getImageData(0,0,w,h);}catch(e){msg("এই ছবিটা পড়া যাচ্ছে না, অন্য ছবি দিন 🙏");return;}
  var px=data.data;
  /* background colour = average of the 4 corners */
  function corner(x,y){var i=(y*w+x)*4;return [px[i],px[i+1],px[i+2]];}
  var cs=[corner(2,2),corner(w-3,2),corner(2,h-3),corner(w-3,h-3)];
  var br=0,bg=0,bb=0; cs.forEach(function(c){br+=c[0];bg+=c[1];bb+=c[2];});
  br/=4;bg/=4;bb/=4;
  var tol=+card.querySelector("#epBgTol").value;
  var soft=30;
  for(var i=0;i<px.length;i+=4){
   var dr=px[i]-br,dg=px[i+1]-bg,db=px[i+2]-bb;
   var dist=Math.sqrt(dr*dr+dg*dg+db*db);
   if(dist<tol)px[i+3]=0;
   else if(dist<tol+soft)px[i+3]=Math.round(255*(dist-tol)/soft);
  }
  tctx.putImageData(data,0,0);
  ctx.drawImage(tmp,(cv.width-w)/2,(cv.height-h)/2);
  var dl=card.querySelector("#epBgDl");
  dl.href=cv.toDataURL("image/png"); dl.style.display="block";
  msg("✅ ব্যাকগ্রাউন্ড মোছা হয়েছে। কম/বেশি হলে স্লাইডার বদলে আবার মুছুন, তারপর ডাউনলোড করুন।");
 }
 card.querySelector("#epBgFile").addEventListener("change",function(e){
  var f=(e.target.files||[])[0]; if(!f)return;
  var im=new Image();
  im.onload=function(){img=im;draw();};
  im.onerror=function(){msg("ছবিটা পড়া যায়নি, অন্য ছবি দিন 🙏");};
  im.src=URL.createObjectURL(f);
 });
 card.querySelector("#epBgMake").addEventListener("click",draw);
 card.querySelector("#epBgTol").addEventListener("input",function(){if(img)draw();});
 return card;
}

function build(){
 if(document.getElementById("editorPage"))return;
 var st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st);
 page=document.createElement("div"); page.id="editorPage";
 page.innerHTML=
 '<div class="ep-top"><button class="ep-back" id="epBack" type="button">⬅ ফিরুন</button><b id="epTitle">✂️ এডিট</b></div>'+
 '<div class="ep-hero" id="epHero"><h2>🎬 এডিট</h2><p>যা বানাতে চান, আইকনে চাপ দিন — সব এক পেজেই হবে ❤️</p></div>'+
 '<div class="ep-grid" id="epGrid"></div>'+
 '<p class="ep-note" id="epNote">ভিডিও এডিট করে ডাউনলোড করতে সাবস্ক্রিপশন লাগবে (💳 আইকন)। প্রিভিউ সবার জন্য ফ্রি। সত্যি কথা: এটা পুরো CapCut অ্যাপ নয় — AI ইফেক্টের বড় লাইব্রেরি এখানে নেই, তবে উপরের প্রতিটা আইকন সত্যিই কাজ করে।</p>'+
 '<div id="epPanel" style="display:none"></div>'+
 '<div class="ep-bottombar" id="epBottom"></div>';
 document.body.appendChild(page);
 panel=page.querySelector("#epPanel");
 grid=page.querySelector("#epGrid");
 hero=page.querySelector("#epHero");
 note=page.querySelector("#epNote");
 bottombar=page.querySelector("#epBottom");
 titleEl=page.querySelector("#epTitle");
 TOOLS.forEach(function(t){
  var b=document.createElement("button"); b.className="ep-tool"; b.type="button";
  b.innerHTML='<span class="ic">'+t.ico+'</span><span class="lb">'+t.label+'</span>';
  b.addEventListener("click",function(){openTool(t);});
  grid.appendChild(b);
  var bb=document.createElement("button"); bb.className="ep-bb"; bb.type="button";
  bb.setAttribute("data-tool",t.id);
  bb.innerHTML='<span class="ic">'+t.ico+'</span>'+t.label;
  bb.addEventListener("click",function(){openTool(t);});
  bottombar.appendChild(bb);
 });
 page.querySelector("#epBack").addEventListener("click",function(){
  if(current)showHome(); else closePage();
 });
 document.addEventListener("openEditorPage",openPage);
 /* Big Edit button on home, right under the header area */
 var big=document.createElement("button");
 big.id="editBigBtn"; big.type="button";
 big.textContent="✂️ এডিট করুন — ডুয়েট · ব্যাকগ্রাউন্ড রিমুভ · CapCut-এর মতো";
 big.addEventListener("click",openPage);
 var notice=document.querySelector(".notice");
 if(notice&&notice.parentNode)notice.parentNode.insertBefore(big,notice.nextSibling);
 else{
  var main=document.querySelector("main.app")||document.body;
  main.insertBefore(big,main.firstChild);
 }
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build);else build();
})();
