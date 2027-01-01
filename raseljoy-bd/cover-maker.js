/* Raseljoy BD neon duet video cover/thumbnail maker (2027-01-01).
   Member uploads 2 photos, edits text/name/group, preview free,
   download needs editor or Muse subscription (window.RaselSub). */
(function(){"use strict";
var CSS="#coverPage{position:fixed;inset:0;z-index:9996;background:linear-gradient(180deg,#16030c,#0d0207);color:#fff;overflow-y:auto;display:none;font-family:'Noto Sans Bengali',sans-serif}"+
"#coverPage.open{display:block}.cv-top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;padding:12px 14px;background:rgba(22,3,12,.96);border-bottom:2px solid rgba(245,197,66,.5)}"+
".cv-top b{font-size:20px;color:#ffd75e;flex:1}.cv-back{background:transparent;border:2px solid #f5c542;color:#ffd75e;border-radius:12px;padding:8px 14px;font-weight:800;font-size:16px;cursor:pointer}"+
".cv-wrap{max-width:680px;margin:0 auto;padding:14px 12px 90px}.cv-card{background:linear-gradient(160deg,#1c0510,#2b0714);border:2px solid rgba(245,197,66,.55);border-radius:18px;padding:16px}"+
".cv-card label{display:block;margin:12px 0 4px;font-weight:700}.cv-card input,.cv-card textarea{width:100%;box-sizing:border-box;padding:11px;border-radius:12px;border:1px solid rgba(245,197,66,.5);background:#12030a;color:#fff;font-size:16px}"+
".cv-row{display:flex;gap:8px}.cv-row>*{flex:1;min-width:0}.cv-btn{display:block;width:100%;padding:14px;border:none;border-radius:14px;background:linear-gradient(90deg,#0891b2,#db2777);color:#fff;font-weight:800;font-size:17px;cursor:pointer;margin:12px 0 0}"+
".cv-note{background:rgba(245,197,66,.12);border:1px solid rgba(245,197,66,.45);border-radius:12px;padding:10px;margin:0 0 12px;line-height:1.6}"+
"#cvCanvas{width:100%;max-width:420px;display:block;margin:14px auto 4px;border-radius:16px;border:2px solid #22d3ee}.cv-msg{color:#ffe9a8;font-weight:600;min-height:22px;text-align:center}";
var page,canvas,ctx,img1=null,img2=null;
function val(id){var e=page.querySelector(id);return e?e.value.trim():"";}
function hasSub(){return !!(window.RaselSub&&window.RaselSub.has&&window.RaselSub.has());}
function gate(){if(hasSub())return true;if(window.RaselSub&&window.RaselSub.popup)window.RaselSub.popup();else alert("ডাউনলোড করতে সাবস্ক্রিপশন নিন 💳 এডিট পেজের সাবস্ক্রিপশন আইকনে চাপ দিন।");return false;}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function fit(text,maxW,start,weight){var s=start;ctx.font=(weight||800)+" "+s+"px 'Noto Sans Bengali',sans-serif";while(ctx.measureText(text).width>maxW&&s>24){s-=4;ctx.font=(weight||800)+" "+s+"px 'Noto Sans Bengali',sans-serif";}return s;}
function pill(cx,cy,text,fill,maxW,size){fit(text,maxW,size);var w=Math.min(980,ctx.measureText(text).width+90),h=size+44;ctx.fillStyle=fill;rr(cx-w/2,cy-h/2,w,h,h/2);ctx.fill();ctx.lineWidth=5;ctx.strokeStyle="#fff";ctx.stroke();ctx.fillStyle="#fff";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(text,cx,cy+3);}
function drawPhoto(img,x,y,w,h,color,label){ctx.save();rr(x,y,w,h,42);ctx.clip();
 if(img){var sc=Math.max(w/img.naturalWidth,h/img.naturalHeight),dw=img.naturalWidth*sc,dh=img.naturalHeight*sc;ctx.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);}
 else{var g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,color==="#22d3ee"?"#7c3aed":"#be123c");g.addColorStop(1,"#111827");ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
  ctx.fillStyle="rgba(255,255,255,.9)";ctx.beginPath();ctx.arc(x+w/2,y+h*0.36,74,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(x+w/2,y+h*0.78,118,105,0,Math.PI,0);ctx.fill();
  ctx.font="800 40px 'Noto Sans Bengali',sans-serif";ctx.textAlign="center";ctx.fillStyle="#fff";ctx.fillText(label,x+w/2,y+h-42);}
 ctx.restore();ctx.lineWidth=9;ctx.strokeStyle=color;rr(x,y,w,h,42);ctx.stroke();}
function draw(){if(!ctx)return;var W=1080,H=1920;
 var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#171554");g.addColorStop(.55,"#3b0764");g.addColorStop(1,"#083344");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 /* sparkles (fixed positions, rich neon background) */
 var sp=[[90,180],[960,150],[150,430],[930,470],[80,1500],[990,1460],[210,1760],[880,1790],[540,90],[330,1550],[760,1600],[120,900],[970,920]];
 sp.forEach(function(p,i){ctx.strokeStyle=i%2?"#f472b6":"#67e8f9";ctx.lineWidth=5;var s=16+(i%3)*6;ctx.beginPath();ctx.moveTo(p[0]-s,p[1]);ctx.lineTo(p[0]+s,p[1]);ctx.moveTo(p[0],p[1]-s);ctx.lineTo(p[0],p[1]+s);ctx.stroke();});
 ctx.lineWidth=10;ctx.strokeStyle="#22d3ee";rr(22,22,W-44,H-44,52);ctx.stroke();
 pill(540,112,val("#cvCat")||"কাপল ডান্স","#0891b2",760,58);
 var lines=(val("#cvTitle")||"তালে তালে\nদুজনের ডান্স!").split("\n").filter(Boolean).slice(0,2);
 ctx.textAlign="center";ctx.textBaseline="middle";
 lines.forEach(function(t,i){fit(t,940,118);ctx.lineJoin="round";ctx.lineWidth=22;ctx.strokeStyle="#000";ctx.strokeText(t,540,268+i*138);ctx.fillStyle="#fff";ctx.fillText(t,540,268+i*138);});
 drawPhoto(img1,42,578,492,842,"#22d3ee","ছবি ১ দিন");
 drawPhoto(img2,546,578,492,842,"#ec4899","ছবি ২ দিন");
 ctx.beginPath();ctx.arc(540,999,92,0,7);ctx.fillStyle="#facc15";ctx.fill();ctx.lineWidth=8;ctx.strokeStyle="#fff";ctx.stroke();
 ctx.font="900 76px Arial,sans-serif";ctx.fillStyle="#6d28d9";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("VS",540,1003);
 pill(540,1512,(val("#cvName1")||"Arif")+" + "+(val("#cvName2")||"Riya"),"#db2777",820,62);
 var bottom=val("#cvBottom")||"কেমন লাগলো কমেন্টে জানান";fit(bottom,940,64);ctx.lineJoin="round";ctx.lineWidth=14;ctx.strokeStyle="#000";ctx.strokeText(bottom,540,1660);ctx.fillStyle="#a5f3fc";ctx.fillText(bottom,540,1660);
 var group=val("#cvGroup")||"Rasel Fan's Group";fit(group,900,48);ctx.lineWidth=10;ctx.strokeStyle="#000";ctx.strokeText(group,540,1782);ctx.fillStyle="#f9a8d4";ctx.fillText(group,540,1782);
}
function load(file,which){if(!file)return;var im=new Image();im.onload=function(){if(which===1)img1=im;else img2=im;draw();msg("✅ ছবি বসেছে — প্রিভিউ ফ্রি, ডাউনলোডে সাবস্ক্রিপশন লাগবে।");};im.onerror=function(){msg("ছবিটা পড়া যায়নি, অন্য ছবি দিন 🙏");};im.src=URL.createObjectURL(file);}
function msg(t){var m=page.querySelector(".cv-msg");if(m)m.textContent=t;}
function build(){if(document.getElementById("coverPage"))return;
 var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
 page=document.createElement("div");page.id="coverPage";
 page.innerHTML='<div class="cv-top"><button class="cv-back" type="button">⬅ ফিরুন</button><b>🖼️ ভিডিও কভার মেকার</b></div>'+
 '<div class="cv-wrap"><div class="cv-card"><div class="cv-note">দুইটা ছবি দিন, লেখা বদলান — <b>প্রিভিউ সবার জন্য ফ্রি</b> ❤️ ডাউনলোড করতে সাবস্ক্রিপশন লাগবে। কভার সাইজ 1080×1920 (TikTok/Reels)।</div>'+
 '<div class="cv-row"><div><label>📷 ছবি ১ (বাঁয়ে)</label><input type="file" id="cvFile1" accept="image/*"></div><div><label>📷 ছবি ২ (ডানে)</label><input type="file" id="cvFile2" accept="image/*"></div></div>'+
 '<label>🏷️ উপরের ছোট লেখা</label><input id="cvCat" value="কাপল ডান্স">'+
 '<label>✍️ বড় লেখা (২ লাইন)</label><textarea id="cvTitle" rows="2">তালে তালে\nদুজনের ডান্স!</textarea>'+
 '<div class="cv-row"><div><label>👤 নাম ১</label><input id="cvName1" value="Arif"></div><div><label>👤 নাম ২</label><input id="cvName2" value="Riya"></div></div>'+
 '<label>💬 নিচের লেখা</label><input id="cvBottom" value="কেমন লাগলো কমেন্টে জানান">'+
 '<label>👑 গ্রুপের নাম</label><input id="cvGroup" value="Rasel Fan\'s Group">'+
 '<canvas id="cvCanvas" width="1080" height="1920"></canvas><p class="cv-msg"></p>'+
 '<button class="cv-btn" id="cvDl" type="button">⬇️ কভার ডাউনলোড করুন</button></div></div>';
 document.body.appendChild(page);
 canvas=page.querySelector("#cvCanvas");ctx=canvas.getContext("2d");draw();
 page.querySelector(".cv-back").onclick=function(){page.classList.remove("open");document.body.style.overflow="";};
 page.querySelector("#cvFile1").onchange=function(e){load(e.target.files[0],1);};
 page.querySelector("#cvFile2").onchange=function(e){load(e.target.files[0],2);};
 ["#cvCat","#cvTitle","#cvName1","#cvName2","#cvBottom","#cvGroup"].forEach(function(id){page.querySelector(id).addEventListener("input",draw);});
 page.querySelector("#cvDl").onclick=function(){draw();if(!gate())return;canvas.toBlob(function(b){var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="raseljoy-video-cover.jpg";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},4000);msg("✅ কভার ডাউনলোড হয়েছে!");},"image/jpeg",0.92);};
 /* entry button inside edit grid, before VIP/subscription */
 var tries=0,iv=setInterval(function(){tries++;var eg=document.getElementById("epGrid");
  if(eg&&!document.getElementById("coverEntry")){var b=document.createElement("button");b.className="ep-tool";b.type="button";b.id="coverEntry";
   b.innerHTML='<span class="ic">🖼️</span><span class="lb">ভিডিও কভার</span>';
   b.onclick=function(){page.classList.add("open");document.body.style.overflow="hidden";page.scrollTop=0;draw();};
   var anchor=document.getElementById("vipEntry");if(!anchor){eg.querySelectorAll(".ep-tool").forEach(function(x){if(x.textContent.indexOf("সাবস্ক্রিপশন")>=0)anchor=x;});}
   if(anchor)eg.insertBefore(b,anchor);else eg.appendChild(b);}
  if(document.getElementById("coverEntry")||tries>40)clearInterval(iv);},500);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build);else build();
window.RaselCoverMaker={draw:draw};
})();
