/* Raseljoy BD member tools: member card, video download, name sticker.
   100% in-browser, free, no Firebase, nothing previous removed. */
(function(){
"use strict";
function $(s){return document.querySelector(s)}
function esc(s){return String(s||"").replace(/[&<>\"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function dl(href,name){var a=document.createElement("a");a.href=href;a.download=name;document.body.appendChild(a);a.click();a.remove()}
function loadImg(file,cb){if(!file){cb(null);return}var img=new Image();img.onload=function(){cb(img)};img.onerror=function(){cb(null)};img.src=URL.createObjectURL(file)}
function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function fit(ctx,text,maxW,start){var s=start;ctx.font="800 "+s+"px 'Noto Sans Bengali',sans-serif";while(ctx.measureText(text).width>maxW&&s>18){s-=2;ctx.font="800 "+s+"px 'Noto Sans Bengali',sans-serif"}return s}

function drawCard(){
 var c=$("#mtCardCanvas");if(!c)return;var ctx=c.getContext("2d");
 var name=($("#mtCardName").value||"আপনার নাম").trim(),role=$("#mtCardRole").value,uid=($("#mtCardId").value||"").trim();
 localStorage.setItem("mtCardName",name);localStorage.setItem("mtCardId",uid);
 var g=ctx.createLinearGradient(0,0,1080,640);g.addColorStop(0,"#1a1205");g.addColorStop(.55,"#3a2a08");g.addColorStop(1,"#120c02");
 ctx.fillStyle=g;ctx.fillRect(0,0,1080,640);
 ctx.strokeStyle="#f5c542";ctx.lineWidth=10;roundRect(ctx,24,24,1032,592,42);ctx.stroke();
 ctx.strokeStyle="rgba(245,197,66,.45)";ctx.lineWidth=3;roundRect(ctx,44,44,992,552,34);ctx.stroke();
 ctx.textAlign="center";ctx.fillStyle="#ffd76a";ctx.font="800 54px 'Noto Sans Bengali',sans-serif";
 ctx.fillText("♛ Raseljoy BD",540,118);
 ctx.fillStyle="#fff3cf";ctx.font="600 30px 'Noto Sans Bengali',sans-serif";
 ctx.fillText("Rasel Fan's Group · সদস্য কার্ড",540,164);
 loadImg($("#mtCardPhoto").files[0],function(img){
  var cx=540,cy=300,r=92;
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.clip();
  if(img){var s=Math.max(2*r/img.width,2*r/img.height);ctx.drawImage(img,cx-img.width*s/2,cy-img.height*s/2,img.width*s,img.height*s)}
  else{ctx.fillStyle="#5a430e";ctx.fillRect(cx-r,cy-r,2*r,2*r);ctx.fillStyle="#ffd76a";ctx.font="800 92px sans-serif";ctx.fillText("👑",cx,cy+34)}
  ctx.restore();
  ctx.strokeStyle="#f5c542";ctx.lineWidth=8;ctx.beginPath();ctx.arc(cx,cy,r+4,0,7);ctx.stroke();
  ctx.fillStyle="#ffffff";fit(ctx,name,940,58);ctx.fillText(name,540,478);
  ctx.fillStyle="#ffd76a";ctx.font="700 38px 'Noto Sans Bengali',sans-serif";ctx.fillText(role,540,532);
  if(uid){ctx.fillStyle="#e8d9a8";ctx.font="600 30px 'Noto Sans Bengali',sans-serif";ctx.fillText(uid,540,578)}
  $("#mtCardMsg").textContent="কার্ড তৈরি ✅ ডাউনলোড বাটনে চাপ দিন।";
 });
}

function drawSticker(){
 var c=$("#mtStickerCanvas");if(!c)return;var ctx=c.getContext("2d");
 var name=($("#mtStickerName").value||"আপনার নাম").trim(),line=($("#mtStickerLine").value||"Rasel Fan's Group ❤️").trim(),style=$("#mtStickerStyle").value;
 localStorage.setItem("mtStickerName",name);
 ctx.clearRect(0,0,720,720);
 loadImg($("#mtStickerPhoto").files[0],function(img){
  var cx=360,cy=310,r=210;
  if(style==="gold"){var g=ctx.createRadialGradient(cx,cy,40,cx,cy,340);g.addColorStop(0,"rgba(255,215,106,.95)");g.addColorStop(1,"rgba(184,134,11,.95)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,330,0,7);ctx.fill()}
  if(style==="dark"){ctx.fillStyle="rgba(18,12,2,.96)";ctx.beginPath();ctx.arc(cx,cy,330,0,7);ctx.fill();ctx.strokeStyle="#f5c542";ctx.lineWidth=12;ctx.stroke()}
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.clip();
  if(img){var s=Math.max(2*r/img.width,2*r/img.height);ctx.drawImage(img,cx-img.width*s/2,cy-img.height*s/2,img.width*s,img.height*s)}
  else{ctx.fillStyle=style==="clear"?"rgba(58,42,8,.92)":"#3a2a08";ctx.fillRect(cx-r,cy-r,2*r,2*r);ctx.fillStyle="#ffd76a";ctx.textAlign="center";ctx.font="800 170px sans-serif";ctx.fillText("👑",cx,cy+62)}
  ctx.restore();
  ctx.strokeStyle="#f5c542";ctx.lineWidth=12;ctx.beginPath();ctx.arc(cx,cy,r+6,0,7);ctx.stroke();
  ctx.textAlign="center";
  var y=cy+r+78;
  ctx.lineWidth=14;ctx.strokeStyle="rgba(0,0,0,.85)";fit(ctx,name,660,64);
  ctx.strokeText(name,cx,y);ctx.fillStyle="#ffd76a";ctx.fillText(name,cx,y);
  ctx.font="700 38px 'Noto Sans Bengali',sans-serif";ctx.lineWidth=10;
  ctx.strokeText(line,cx,y+56);ctx.fillStyle="#ffffff";ctx.fillText(line,cx,y+56);
  $("#mtStickerMsg").textContent="স্টিকার তৈরি ✅ PNG ডাউনলোড করে WhatsApp/Telegram-এ স্টিকার হিসেবে যোগ করতে পারবেন।";
 });
}

function downloadVideoEl(v){
 var src=v&&(v.currentSrc||v.src);
 if(src&&(src.indexOf("blob:")===0||src.indexOf("data:")===0||src.indexOf(location.origin)===0)){dl(src,"raseljoy-video.mp4");return true}
 return false;
}
function addFeedButtons(){
 document.querySelectorAll(".rp-feed-item").forEach(function(item){
  if(item.querySelector(".mt-feed-dl"))return;
  var b=document.createElement("button");b.type="button";b.className="mt-feed-dl";b.textContent="⬇️ ডাউনলোড";
  b.addEventListener("click",function(ev){
   ev.stopPropagation();
   var v=item.querySelector("video");
   if(!downloadVideoEl(v)){
    var id=item.getAttribute("data-rp-item");
    if(id)window.open("https://www.tiktok.com/@sumon879371/video/"+id,"_blank");
   }
  });
  item.appendChild(b);
 });
}

function build(){
 if(document.getElementById("memberTools"))return;
 var host=document.getElementById("newPage");if(!host)return;
 var wrap=document.createElement("div");wrap.id="memberTools";
 wrap.innerHTML=
 '<section class="mt-card mt-membercard"><h3>🪪 সদস্য কার্ড</h3>'+
 '<p>নিজের নাম, পদবি আর ছবি দিয়ে সোনালি সদস্য কার্ড বানিয়ে ডাউনলোড করুন — সম্পূর্ণ ফ্রি, ফোনেই হবে।</p>'+
 '<label>👤 আপনার নাম</label><input class="mt-in" id="mtCardName" placeholder="যেমন: Sumon The Legend" value="'+esc(localStorage.getItem("mtCardName")||"")+'">'+
 '<label>🏅 পদবি</label><select class="mt-in" id="mtCardRole"><option>লিডার 👑</option><option>এডিটর ✂️</option><option>অ্যাডমিন 🛡️</option><option>সহকারী ⭐</option><option selected>সদস্য ❤️</option></select>'+
 '<label>🆔 TikTok আইডি (চাইলে)</label><input class="mt-in" id="mtCardId" placeholder="যেমন: @sumon879371" value="'+esc(localStorage.getItem("mtCardId")||"")+'">'+
 '<label>📷 আপনার ছবি</label><input type="file" accept="image/*" class="mt-in" id="mtCardPhoto">'+
 '<canvas class="mt-canvas" id="mtCardCanvas" width="1080" height="640"></canvas>'+
 '<div class="mt-row"><button class="mt-btn ghost" id="mtCardMake" type="button">🪪 কার্ড বানান</button>'+
 '<button class="mt-btn" id="mtCardDl" type="button">⬇️ কার্ড ডাউনলোড</button></div>'+
 '<p class="mt-msg" id="mtCardMsg"></p></section>'+

 '<section class="mt-card mt-videodl"><h3>⬇️ ভিডিও ডাউনলোড</h3>'+
 '<p>Gallery-র প্রতিটা ভিডিওর উপর এখন <b>⬇️ ডাউনলোড</b> বাটন আছে — চাপ দিলেই ভিডিও ফোনে সেভ হবে।</p>'+
 '<p class="mt-note">সত্যি কথা: অ্যাপের ভিতরে থাকা ভিডিও সরাসরি ডাউনলোড হবে। TikTok থেকে আসা ভিডিও হলে TikTok পেজ খুলবে — সেখান থেকে TikTok-এর নিজের ডাউনলোড অপশনে সেভ করতে হবে, কারণ TikTok বাইরে থেকে সরাসরি ডাউনলোড দেয় না।</p>'+
 '<div class="mt-row"><button class="mt-btn" id="mtDlCurrent" type="button">⬇️ এখনকার ভিডিও ডাউনলোড</button>'+
 '<a class="mt-btn ghost" href="https://www.tiktok.com/@sumon879371" target="_blank" rel="noopener">🎵 TikTok-এ সব ভিডিও</a></div>'+
 '<p class="mt-msg" id="mtDlMsg"></p></section>'+

 '<section class="mt-card mt-sticker"><h3>🏷️ নিজের নামে স্টিকার</h3>'+
 '<p>নিজের ছবি আর নাম দিয়ে স্টিকার বানান — স্বচ্ছ ব্যাকগ্রাউন্ড PNG ডাউনলোড হবে।</p>'+
 '<label>👤 স্টিকারে আপনার নাম</label><input class="mt-in" id="mtStickerName" placeholder="যেমন: Sumon The Legend" value="'+esc(localStorage.getItem("mtStickerName")||"")+'">'+
 '<label>✍️ নিচের লেখা</label><input class="mt-in" id="mtStickerLine" value="Rasel Fan\'s Group ❤️">'+
 '<label>🎨 স্টিকার স্টাইল</label><select class="mt-in" id="mtStickerStyle"><option value="clear">✨ স্বচ্ছ (আসল স্টিকার)</option><option value="gold">👑 সোনালি গোল</option><option value="dark">🌙 কালো-সোনালি</option></select>'+
 '<label>📷 আপনার ছবি</label><input type="file" accept="image/*" class="mt-in" id="mtStickerPhoto">'+
 '<canvas class="mt-canvas mt-square" id="mtStickerCanvas" width="720" height="720"></canvas>'+
 '<div class="mt-row"><button class="mt-btn ghost" id="mtStickerMake" type="button">🏷️ স্টিকার বানান</button>'+
 '<button class="mt-btn" id="mtStickerDl" type="button">⬇️ স্টিকার ডাউনলোড</button></div>'+
 '<p class="mt-msg" id="mtStickerMsg"></p></section>';
 var modern=document.getElementById("modernPack");
 if(modern&&modern.parentNode===host)host.insertBefore(wrap,modern);else host.appendChild(wrap);
 $("#mtCardMake").addEventListener("click",drawCard);
 $("#mtCardDl").addEventListener("click",function(){drawCard();setTimeout(function(){dl($("#mtCardCanvas").toDataURL("image/png"),"raseljoy-member-card.png")},350)});
 $("#mtStickerMake").addEventListener("click",drawSticker);
 $("#mtStickerDl").addEventListener("click",function(){drawSticker();setTimeout(function(){dl($("#mtStickerCanvas").toDataURL("image/png"),"raseljoy-name-sticker.png")},350)});
 $("#mtDlCurrent").addEventListener("click",function(){
  var vids=[].slice.call(document.querySelectorAll(".rp-feed-video"));
  var v=vids.filter(function(x){return !x.paused})[0]||vids.filter(function(x){return x.currentSrc||x.src})[0];
  $("#mtDlMsg").textContent=(v&&downloadVideoEl(v))?"ডাউনলোড শুরু হয়েছে ✅":"এখন Gallery-তে গিয়ে ভিডিও চালু করে তার উপরকার ⬇️ ডাউনলোড বাটনে চাপ দিন।";
 });
 drawCard();drawSticker();
 addFeedButtons();
 new MutationObserver(addFeedButtons).observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build);else build();
var tries=0;var iv=setInterval(function(){tries++;if(document.getElementById("memberTools")||tries>20){clearInterval(iv);return}build()},500);
})();
