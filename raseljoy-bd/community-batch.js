/* Raseljoy BD community batch: caption, hashtag, background, profile frame,
   welcome, thanks, best editor vote, group photos, group songs (Super Admin
   + Admin upload), calendar, best DP/poster 5-star vote.
   Local tools run on the phone (free). Shared lists use small Firestore docs.
   Nothing previous is removed. */
import { getApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, doc, getDoc, getDocs, addDoc, setDoc, deleteDoc, query, where, orderBy, limit, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const SUPER_EMAILS=["abkrim343434@gmail.com","abkarim343434@gmail.com","mdsumonmiah353535@gmail.com"];
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const bn=n=>Number(n||0).toLocaleString("bn-BD");
let user=null, role="member";
const isSuper=()=>role==="superAdmin";
const isAdmin=()=>role==="superAdmin"||role==="folderAdmin";
let db=null; try{ db=getFirestore(getApp()); }catch(e){}

function dl(href,name){const a=document.createElement("a");a.href=href;a.download=name;document.body.appendChild(a);a.click();a.remove();}
async function copyText(t,msgEl){try{await navigator.clipboard.writeText(t);if(msgEl)msgEl.textContent="কপি হয়েছে ✅ যেখানে খুশি পেস্ট করুন।";}catch(e){if(msgEl)msgEl.textContent="কপি হয়নি, লেখাটা চেপে ধরে কপি করুন।";}}
function loadImgFile(file){return new Promise(res=>{if(!file)return res(null);const img=new Image();img.onload=()=>res(img);img.onerror=()=>res(null);img.src=URL.createObjectURL(file);});}
async function smallDataUrl(file,max=640,q=.72){
  const img=await loadImgFile(file); if(!img) return "";
  const s=Math.min(1,max/Math.max(img.width,img.height));
  const c=document.createElement("canvas");c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);
  c.getContext("2d").drawImage(img,0,0,c.width,c.height);
  let url=c.toDataURL("image/jpeg",q);
  if(url.length>260000) url=c.toDataURL("image/jpeg",.5);
  return url;
}
function roundRect(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();}
function fitFont(x,text,maxW,start,weight){let s=start;x.font=(weight||800)+" "+s+"px 'Noto Sans Bengali',sans-serif";while(x.measureText(text).width>maxW&&s>16){s-=2;x.font=(weight||800)+" "+s+"px 'Noto Sans Bengali',sans-serif";}return s;}
function goldCard(x,W,H,title){
  const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,"#1a1205");g.addColorStop(.55,"#3a2a08");g.addColorStop(1,"#120c02");
  x.fillStyle=g;x.fillRect(0,0,W,H);
  x.strokeStyle="#f5c542";x.lineWidth=10;roundRect(x,24,24,W-48,H-48,42);x.stroke();
  x.textAlign="center";x.fillStyle="#ffd76a";x.font="800 52px 'Noto Sans Bengali',sans-serif";
  x.fillText("♛ Raseljoy BD",W/2,110);
  x.fillStyle="#fff3cf";x.font="700 36px 'Noto Sans Bengali',sans-serif";x.fillText(title,W/2,162);
}
async function drawPersonCard(canvasId,fileId,name,line,title){
  const c=$(canvasId);if(!c)return;const x=c.getContext("2d");const W=c.width,H=c.height;
  goldCard(x,W,H,title);
  const img=await loadImgFile($(fileId).files[0]);
  const cx=W/2,cy=H*0.46,r=Math.min(W,H)*0.20;
  x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.clip();
  if(img){const s=Math.max(2*r/img.width,2*r/img.height);x.drawImage(img,cx-img.width*s/2,cy-img.height*s/2,img.width*s,img.height*s);}
  else{x.fillStyle="#5a430e";x.fillRect(cx-r,cy-r,2*r,2*r);x.fillStyle="#ffd76a";x.font="800 110px sans-serif";x.fillText("👑",cx,cy+40);}
  x.restore();x.strokeStyle="#f5c542";x.lineWidth=9;x.beginPath();x.arc(cx,cy,r+5,0,7);x.stroke();
  x.fillStyle="#ffffff";fitFont(x,name,W-120,60);x.fillText(name,cx,cy+r+86);
  x.fillStyle="#ffd76a";fitFont(x,line,W-120,38,700);x.fillText(line,cx,cy+r+142);
  x.fillStyle="#e8d9a8";x.font="600 30px 'Noto Sans Bengali',sans-serif";
  x.fillText("Rasel Fan's Group ❤️ সবার ভালোবাসা ও সাপোর্ট চাই",cx,H-56);
}

/* ---------- shared lists ---------- */
async function fetchList(col,n=60){
  if(!db) return [];
  const snap=await getDocs(query(collection(db,col),orderBy("createdAt","desc"),limit(n)));
  return snap.docs.map(d=>({id:d.id,...d.data()}));
}
function needLogin(msgEl){ if(msgEl)msgEl.textContent="আগে Google দিয়ে লগইন করুন, তারপর আবার চেষ্টা করুন।"; }
function rulesHint(msgEl){ if(msgEl)msgEl.textContent="এখনো চালু হয়নি — Super Admin-কে Firebase Rules একবার Publish করতে হবে, তারপর এটা কাজ করবে।"; }

/* Direct audio-file songs (free): the phone re-encodes the song small
   (mono MP3 64kbps) and it is stored as base64 chunks in Firestore
   (groupSongChunks), because free Firebase has no file storage here.
   Playback downloads the chunks once and plays from a blob. */
const songBlobCache={};
async function loadFileSong(s){
  if(songBlobCache[s.id])return songBlobCache[s.id];
  const snap=await getDocs(query(collection(db,"groupSongChunks"),where("songId","==",s.id)));
  const parts=snap.docs.map(d=>d.data()).sort((a,b)=>a.idx-b.idx);
  if(!parts.length||parts.length!==Number(s.chunks))throw new Error("chunks missing");
  const b64=parts.map(p=>p.data).join("");
  const bin=atob(b64),bytes=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
  const url=URL.createObjectURL(new Blob([bytes],{type:s.mime||"audio/mpeg"}));
  songBlobCache[s.id]=url;return url;
}
async function renderSongs(){
  const box=$("#cbSongList");if(!box)return;
  try{
    const songs=await fetchList("groupSongs",40);
    box.innerHTML=songs.length?songs.map(s=>`<div class="cb-item"><b>🎵 ${esc(s.title||"গ্রুপের গান")}</b><small>আপলোড: ${esc(s.by||"Admin")}${s.kind==="file"?" · 📁 ফাইল থেকে":""}</small>${s.kind==="file"
      ?`<audio controls preload="none" data-song-audio="${s.id}"></audio><button class="cb-mini" data-song-play="${s.id}" type="button">▶️ গান চালান</button>`
      :`<audio controls preload="none" src="${esc(s.url)}"></audio>`}<button class="cb-mini" data-song-dl="${s.id}" type="button">⬇️ ডাউনলোড করুন</button>${(isSuper()||(user&&s.uid===user.uid))?`<button class="cb-mini" data-song-del="${s.id}" type="button">🗑️ মুছুন</button>`:""}</div>`).join("")
      :'<p class="cb-note">এখনো কোনো গান যোগ হয়নি। Super Admin ও Admin গান যোগ করলে এখানে শুনতে পারবেন 🎵</p>';
    box.querySelectorAll("[data-song-play]").forEach(b=>b.onclick=async()=>{
      const s=songs.find(x=>x.id===b.dataset.songPlay);if(!s)return;
      const audio=box.querySelector(`[data-song-audio="${s.id}"]`);
      b.textContent="⏳ গান লোড হচ্ছে…";b.disabled=true;
      try{audio.src=await loadFileSong(s);b.remove();audio.play().catch(()=>{});}
      catch(e){b.disabled=false;b.textContent="▶️ আবার চেষ্টা করুন";rulesHint($("#cbSongMsg"));}
    });
    box.querySelectorAll("[data-song-dl]").forEach(b=>b.onclick=async()=>{
      const s=songs.find(x=>x.id===b.dataset.songDl);if(!s)return;
      const ext=s.kind==="file"?((s.mime||"").includes("mp4")||(s.mime||"").includes("m4a")?"m4a":(s.mime||"").includes("ogg")?"ogg":(s.mime||"").includes("wav")?"wav":"mp3")
        :(((s.url||"").split("?")[0].match(/\.(mp3|m4a|ogg|wav)$/i)||[])[1]||"mp3").toLowerCase();
      const name=((s.title||"Raseljoy BD song").replace(/[\\/:*?"<>|]+/g," ").trim()||"Raseljoy BD song")+"."+ext;
      b.disabled=true;const oldText=b.textContent;b.textContent="⏳ ডাউনলোড হচ্ছে…";
      try{
        if(s.kind==="file"){ dl(await loadFileSong(s),name); }
        else{
          try{ const r=await fetch(s.url); if(!r.ok)throw new Error("fetch"); const u=URL.createObjectURL(await r.blob()); dl(u,name); setTimeout(()=>URL.revokeObjectURL(u),4000); }
          catch(e){ dl(s.url,name); const m=$("#cbSongMsg"); if(m)m.textContent="গানটা নতুন পেজে খুললে সেখান থেকে সেভ/ডাউনলোড করুন 🎵"; }
        }
        const m=$("#cbSongMsg"); if(m&&!m.textContent)m.textContent="ডাউনলোড শুরু হয়েছে ✅ ফোনের Download ফোল্ডারে পাবেন।";
      }catch(e){ rulesHint($("#cbSongMsg")); }
      b.disabled=false;b.textContent=oldText;
    });
    box.querySelectorAll("[data-song-del]").forEach(b=>b.onclick=async()=>{
      if(!confirm("গানটা মুছে ফেলবেন?"))return;
      try{
        const s=songs.find(x=>x.id===b.dataset.songDel);
        if(s&&s.kind==="file"){
          const snap=await getDocs(query(collection(db,"groupSongChunks"),where("songId","==",s.id)));
          for(const d of snap.docs)await deleteDoc(d.ref);
        }
        await deleteDoc(doc(db,"groupSongs",b.dataset.songDel));renderSongs();
      }catch(e){rulesHint($("#cbSongMsg"));}
    });
  }catch(e){ box.innerHTML='<p class="cb-note">গানের তালিকা এখন লোড হচ্ছে না। Super Admin Firebase Rules Publish করলেই চালু হবে।</p>'; }
}
async function renderPhotos(){
  const box=$("#cbPhotoGrid");if(!box)return;
  try{
    const photos=await fetchList("groupPhotos",40);
    box.innerHTML=photos.length?photos.map(p=>`<figure class="cb-photo"><img src="${esc(p.imageUrl)}" alt="" loading="lazy"><figcaption>${esc(p.caption||"")}<small>${esc(p.name||"")}</small></figcaption>${(isSuper()||(user&&p.uid===user.uid))?`<button class="cb-mini" data-photo-del="${p.id}" type="button">🗑️</button>`:""}</figure>`).join("")
      :'<p class="cb-note">এখনো ছবি নেই। লগইন করে গ্রুপের ছবি যোগ করুন 📸</p>';
    box.querySelectorAll("[data-photo-del]").forEach(b=>b.onclick=async()=>{if(!confirm("ছবিটা মুছে ফেলবেন?"))return;try{await deleteDoc(doc(db,"groupPhotos",b.dataset.photoDel));renderPhotos();}catch(e){rulesHint($("#cbPhotoMsg"));}});
  }catch(e){ box.innerHTML='<p class="cb-note">ছবি এখন লোড হচ্ছে না। Super Admin Firebase Rules Publish করলেই চালু হবে।</p>'; }
}
async function renderEntries(cat,listId){
  const box=$(listId);if(!box)return;
  try{
    const [entries,votes]=await Promise.all([fetchList("editorEntries",80),fetchList("starVotes",300).catch(()=>[])]);
    const mine={}; votes.forEach(v=>{if(user&&v.uid===user.uid)mine[v.entryId]=v.stars;});
    const agg={}; votes.forEach(v=>{agg[v.entryId]=agg[v.entryId]||{sum:0,n:0};agg[v.entryId].sum+=Number(v.stars)||0;agg[v.entryId].n++;});
    const list=entries.filter(e=>e.category===cat)
      .sort((a,b)=>{const A=agg[a.id]||{sum:0,n:0},B=agg[b.id]||{sum:0,n:0};return (B.n?B.sum/B.n:0)-(A.n?A.sum/A.n:0)||B.sum-A.sum;});
    box.innerHTML=list.length?list.map((e,i)=>{
      const a=agg[e.id]||{sum:0,n:0};const avg=a.n?(a.sum/a.n):0;
      const stars=[1,2,3,4,5].map(n=>`<button type="button" class="cb-star${mine[e.id]>=n?" on":""}" data-vote="${e.id}" data-stars="${n}" aria-label="${n} স্টার">★</button>`).join("");
      return `<div class="cb-entry"><div class="cb-rank">${i===0&&a.n?"👑":"#"+bn(i+1)}</div><img src="${esc(e.imageUrl)}" alt="" loading="lazy"><b>${esc(e.title||"")}</b><small>✂️ ${esc(e.name||"")}</small><div class="cb-avg">${a.n?"⭐ "+avg.toFixed(1)+" / ৫ · "+bn(a.n)+" জনের ভোট":"এখনো ভোট পড়েনি"}</div><div class="cb-stars">${stars}</div><small>${mine[e.id]?"আপনার ভোট: "+bn(mine[e.id])+" স্টার (বদলাতে আবার চাপ দিন)":"ভালো লাগলে স্টারে চাপ দিয়ে ভোট দিন"}</small>${(isSuper()||(user&&e.uid===user.uid))?`<button class="cb-mini" data-entry-del="${e.id}" type="button">🗑️ মুছুন</button>`:""}</div>`;
    }).join(""):'<p class="cb-note">এখনো কিছু জমা পড়েনি। লগইন করে প্রথমটা জমা দিন ⭐</p>';
    box.querySelectorAll("[data-vote]").forEach(b=>b.onclick=async()=>{
      if(!user)return needLogin($(msgFor(cat)));
      try{
        await setDoc(doc(db,"starVotes",user.uid+"_"+b.dataset.vote),
          {entryId:b.dataset.vote,category:cat,uid:user.uid,stars:Number(b.dataset.stars),createdAt:serverTimestamp()});
        renderEntries(cat,listId);
      }catch(e){rulesHint($(msgFor(cat)));}
    });
    box.querySelectorAll("[data-entry-del]").forEach(b=>b.onclick=async()=>{if(!confirm("এটা মুছে ফেলবেন?"))return;try{await deleteDoc(doc(db,"editorEntries",b.dataset.entryDel));renderEntries(cat,listId);}catch(e){rulesHint($(msgFor(cat)));}});
  }catch(e){ box.innerHTML='<p class="cb-note">ভোটের তালিকা এখন লোড হচ্ছে না। Super Admin Firebase Rules Publish করলেই চালু হবে।</p>'; }
}
function msgFor(cat){return cat==="editor"?"#cbEditorMsg":cat==="bestedit"?"#cbBestEditMsg":"#cbDpMsg";}
function refreshShared(){ renderSongs(); renderPhotos(); renderEntries("editor","#cbEditorList"); renderEntries("dp","#cbDpList"); renderEntries("bestedit","#cbBestEditList"); updateSongForm(); }
function updateSongForm(){
  const f=$("#cbSongForm"); if(!f)return;
  f.style.display=isAdmin()?"":"none";
  const note=$("#cbSongAdminNote");
  if(note)note.textContent=isAdmin()?"আপনি Super Admin/Admin — গান যোগ করতে পারবেন ✅":"গান শুধু Super Admin ও Admin আপলোড করতে পারবেন। সবাই শুনতে ও ডাউনলোড করতে পারবেন 🎵⬇️";
}

/* ---------- calendar ---------- */
function renderCalendar(){
  const box=$("#cbCalGrid");if(!box)return;
  const now=new Date();let y=Number(localStorage.getItem("cbCalY"))||now.getFullYear();
  let m=localStorage.getItem("cbCalM")===null?now.getMonth():Number(localStorage.getItem("cbCalM"));
  const events=JSON.parse(localStorage.getItem("cbEvents")||"{}");
  const first=new Date(y,m,1),days=new Date(y,m+1,0).getDate(),start=first.getDay();
  const monthName=first.toLocaleDateString("bn-BD",{month:"long",year:"numeric"});
  $("#cbCalTitle").textContent="📅 "+monthName;
  let html=["রবি","সোম","মঙ্গল","বুধ","বৃহঃ","শুক্র","শনি"].map(d=>`<div class="cb-cal-h">${d}</div>`).join("");
  for(let i=0;i<start;i++)html+='<div class="cb-cal-d empty"></div>';
  for(let d=1;d<=days;d++){
    const key=y+"-"+String(m+1).padStart(2,"0")+"-"+String(d).padStart(2,"0");
    const isPk=(y===2027&&m===0&&d===13), isToday=(y===now.getFullYear()&&m===now.getMonth()&&d===now.getDate());
    html+=`<button type="button" class="cb-cal-d${isToday?" today":""}${isPk?" pk":""}" data-cal="${key}">${bn(d)}${isPk?"<small>🔥 PK</small>":""}${events[key]?"<small>⭐</small>":""}</button>`;
  }
  box.innerHTML=html;
  box.querySelectorAll("[data-cal]").forEach(b=>b.onclick=()=>{
    const key=b.dataset.cal;$("#cbCalDate").value=key;
    const ev=JSON.parse(localStorage.getItem("cbEvents")||"{}");
    $("#cbCalMsg").textContent=key==="2027-01-13"?"🔥 ১৩ জানুয়ারি রাত ১০টা (ওমান) বিগ PK ম্যাচ!":(ev[key]?"⭐ "+key+": "+ev[key]:"এই তারিখে কিছু লিখে সেভ করতে পারবেন।");
  });
  const list=Object.entries(events).sort().map(([k,v])=>`<div class="cb-item"><b>⭐ ${esc(k)}</b><small>${esc(v)}</small></div>`).join("");
  $("#cbCalEvents").innerHTML='<div class="cb-item"><b>🔥 ২০২৭-০১-১৩</b><small>বিগ PK ম্যাচ — ওমান রাত ১০টা · বাংলাদেশ ১৪ জানুয়ারি রাত ১২টা</small></div>'+list;
}

/* ---------- build ---------- */
function build(){
  if(document.getElementById("communityBatch"))return;
  const host=document.getElementById("newPageBody")||document.getElementById("newPage");
  if(!host){setTimeout(build,500);return;}
  const wrap=document.createElement("div");wrap.id="communityBatch";
  wrap.innerHTML=`
  <section class="cb-card cb-caption"><h3>✍️ ভিডিও ক্যাপশন তৈরি</h3>
    <p>গানের নাম আর ধরন বেছে নিলেই সুন্দর ক্যাপশন তৈরি — কপি করে TikTok/Facebook-এ পেস্ট করুন।</p>
    <label>🎵 গানের নাম (চাইলে)</label><input class="cb-in" id="cbCapSong" placeholder="যেমন: চুরা চুরা চুরেআনি">
    <label>🎬 ভিডিওর ধরন</label><select class="cb-in" id="cbCapType">
      <option value="dance">💜 Couple Dance</option><option value="pk">🔥 PK ম্যাচ</option>
      <option value="sad">💔 কষ্টের / রোমান্টিক</option><option value="congrats">🎉 অভিনন্দন</option></select>
    <label>👤 আপনার নাম</label><input class="cb-in" id="cbCapName" value="Sumon The Legend">
    <div class="cb-row"><button class="cb-btn" id="cbCapMake" type="button">✍️ ক্যাপশন বানান</button>
    <button class="cb-btn ghost" id="cbCapCopy" type="button">📋 কপি করুন</button></div>
    <textarea class="cb-in cb-out" id="cbCapOut" rows="6" readonly></textarea><p class="cb-msg" id="cbCapMsg"></p></section>

  <section class="cb-card cb-hashtag"><h3>#️⃣ হ্যাশট্যাগ তৈরি</h3>
    <p>বিষয় বেছে নিলে ভিউ বাড়ানোর মতো হ্যাশট্যাগ সাজিয়ে দেবে।</p>
    <label>🎯 বিষয়</label><select class="cb-in" id="cbHashType">
      <option value="dance">💜 ডান্স</option><option value="pk">🔥 PK ম্যাচ</option>
      <option value="sad">💔 কষ্টের</option><option value="love">❤️ ভালোবাসা</option></select>
    <label>➕ নিজের শব্দ (চাইলে, কমা দিয়ে)</label><input class="cb-in" id="cbHashExtra" placeholder="যেমন: oman, probashi">
    <div class="cb-row"><button class="cb-btn" id="cbHashMake" type="button">#️⃣ হ্যাশট্যাগ বানান</button>
    <button class="cb-btn ghost" id="cbHashCopy" type="button">📋 কপি করুন</button></div>
    <textarea class="cb-in cb-out" id="cbHashOut" rows="3" readonly></textarea><p class="cb-msg" id="cbHashMsg"></p></section>

  <section class="cb-card cb-background"><h3>🌄 ছবির ব্যাকগ্রাউন্ড বদল</h3>
    <p>ছবির পেছনে সোনালি/রঙিন ব্যাকগ্রাউন্ড বসিয়ে নতুন ছবি ডাউনলোড করুন।</p>
    <p class="cb-note">সত্যি কথা: ফ্রি ব্রাউজার অ্যাপে AI দিয়ে মানুষের পেছনের ব্যাকগ্রাউন্ড কেটে ফেলা যায় না। এখানে আপনার ছবিটা সুন্দর নতুন ব্যাকগ্রাউন্ডের উপর সাজানো হয়, চেহারা একদম অরিজিনাল থাকে।</p>
    <label>📷 আপনার ছবি</label><input type="file" accept="image/*" class="cb-in" id="cbBgPhoto">
    <label>🎨 ব্যাকগ্রাউন্ড স্টাইল</label><select class="cb-in" id="cbBgStyle">
      <option value="gold">👑 সোনালি রাজকীয়</option><option value="sunset">🌅 সূর্যাস্ত</option>
      <option value="night">🌙 রাতের আকাশ</option><option value="blur">🌀 ছবিরই ঝাপসা ব্যাকগ্রাউন্ড</option></select>
    <canvas class="cb-canvas" id="cbBgCanvas" width="1080" height="1350"></canvas>
    <div class="cb-row"><button class="cb-btn ghost" id="cbBgMake" type="button">🌄 বানান</button>
    <button class="cb-btn" id="cbBgDl" type="button">⬇️ ডাউনলোড</button></div><p class="cb-msg" id="cbBgMsg"></p></section>

  <section class="cb-card cb-profileframe"><h3>🖼️ প্রোফাইল ছবি সাজানো</h3>
    <p>নিজের ছবিতে সোনালি ফ্রেম আর নাম বসিয়ে প্রোফাইল ছবি (DP) বানান।</p>
    <label>👤 নাম</label><input class="cb-in" id="cbPfName" placeholder="যেমন: Sumon The Legend">
    <label>🎨 ফ্রেম স্টাইল</label><select class="cb-in" id="cbPfStyle">
      <option value="ring">👑 সোনালি গোল রিং</option><option value="royal">♛ রাজকীয় চারকোনা</option>
      <option value="glow">✨ ঝলমলে গ্লো</option></select>
    <label>📷 আপনার ছবি</label><input type="file" accept="image/*" class="cb-in" id="cbPfPhoto">
    <canvas class="cb-canvas cb-square" id="cbPfCanvas" width="1080" height="1080"></canvas>
    <div class="cb-row"><button class="cb-btn ghost" id="cbPfMake" type="button">🖼️ বানান</button>
    <button class="cb-btn" id="cbPfDl" type="button">⬇️ ডাউনলোড</button></div><p class="cb-msg" id="cbPfMsg"></p></section>

  <section class="cb-card cb-welcome"><h3>🎉 নতুন সদস্যকে স্বাগত</h3>
    <p>নতুন সদস্যের নাম আর ছবি দিয়ে স্বাগত কার্ড বানান, শেয়ার করুন।</p>
    <label>👤 নতুন সদস্যের নাম</label><input class="cb-in" id="cbWelName" placeholder="সদস্যের নাম">
    <label>📷 ছবি (চাইলে)</label><input type="file" accept="image/*" class="cb-in" id="cbWelPhoto">
    <canvas class="cb-canvas" id="cbWelCanvas" width="1080" height="1080"></canvas>
    <div class="cb-row"><button class="cb-btn ghost" id="cbWelMake" type="button">🎉 কার্ড বানান</button>
    <button class="cb-btn" id="cbWelDl" type="button">⬇️ ডাউনলোড</button>
    <button class="cb-btn ghost" id="cbWelCopy" type="button">📋 লেখা কপি</button></div><p class="cb-msg" id="cbWelMsg"></p></section>

  <section class="cb-card cb-thanks"><h3>🙏 ধন্যবাদ কার্ড</h3>
    <p>যে সাপোর্ট করেছেন, তার নামে ধন্যবাদ কার্ড বানিয়ে পাঠান।</p>
    <label>👤 কার নামে ধন্যবাদ</label><input class="cb-in" id="cbThName" placeholder="যেমন: Khalilur Rahman">
    <label>✍️ ধন্যবাদের লেখা</label><input class="cb-in" id="cbThLine" value="আপনার ভালোবাসা ও সাপোর্টের জন্য ধন্যবাদ ❤️">
    <label>📷 ছবি (চাইলে)</label><input type="file" accept="image/*" class="cb-in" id="cbThPhoto">
    <canvas class="cb-canvas" id="cbThCanvas" width="1080" height="1080"></canvas>
    <div class="cb-row"><button class="cb-btn ghost" id="cbThMake" type="button">🙏 কার্ড বানান</button>
    <button class="cb-btn" id="cbThDl" type="button">⬇️ ডাউনলোড</button>
    <button class="cb-btn ghost" id="cbThCopy" type="button">📋 লেখা কপি</button></div><p class="cb-msg" id="cbThMsg"></p></section>

  <section class="cb-card cb-editorvote"><h3>🏆 সেরা এডিটর ভোট</h3>
    <p>এডিটররা নিজের বানানো পোস্টার/DP জমা দেবেন, সবাই <b>৫ স্টার</b> দিয়ে ভোট দেবেন — যার স্টার বেশি, তিনিই সেরা 👑</p>
    <label>✂️ এডিটরের নাম</label><input class="cb-in" id="cbEdName" placeholder="আপনার নাম">
    <label>🖼️ পোস্টার/DP-র শিরোনাম</label><input class="cb-in" id="cbEdTitle" placeholder="যেমন: PK ম্যাচ পোস্টার">
    <label>📷 পোস্টার/DP ছবি</label><input type="file" accept="image/*" class="cb-in" id="cbEdPhoto">
    <div class="cb-row"><button class="cb-btn" id="cbEdSubmit" type="button">⭐ জমা দিন</button></div>
    <p class="cb-msg" id="cbEditorMsg"></p><div id="cbEditorList" class="cb-entries"></div></section>

  <section class="cb-card cb-groupphotos"><h3>📸 গ্রুপের ছবি গ্যালারি</h3>
    <p>সব সদস্যের ছবি এক জায়গায়। লগইন করে নিজের ছবি যোগ করুন।</p>
    <label>📷 ছবি</label><input type="file" accept="image/*" class="cb-in" id="cbPhotoFile">
    <label>✍️ ছবির লেখা (চাইলে)</label><input class="cb-in" id="cbPhotoCaption" placeholder="যেমন: লাইভের সেরা মুহূর্ত ❤️">
    <div class="cb-row"><button class="cb-btn" id="cbPhotoAdd" type="button">📸 ছবি যোগ করুন</button></div>
    <p class="cb-msg" id="cbPhotoMsg"></p><div id="cbPhotoGrid" class="cb-photos"></div></section>

  <section class="cb-card cb-groupsongs"><h3>🎵 গ্রুপের গান</h3>
    <p id="cbSongAdminNote" class="cb-note">গান শুধু Super Admin ও Admin আপলোড করতে পারবেন। সবাই শুনতে ও ডাউনলোড করতে পারবেন 🎵⬇️</p>
    <div id="cbSongForm" style="display:none">
      <label>🎵 গানের নাম (খালি রাখলে ফাইলের নাম)</label><input class="cb-in" id="cbSongTitle" placeholder="গানের নাম">
      <label>📁 গ্যালারি/ফোন থেকে গানের ফাইল</label><input type="file" accept="audio/*,.mp3,.m4a,.ogg,.wav" class="cb-in" id="cbSongFile">
      <p class="cb-note">ফোন থেকে সরাসরি গান আপলোড হবে ✅ ফ্রি রাখতে গানটা ফোনেই ছোট করে (64kbps) সেভ হয়, তাই শুনতে একটু হালকা কোয়ালিটি হবে। সবচেয়ে বেশি ৮ মিনিটের গান। আপলোডে কিছুক্ষণ সময় লাগতে পারে, পেজ বন্ধ করবেন না।</p>
      <label>🔗 অথবা গানের লিংক (MP3 লিংক)</label><input class="cb-in" id="cbSongUrl" placeholder="https://.../song.mp3">
      <div class="cb-row"><button class="cb-btn" id="cbSongAdd" type="button">🎵 গান আপলোড করুন</button></div>
    </div>
    <p class="cb-msg" id="cbSongMsg"></p><div id="cbSongList"></div></section>

  <section class="cb-card cb-calendar"><h3>📅 গ্রুপের ক্যালেন্ডার</h3>
    <p>PK ম্যাচের তারিখ আর নিজের গুরুত্বপূর্ণ তারিখ সেভ রাখুন (এই ফোনে সেভ থাকে)।</p>
    <div class="cb-row"><button class="cb-btn ghost" id="cbCalPrev" type="button">◀ আগের মাস</button>
    <button class="cb-btn ghost" id="cbCalNext" type="button">পরের মাস ▶</button></div>
    <h4 id="cbCalTitle" class="cb-cal-title"></h4>
    <div id="cbCalGrid" class="cb-cal"></div>
    <label>📌 তারিখ</label><input type="date" class="cb-in" id="cbCalDate">
    <label>✍️ ওই দিন কী আছে</label><input class="cb-in" id="cbCalText" placeholder="যেমন: লাইভ রাত ১০টা">
    <div class="cb-row"><button class="cb-btn" id="cbCalSave" type="button">📌 সেভ করুন</button></div>
    <p class="cb-msg" id="cbCalMsg"></p><div id="cbCalEvents"></div></section>

  <section class="cb-card cb-dpvote"><h3>⭐ সেরা DP / পোস্টার ভোট</h3>
    <p>নিজের বানানো DP বা পোস্টার জমা দিন, সবাই <b>৫ স্টার</b> দিয়ে ভোট দেবেন — সেরাটা উপরে উঠবে 👑</p>
    <label>👤 আপনার নাম</label><input class="cb-in" id="cbDpName" placeholder="আপনার নাম">
    <label>🖼️ DP/পোস্টারের শিরোনাম</label><input class="cb-in" id="cbDpTitle" placeholder="যেমন: সোনালি DP">
    <label>📷 DP/পোস্টার ছবি</label><input type="file" accept="image/*" class="cb-in" id="cbDpPhoto">
    <div class="cb-row"><button class="cb-btn" id="cbDpSubmit" type="button">⭐ জমা দিন</button></div>
    <p class="cb-msg" id="cbDpMsg"></p><div id="cbDpList" class="cb-entries"></div></section>

  <section class="cb-card cb-groupposter"><h3>👑 গ্রুপের পোস্টার</h3>
    <p>Rasel Fan's Group-এর সোনালি পোস্টার বানান — শিরোনাম, লেখা আর ছবি দিয়ে ডাউনলোড করে শেয়ার করুন।</p>
    <label>👑 পোস্টারের শিরোনাম</label><input class="cb-in" id="cbGpTitle" value="RASEL FAN'S GROUP">
    <label>✍️ নিচের লেখা</label><input class="cb-in" id="cbGpLine" value="সবার ভালোবাসা ও সাপোর্ট চাই ❤️">
    <label>👤 Editor-এর নাম (চাইলে)</label><input class="cb-in" id="cbGpEditor" placeholder="যেমন: Editor Sumon The Legend">
    <label>📷 ছবি (চাইলে)</label><input type="file" accept="image/*" class="cb-in" id="cbGpPhoto">
    <canvas class="cb-canvas" id="cbGpCanvas" width="1080" height="1350"></canvas>
    <div class="cb-row"><button class="cb-btn ghost" id="cbGpMake" type="button">👑 পোস্টার বানান</button>
    <button class="cb-btn" id="cbGpDl" type="button">⬇️ ডাউনলোড</button></div><p class="cb-msg" id="cbGpMsg"></p></section>

  <section class="cb-card cb-besteditvote"><h3>🎬 সেরা এডিট ভোট</h3>
    <p>নিজের সেরা এডিটের ছবি (ভিডিওর স্ক্রিনশট/কভার) জমা দিন, সবাই <b>৫ স্টার</b> দিয়ে ভোট দেবেন — সেরা এডিটটা উপরে উঠবে 👑</p>
    <label>✂️ আপনার নাম</label><input class="cb-in" id="cbBeName" placeholder="আপনার নাম">
    <label>🎬 এডিটের শিরোনাম</label><input class="cb-in" id="cbBeTitle" placeholder="যেমন: PK ম্যাচ এডিট">
    <label>📷 এডিটের ছবি / স্ক্রিনশট</label><input type="file" accept="image/*" class="cb-in" id="cbBePhoto">
    <div class="cb-row"><button class="cb-btn" id="cbBeSubmit" type="button">⭐ জমা দিন</button></div>
    <p class="cb-msg" id="cbBestEditMsg"></p><div id="cbBestEditList" class="cb-entries"></div></section>`;
  host.appendChild(wrap);

  /* caption */
  const capMake=()=>{
    const song=$("#cbCapSong").value.trim(),name=$("#cbCapName").value.trim()||"Sumon The Legend",t=$("#cbCapType").value;
    const lines={dance:["💜 Couple Dance 💜","👑 "+name+" | Raseljoy","সবার ভালোবাসা ও সাপোর্ট চাই 🥰","#CoupleDance #Raseljoy #SumonTheLegend #Bangladesh #fyp"],
      pk:["🔥 বিগ PK ম্যাচ 🔥","Raseljoy বনাম Ravi chand Thakuri 👑","১৩ জানুয়ারি রাত ১০টা (ওমান) — সবাই আসবেন, দাওয়াত রইল ❤️","#PKMatch #Raseljoy #RaselFansGroup #Bangladesh #fyp"],
      sad:["💔 কিছু কষ্ট শুধু নিজের কাছেই থাকে…","👑 "+name,"আপনাদের ভালোবাসাই আমার শক্তি ❤️","#SadRomantic #SumonTheLegend #Bangladesh #fyp"],
      congrats:["🎉 অভিনন্দন 🎉","Rasel Fan's Group-এর পক্ষ থেকে অনেক অনেক শুভেচ্ছা ❤️","👑 Editor: "+name,"#Congratulations #RaselFansGroup #Raseljoy #Bangladesh #fyp"]}[t];
    $("#cbCapOut").value=(song?song+"\n":"")+lines.join("\n");
  };
  $("#cbCapMake").onclick=capMake; capMake();
  $("#cbCapCopy").onclick=()=>{capMake();copyText($("#cbCapOut").value,$("#cbCapMsg"));};

  /* hashtag */
  const hashMake=()=>{
    const base={dance:["#CoupleDance","#Raseljoy","#SumonTheLegend","#DanceVideo","#Bangladesh","#fyp","#viral"],
      pk:["#PKMatch","#Raseljoy","#RaselFansGroup","#BigPK","#Bangladesh","#fyp","#live"],
      sad:["#SadRomantic","#KosterDuniya","#SumonTheLegend","#Bangladesh","#fyp","#sad"],
      love:["#Love","#Raseljoy","#SumonTheLegend","#Bangladesh","#fyp","#romantic"]}[ $("#cbHashType").value ];
    const extra=$("#cbHashExtra").value.split(",").map(s=>s.trim().replace(/\s+/g,"")).filter(Boolean).map(s=>s.startsWith("#")?s:"#"+s);
    $("#cbHashOut").value=[...new Set([...base,...extra])].slice(0,12).join(" ");
  };
  $("#cbHashMake").onclick=hashMake; hashMake();
  $("#cbHashCopy").onclick=()=>{hashMake();copyText($("#cbHashOut").value,$("#cbHashMsg"));};

  /* background */
  async function drawBg(){
    const c=$("#cbBgCanvas"),x=c.getContext("2d"),W=c.width,H=c.height,style=$("#cbBgStyle").value;
    const img=await loadImgFile($("#cbBgPhoto").files[0]);
    if(style==="blur"&&img){x.save();x.filter="blur(38px) brightness(.75)";const s=Math.max(W/img.width,H/img.height)*1.15;x.drawImage(img,(W-img.width*s)/2,(H-img.height*s)/2,img.width*s,img.height*s);x.restore();}
    else{
      const stops={gold:["#3a2a08","#8a6508","#1a1205"],sunset:["#ff9a3c","#c93a6b","#2a0e2e"],night:["#0b1030","#1c2a6b","#05060f"]}[style]||["#3a2a08","#8a6508","#1a1205"];
      const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,stops[0]);g.addColorStop(.55,stops[1]);g.addColorStop(1,stops[2]);
      x.fillStyle=g;x.fillRect(0,0,W,H);
      x.fillStyle="rgba(255,215,106,.8)";
      for(let i=0;i<70;i++){x.beginPath();x.arc(Math.random()*W,Math.random()*H,2+Math.random()*3,0,7);x.fill();}
    }
    x.textAlign="center";x.fillStyle="#ffd76a";x.font="800 54px 'Noto Sans Bengali',sans-serif";
    x.fillText("♛ Raseljoy BD",W/2,96);
    const bw=W-140,bh=H-300,bx=70,by=150;
    x.save();roundRect(x,bx,by,bw,bh,36);x.clip();
    if(img){const s=Math.max(bw/img.width,bh/img.height);x.drawImage(img,bx+(bw-img.width*s)/2,by+(bh-img.height*s)/2,img.width*s,img.height*s);}
    else{x.fillStyle="rgba(0,0,0,.45)";x.fillRect(bx,by,bw,bh);x.fillStyle="#ffd76a";x.font="800 150px sans-serif";x.fillText("👑",W/2,by+bh/2+50);}
    x.restore();x.strokeStyle="#f5c542";x.lineWidth=10;roundRect(x,bx,by,bw,bh,36);x.stroke();
    x.fillStyle="#fff3cf";x.font="700 38px 'Noto Sans Bengali',sans-serif";
    x.fillText("Rasel Fan's Group ❤️",W/2,H-62);
    $("#cbBgMsg").textContent=img?"তৈরি ✅ ডাউনলোড বাটনে চাপ দিন।":"আগে আপনার ছবি বেছে নিন 📷";
  }
  $("#cbBgMake").onclick=drawBg; drawBg();
  $("#cbBgDl").onclick=async()=>{await drawBg();dl($("#cbBgCanvas").toDataURL("image/png"),"raseljoy-background.png");};

  /* profile frame */
  async function drawPf(){
    const c=$("#cbPfCanvas"),x=c.getContext("2d"),W=c.width,style=$("#cbPfStyle").value;
    const name=$("#cbPfName").value.trim()||"Sumon The Legend";
    const img=await loadImgFile($("#cbPfPhoto").files[0]);
    x.clearRect(0,0,W,W);
    const g=x.createRadialGradient(W/2,W/2,80,W/2,W/2,720);g.addColorStop(0,"#3a2a08");g.addColorStop(1,"#120c02");
    x.fillStyle=g;x.fillRect(0,0,W,W);
    const cx=W/2,cy=470,r=330;
    if(style==="glow"){x.save();x.shadowColor="#ffd76a";x.shadowBlur=90;x.strokeStyle="#ffd76a";x.lineWidth=16;x.beginPath();x.arc(cx,cy,r+14,0,7);x.stroke();x.restore();}
    x.save();
    if(style==="royal"){roundRect(x,cx-r,cy-r,2*r,2*r,70);x.clip();}
    else{x.beginPath();x.arc(cx,cy,r,0,7);x.clip();}
    if(img){const s=Math.max(2*r/img.width,2*r/img.height);x.drawImage(img,cx-img.width*s/2,cy-img.height*s/2,img.width*s,img.height*s);}
    else{x.fillStyle="#5a430e";x.fillRect(cx-r,cy-r,2*r,2*r);x.fillStyle="#ffd76a";x.textAlign="center";x.font="800 240px sans-serif";x.fillText("👑",cx,cy+86);}
    x.restore();
    x.strokeStyle="#f5c542";x.lineWidth=18;
    if(style==="royal"){roundRect(x,cx-r,cy-r,2*r,2*r,70);x.stroke();}
    else{x.beginPath();x.arc(cx,cy,r+9,0,7);x.stroke();
      x.strokeStyle="rgba(245,197,66,.55)";x.lineWidth=5;x.beginPath();x.arc(cx,cy,r+34,0,7);x.stroke();}
    x.textAlign="center";x.fillStyle="#ffd76a";x.font="800 64px sans-serif";x.fillText("👑",cx,cy-r-38);
    x.fillStyle="#ffffff";fitFont(x,name,W-140,64);x.fillText(name,cx,cy+r+112);
    x.fillStyle="#ffd76a";x.font="700 40px 'Noto Sans Bengali',sans-serif";
    x.fillText("♛ Raseljoy BD · Rasel Fan's Group",cx,cy+r+172);
    $("#cbPfMsg").textContent=img?"প্রোফাইল ছবি তৈরি ✅ ডাউনলোড করুন।":"আগে আপনার ছবি বেছে নিন 📷";
  }
  $("#cbPfMake").onclick=drawPf; drawPf();
  $("#cbPfDl").onclick=async()=>{await drawPf();dl($("#cbPfCanvas").toDataURL("image/png"),"raseljoy-profile.png");};

  /* welcome / thanks */
  const drawWel=()=>drawPersonCard("#cbWelCanvas","#cbWelPhoto",$("#cbWelName").value.trim()||"নতুন সদস্য","🎉 Rasel Fan's Group-এ স্বাগতম!","🎉 স্বাগতম");
  const drawTh=()=>drawPersonCard("#cbThCanvas","#cbThPhoto",$("#cbThName").value.trim()||"প্রিয় সাপোর্টার",$("#cbThLine").value.trim()||"ধন্যবাদ ❤️","🙏 ধন্যবাদ");
  $("#cbWelMake").onclick=drawWel; drawWel();
  $("#cbWelDl").onclick=async()=>{await drawWel();dl($("#cbWelCanvas").toDataURL("image/png"),"raseljoy-welcome.png");};
  $("#cbWelCopy").onclick=()=>copyText("🎉 স্বাগতম "+($("#cbWelName").value.trim()||"")+"! Rasel Fan's Group-এ আপনাকে স্বাগত জানাই ❤️👑 সবার ভালোবাসা ও সাপোর্ট চাই 🥰",$("#cbWelMsg"));
  $("#cbThMake").onclick=drawTh; drawTh();
  $("#cbThDl").onclick=async()=>{await drawTh();dl($("#cbThCanvas").toDataURL("image/png"),"raseljoy-thanks.png");};
  $("#cbThCopy").onclick=()=>copyText("🙏 "+($("#cbThName").value.trim()||"")+" — "+($("#cbThLine").value.trim()||"ধন্যবাদ ❤️")+" 👑 Rasel Fan's Group",$("#cbThMsg"));

  /* group poster */
  async function drawGp(){
    const c=$("#cbGpCanvas"),x=c.getContext("2d"),W=c.width,H=c.height;
    const title=$("#cbGpTitle").value.trim()||"RASEL FAN'S GROUP";
    const line=$("#cbGpLine").value.trim()||"সবার ভালোবাসা ও সাপোর্ট চাই ❤️";
    const editor=$("#cbGpEditor").value.trim();
    const img=await loadImgFile($("#cbGpPhoto").files[0]);
    const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,"#1a1205");g.addColorStop(.5,"#4a350a");g.addColorStop(1,"#120c02");
    x.fillStyle=g;x.fillRect(0,0,W,H);
    x.fillStyle="rgba(255,215,106,.85)";
    for(let i=0;i<90;i++){x.beginPath();x.arc(Math.random()*W,Math.random()*H,2+Math.random()*3.5,0,7);x.fill();}
    x.strokeStyle="#f5c542";x.lineWidth=12;roundRect(x,28,28,W-56,H-56,46);x.stroke();
    x.textAlign="center";x.fillStyle="#ffd76a";x.font="800 92px sans-serif";x.fillText("👑",W/2,150);
    x.fillStyle="#ffd76a";fitFont(x,title,W-150,84);x.fillText(title,W/2,258);
    x.fillStyle="#fff3cf";x.font="700 42px 'Noto Sans Bengali',sans-serif";x.fillText("♛ Raseljoy BD",W/2,330);
    const cx=W/2,cy=700,r=300;
    x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.clip();
    if(img){const sc=Math.max(2*r/img.width,2*r/img.height);x.drawImage(img,cx-img.width*sc/2,cy-img.height*sc/2,img.width*sc,img.height*sc);}
    else{x.fillStyle="#5a430e";x.fillRect(cx-r,cy-r,2*r,2*r);x.fillStyle="#ffd76a";x.font="800 220px sans-serif";x.fillText("👑",cx,cy+80);}
    x.restore();x.strokeStyle="#f5c542";x.lineWidth=12;x.beginPath();x.arc(cx,cy,r+8,0,7);x.stroke();
    x.fillStyle="#ffffff";fitFont(x,line,W-150,52,700);x.fillText(line,cx,cy+r+104);
    if(editor){x.fillStyle="#ffd76a";fitFont(x,editor,W-150,40,700);x.fillText(editor,cx,cy+r+168);}
    $("#cbGpMsg").textContent="পোস্টার তৈরি ✅ ডাউনলোড বাটনে চাপ দিন।";
  }
  $("#cbGpMake").onclick=drawGp; drawGp();
  $("#cbGpDl").onclick=async()=>{await drawGp();dl($("#cbGpCanvas").toDataURL("image/png"),"rasel-fans-group-poster.png");};

  /* submissions */
  async function submitEntry(cat){
    const F={editor:["#cbEdName","#cbEdTitle","#cbEdPhoto","#cbEditorMsg","#cbEditorList","এডিটরের পোস্টার"],
      dp:["#cbDpName","#cbDpTitle","#cbDpPhoto","#cbDpMsg","#cbDpList","আমার DP"],
      bestedit:["#cbBeName","#cbBeTitle","#cbBePhoto","#cbBestEditMsg","#cbBestEditList","আমার সেরা এডিট"]}[cat];
    const name=$(F[0]).value.trim()||(user&&user.displayName)||"সদস্য";
    const title=$(F[1]).value.trim()||F[5];
    const file=$(F[2]).files[0];
    const msg=$(F[3]);
    if(!user)return needLogin(msg);
    if(!file){msg.textContent="আগে ছবি বেছে নিন 📷";return;}
    msg.textContent="জমা হচ্ছে…";
    try{
      const imageUrl=await smallDataUrl(file);
      await addDoc(collection(db,"editorEntries"),{category:cat,name,title,imageUrl,uid:user.uid,createdAt:serverTimestamp()});
      msg.textContent="জমা হয়েছে ✅ এখন সবাই স্টার দিয়ে ভোট দিতে পারবেন ⭐";
      renderEntries(cat,F[4]);
    }catch(e){rulesHint(msg);}
  }
  $("#cbEdSubmit").onclick=()=>submitEntry("editor");
  $("#cbDpSubmit").onclick=()=>submitEntry("dp");
  $("#cbBeSubmit").onclick=()=>submitEntry("bestedit");

  $("#cbPhotoAdd").onclick=async()=>{
    const msg=$("#cbPhotoMsg");const file=$("#cbPhotoFile").files[0];
    if(!user)return needLogin(msg);
    if(!file){msg.textContent="আগে ছবি বেছে নিন 📷";return;}
    msg.textContent="ছবি যোগ হচ্ছে…";
    try{
      const imageUrl=await smallDataUrl(file);
      await addDoc(collection(db,"groupPhotos"),{imageUrl,caption:$("#cbPhotoCaption").value.trim(),name:user.displayName||"সদস্য",uid:user.uid,createdAt:serverTimestamp()});
      msg.textContent="ছবি যোগ হয়েছে ✅";renderPhotos();
    }catch(e){rulesHint(msg);}
  };

  /* Re-encode on the phone to mono MP3 64kbps so free storage holds it.
     Falls back to the original file only if it is already small. */
  async function shrinkSong(file,msg){
    try{
      msg.textContent="🎵 গান ছোট করা হচ্ছে… একটু অপেক্ষা করুন।";
      const buf=await file.arrayBuffer();
      const AC=window.AudioContext||window.webkitAudioContext;
      const ctx=new AC();
      const decoded=await ctx.decodeAudioData(buf.slice(0));
      if(decoded.duration>8*60)throw new Error("too long");
      const rate=22050;
      const off=new OfflineAudioContext(1,Math.ceil(decoded.duration*rate),rate);
      const src=off.createBufferSource();src.buffer=decoded;src.connect(off.destination);src.start();
      const rendered=await off.startRendering();
      const samples=rendered.getChannelData(0);
      if(!window.lamejs){
        await new Promise((res,rej)=>{const s=document.createElement("script");
          s.src="https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js";
          s.onload=res;s.onerror=rej;document.head.appendChild(s);});
      }
      const enc=new window.lamejs.Mp3Encoder(1,rate,64);
      const out=[];
      for(let i=0;i<samples.length;i+=1152){
        const block=new Int16Array(Math.min(1152,samples.length-i));
        for(let j=0;j<block.length;j++){const v=Math.max(-1,Math.min(1,samples[i+j]));block[j]=v<0?v*32768:v*32767;}
        const d=enc.encodeBuffer(block);if(d.length)out.push(new Uint8Array(d));
        if(i%(1152*200)===0)msg.textContent="🎵 গান ছোট করা হচ্ছে… "+Math.round(i/samples.length*100)+"%";
      }
      const end=enc.flush();if(end.length)out.push(new Uint8Array(end));
      const total=out.reduce((a,c)=>a+c.length,0);
      const bytes=new Uint8Array(total);let p=0;
      for(const c of out){bytes.set(c,p);p+=c.length;}
      return {bytes,mime:"audio/mpeg"};
    }catch(e){
      if(e&&e.message==="too long")throw e;
      if(file.size<=2500000)return {bytes:new Uint8Array(await file.arrayBuffer()),mime:file.type||"audio/mpeg"};
      throw new Error("shrink failed");
    }
  }
  function bytesToB64(bytes){
    let s="";const step=32768;
    for(let i=0;i<bytes.length;i+=step)s+=String.fromCharCode.apply(null,bytes.subarray(i,i+step));
    return btoa(s);
  }
  $("#cbSongAdd").onclick=async()=>{
    const msg=$("#cbSongMsg");
    if(!user)return needLogin(msg);
    if(!isAdmin()){msg.textContent="গান শুধু Super Admin ও Admin আপলোড করতে পারবেন।";return;}
    const file=$("#cbSongFile").files[0];
    const url=$("#cbSongUrl").value.trim();
    let title=$("#cbSongTitle").value.trim();
    if(file){
      if(!title)title=file.name.replace(/\.[^.]+$/,"").slice(0,120);
      const btn=$("#cbSongAdd");btn.disabled=true;
      try{
        const {bytes,mime}=await shrinkSong(file,msg);
        const b64=bytesToB64(bytes);
        const CH=650000,chunks=Math.ceil(b64.length/CH);
        if(chunks>8)throw new Error("too big");
        msg.textContent="⬆️ আপলোড হচ্ছে… ০/"+bn(chunks);
        const ref=await addDoc(collection(db,"groupSongs"),
          {title,kind:"file",mime,chunks,size:bytes.length,by:user.displayName||"Admin",uid:user.uid,createdAt:serverTimestamp()});
        try{
          for(let i=0;i<chunks;i++){
            await addDoc(collection(db,"groupSongChunks"),
              {songId:ref.id,idx:i,data:b64.slice(i*CH,(i+1)*CH),uid:user.uid,createdAt:serverTimestamp()});
            msg.textContent="⬆️ আপলোড হচ্ছে… "+bn(i+1)+"/"+bn(chunks);
          }
        }catch(e){
          /* never leave a broken half song in the list */
          try{await deleteDoc(ref);}catch(_){}
          throw e;
        }
        msg.textContent="গান আপলোড হয়েছে ✅ সবাই অ্যাপেই শুনতে পারবেন 🎵";
        $("#cbSongFile").value="";$("#cbSongTitle").value="";
        renderSongs();
      }catch(e){
        if(e&&e.message==="too long")msg.textContent="গানটা ৮ মিনিটের বেশি লম্বা — ছোট গান দিন, অথবা MP3 লিংক দিন।";
        else if(e&&e.message==="too big")msg.textContent="গানটা ফ্রি জায়গার জন্য বেশি বড় — ছোট গান দিন, অথবা MP3 লিংক দিন।";
        else if(e&&e.message==="shrink failed")msg.textContent="এই ফাইলটা এই ফোনে ছোট করা গেল না — MP3 ফাইল দিন, অথবা MP3 লিংক দিন।";
        else rulesHint(msg);
      }finally{btn.disabled=false;}
      return;
    }
    if(!title||!/^https:\/\//i.test(url)){msg.textContent="গ্যালারি থেকে গানের ফাইল বেছে নিন, অথবা গানের নাম আর https:// দিয়ে শুরু MP3 লিংক দিন।";return;}
    try{
      await addDoc(collection(db,"groupSongs"),{title,url,by:user.displayName||"Admin",uid:user.uid,createdAt:serverTimestamp()});
      msg.textContent="গান যোগ হয়েছে ✅ সবাই শুনতে ও ডাউনলোড করতে পারবেন 🎵⬇️";renderSongs();
    }catch(e){rulesHint(msg);}
  };

  /* calendar */
  renderCalendar();
  const moveCal=dir=>{
    let y=Number(localStorage.getItem("cbCalY"))||new Date().getFullYear();
    let m=localStorage.getItem("cbCalM")===null?new Date().getMonth():Number(localStorage.getItem("cbCalM"));
    m+=dir; if(m<0){m=11;y--;} if(m>11){m=0;y++;}
    localStorage.setItem("cbCalY",y);localStorage.setItem("cbCalM",m);renderCalendar();
  };
  $("#cbCalPrev").onclick=()=>moveCal(-1);
  $("#cbCalNext").onclick=()=>moveCal(1);
  $("#cbCalSave").onclick=()=>{
    const d=$("#cbCalDate").value,t=$("#cbCalText").value.trim();
    if(!d||!t){$("#cbCalMsg").textContent="তারিখ আর লেখা দুটোই দিন।";return;}
    const ev=JSON.parse(localStorage.getItem("cbEvents")||"{}");ev[d]=t;
    localStorage.setItem("cbEvents",JSON.stringify(ev));
    $("#cbCalMsg").textContent="সেভ হয়েছে ✅";renderCalendar();
  };

  refreshShared();
  try{
    onAuthStateChanged(getAuth(),async u=>{
      user=u; role="member";
      if(u){
        if(SUPER_EMAILS.includes((u.email||"").toLowerCase())) role="superAdmin";
        else if(db){try{const s=await getDoc(doc(db,"users",u.uid));if(s.exists())role=s.data().role||"member";}catch(e){}}
      }
      refreshShared();
    });
  }catch(e){}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build);else build();
let tries=0;const iv=setInterval(()=>{tries++;if(document.getElementById("communityBatch")||tries>24){clearInterval(iv);return;}build();},500);
