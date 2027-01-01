/* Subscriber badge (2027-01-01): golden 👑 VIP badge before the name
   of active subscribers everywhere — chat, members, leaderboard
   (gifters), profile. Names come from the subscriberBadges collection
   (written by subscription.js when a subscription is active); own
   badge shows immediately from window.RaselSub. */
import { getApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore, collection, getDocs, query, limit } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const names=new Set();
const CSS=".sub-badge{display:inline-block;background:linear-gradient(90deg,#b8860b,#f5c542);color:#1a1205;border-radius:999px;padding:1px 8px;font-size:11px;font-weight:900;margin-right:6px;vertical-align:middle;box-shadow:0 0 8px rgba(245,197,66,.8)}";
const st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
function cleanName(t){
  let s=String(t||"").trim();
  s=s.replace(/^#\d+\s*/,"");
  if(s.includes("—"))s=s.split("—").pop().trim();
  s=s.replace(/^[👑🛡️❤️💎\s]+/,"").replace(/^VIP\s*/i,"").trim();
  return s.toLowerCase();
}
function isSubscriberName(t){
  const n=cleanName(t);if(!n)return false;
  if(names.has(n))return true;
  try{
    if(window.RaselSub&&window.RaselSub.has()&&window.RaselSub.name){
      const own=cleanName(window.RaselSub.name());
      if(own&&own===n)return true;
    }
  }catch(e){}
  return false;
}
function badgeEl(){
  const s=document.createElement("span");s.className="sub-badge";s.title="সাবস্ক্রিপশন সদস্য";
  s.textContent="👑 VIP";return s;
}
const SELECTORS=".chat-bubble>b,.fan-info>b,.member-card b,.profile-head b,#loggedInName,.quiz-rank-name,.leaderboard-name";
function scan(){
  document.querySelectorAll(SELECTORS).forEach(el=>{
    if(el.dataset.vipChecked===el.textContent)return;
    if(el.querySelector(".sub-badge")){el.dataset.vipChecked=el.textContent;return;}
    if(isSubscriberName(el.textContent)){
      el.prepend(badgeEl());
    }
    el.dataset.vipChecked=el.textContent;
  });
}
async function loadBadges(){
  try{
    const snap=await getDocs(query(collection(getFirestore(getApp()),"subscriberBadges"),limit(500)));
    const now=Date.now();
    snap.forEach(d=>{const x=d.data();
      if(x&&x.name&&(Number(x.until)||0)>now)names.add(cleanName(x.name));});
  }catch(e){/* rules may not allow yet; own badge still works */}
  scan();
}
loadBadges();
setInterval(loadBadges,120000);
let queued=false;
new MutationObserver(()=>{
  if(queued)return;queued=true;
  setTimeout(()=>{queued=false;scan();},350);
}).observe(document.body,{childList:true,subtree:true});
setInterval(scan,4000);
window.RaselBadge={scan,names};
