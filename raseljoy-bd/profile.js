import { getApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, getDocs, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const app=getApp(),auth=getAuth(app),db=getFirestore(app);
const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function weekKey(){const d=new Date(),u=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())),start=new Date(Date.UTC(u.getUTCFullYear(),0,1));return u.getUTCFullYear()+"-W"+String(Math.ceil((((u-start)/86400000)+1)/7)).padStart(2,"0");}
let currentUser=null,currentRole="member";
const roleLabel=()=>currentRole==="superAdmin"?"👑 Super Admin":currentRole==="folderAdmin"?"🛡️ Admin":"❤️ সদস্য";
function ensureCard(){
  const body=document.getElementById("newPageBody");
  if(!body||document.getElementById("profileCard"))return;
  const card=document.createElement("section");
  card.id="profileCard";card.className="profile-card";
  card.setAttribute("aria-label","প্রোফাইল");
  body.prepend(card);render();
}
async function render(){
  const card=document.getElementById("profileCard");if(!card)return;
  const u=currentUser;
  if(!u){card.innerHTML="<h2>👤 প্রোফাইল</h2><p>নাম, জিমেইল ও কুইজ র‍্যাংকিং দেখতে Google দিয়ে লগইন করুন।</p>";return;}
  const name=u.displayName||"সদস্য",email=u.email||"জিমেইল নেই",photo=u.photoURL||"logo.jpg";
  card.innerHTML=`<h2>👤 প্রোফাইল</h2><div class="profile-head"><img src="${esc(photo)}" alt="" onerror="this.src='logo.jpg'"><div><b>${esc(roleLabel())} — ${esc(name)}</b><small>📧 ${esc(email)}</small></div></div><div class="profile-stats"><div><b id="quizRank">…</b><small>🧠 কুইজ র‍্যাংকিং (এই সপ্তাহ)</small></div><div><b id="quizPoints">…</b><small>⭐ কুইজ পয়েন্ট</small></div><div><b id="quizTotalRank">…</b><small>🏆 সব সময়ের র‍্যাংকিং</small></div><div><b id="quizTotalPoints">…</b><small>⭐ মোট পয়েন্ট</small></div></div><p id="quizNote">কুইজে অংশ নিলে এখানে র‍্যাংকিং দেখাবে।</p>`;
  try{
    const snap=await getDocs(collection(db,"communityEvents"));
    const wk=weekKey(),weekly=new Map(),total=new Map();
    snap.forEach(d=>{const x=d.data();if(!x.uid)return;const pts=Number(x.points)||0;
      total.set(x.uid,(total.get(x.uid)||0)+pts);
      if(x.weekKey===wk)weekly.set(x.uid,(weekly.get(x.uid)||0)+pts);});
    const rank=(m)=>{if(!m.has(u.uid))return["—",0];const sorted=[...m.values()].sort((a,b)=>b-a);return["#"+(sorted.indexOf(m.get(u.uid))+1),m.get(u.uid)];};
    const [wr,wp]=rank(weekly),[tr,tp]=rank(total);
    const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v;};
    set("quizRank",wr);set("quizPoints",wp);set("quizTotalRank",tr);set("quizTotalPoints",tp);
    if(tp>0)set("quizNote","অভিনন্দন! কুইজে আপনার র‍্যাংকিং উপরে দেখানো হয়েছে ❤️");
  }catch(e){const n=document.getElementById("quizNote");if(n)n.textContent="র‍্যাংকিং এখন লোড হয়নি, পরে আবার দেখুন।";}
}
onAuthStateChanged(auth,async u=>{
  currentUser=u;currentRole="member";
  if(u){try{currentRole=(await getDoc(doc(db,"users",u.uid))).data()?.role||"member";}catch(e){}}
  const el=document.getElementById("loggedInName");
  if(el)el.textContent=u?`${roleLabel()} — ${u.displayName||u.email||"সদস্য"}`:"";
  ensureCard();render();
});
ensureCard();
new MutationObserver(ensureCard).observe(document.body,{childList:true,subtree:true});
