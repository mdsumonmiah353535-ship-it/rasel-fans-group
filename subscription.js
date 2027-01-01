/* Raseljoy BD editor subscription (owner 2026-12-30):
   bKash + Nagad personal Send Money only to 01768590323 (owner's public
   payment number, given by owner for display in the app).
   1 month = 200tk, 2 months = 300tk. Member pays, submits TrxID and/or
   screenshot; Super Admin checks and approves; approval sets expiry.
   Editor video download (CapCut editor + duet editor) is locked for
   non-subscribers; preview stays free. Super Admin always allowed.
   Nothing previous is removed. */
import { getApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, doc, getDoc, getDocs, addDoc, setDoc, updateDoc, query, where, limit, serverTimestamp, Timestamp, deleteDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const SUPER_EMAILS=["abkrim343434@gmail.com","abkarim343434@gmail.com","mdsumonmiah353535@gmail.com"];
const PAY_NUMBER="01768590323";
const PLANS={1:200,2:300};
const WA_LINK="https://wa.me/96877042461?text="+encodeURIComponent("আসসালামু আলাইকুম, আমি Raseljoy BD অ্যাপে এডিটর সাবস্ক্রিপশনের পেমেন্ট করেছি, ১২ ঘণ্টা হয়ে গেছে কিন্তু একটিভ হয়নি। দয়া করে একটিভ করে দিন।");
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let user=null, role="member", subExpiry=0, museActive=false, db=null;
try{ db=getFirestore(getApp()); }catch(e){}
const isSuper=()=>role==="superAdmin";
const hasSub=()=>isSuper()||subExpiry>Date.now()||museActive; /* Muse sub also unlocks editor download */
const hasMuse=()=>isSuper()||museActive;
window.RaselSub={has:()=>hasSub(),hasMuse:()=>hasMuse(),name:()=>(user&&user.displayName)||""};

/* Owner 2026-12-31: the payment button reads "সাবমিট করুন"; clicking it
   first submits the payment info in the app, then opens the owner's
   WhatsApp with the payment details pre-written. The member still taps
   Send in WhatsApp (WhatsApp rules) — nothing sends by itself. */
const WA_NUMBER="96877042461";
function paymentWhatsAppUrl(d){
  const text="আসসালামু আলাইকুম, আমি Raseljoy BD অ্যাপে সাবস্ক্রিপশনের পেমেন্ট করেছি।\n"+
  "নাম: "+d.name+"\n"+
  "প্যাকেজ: "+d.packageLabel+"\n"+
  "টাকা: "+d.amount+" টাকা\n"+
  "মাধ্যম: "+(d.method==="nagad"?"নগদ":"বিকাশ")+"\n"+
  "যে নম্বর থেকে পাঠিয়েছি: "+(d.sender||"-")+"\n"+
  "TrxID: "+(d.trx||"(স্ক্রিনশট অ্যাপে দিয়েছি)")+"\n"+
  "দয়া করে যাচাই করে একটিভ করে দিন।";
  return "https://wa.me/"+WA_NUMBER+"?text="+encodeURIComponent(text);
}
function fmtDate(ms){ try{return new Date(ms).toLocaleDateString("bn-BD",{day:"numeric",month:"long",year:"numeric"});}catch(e){return "";} }
function msg(t){ const m=$("#subMsg"); if(m)m.textContent=t; }

async function loadOwnSub(){
  subExpiry=0;
  if(user&&db&&!isSuper()){
    try{ const s=await getDoc(doc(db,"editorSubscriptions",user.uid));
      if(s.exists()){ const e=s.data().expiresAt; subExpiry=e&&e.toMillis?e.toMillis():(Number(e)||0); }
    }catch(e){}
  }
  museActive=false;
  if(user&&db&&!isSuper()){
    try{ const m=await getDoc(doc(db,"museSubscriptions",user.uid));
      if(m.exists()&&m.data().active===true)museActive=true;
    }catch(e){}
  }
  renderStatus(); renderMuseGate(); syncBadge();
}
/* Subscriber badge registry: public name+expiry only, so the golden
   VIP badge can show before the name everywhere (badge.js). */
async function syncBadge(){
  if(!user||!db)return;
  try{
    if(hasSub()){
      await setDoc(doc(db,"subscriberBadges",user.uid),{
        name:(user.displayName||"সদস্য").slice(0,80),
        until:museActive||isSuper()?4102444800000:subExpiry,
        muse:!!museActive, updatedAt:Date.now()
      });
    }else{
      await deleteDoc(doc(db,"subscriberBadges",user.uid));
    }
  }catch(e){/* badge is cosmetic; never block subscription flow */}
  try{ if(window.RaselBadge)window.RaselBadge.scan(); }catch(e){}
}
function renderStatus(){
  const box=$("#subStatus"); if(!box)return;
  if(!user){ box.innerHTML="🔐 সাবস্ক্রিপশন নিতে আগে <b>Google দিয়ে লগইন</b> করুন।"; return; }
  if(isSuper()){ box.innerHTML="👑 <b>Super Admin</b> — আপনার জন্য এডিটর সবসময় খোলা। নিচে পেমেন্ট অনুরোধ অনুমোদন করুন।"; return; }
  if(museActive){ box.innerHTML="✅ <b>Muse AI সাবস্ক্রিপশন চালু আছে</b> — আলাদা এডিটর সাবস্ক্রিপশন লাগবে না, এডিট করে ডাউনলোড করতে পারবেন।"; return; }
  if(hasSub()){ box.innerHTML="✅ <b>সাবস্ক্রিপশন চালু আছে</b> — মেয়াদ শেষ: <b>"+esc(fmtDate(subExpiry))+"</b>। এডিট করে ডাউনলোড করতে পারবেন।"; return; }
  box.innerHTML="🔒 এখনো সাবস্ক্রিপশন নেই — প্রিভিউ ফ্রি দেখতে পারবেন, <b>ডাউনলোডের জন্য সাবস্ক্রিপশন লাগবে</b>।";
}

async function smallDataUrl(file){
  if(!file)return "";
  const img=await new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=URL.createObjectURL(file);});
  if(!img)return "";
  const s=Math.min(1,640/Math.max(img.width,img.height));
  const c=document.createElement("canvas");c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);
  c.getContext("2d").drawImage(img,0,0,c.width,c.height);
  let url=c.toDataURL("image/jpeg",.7);
  if(url.length>260000)url=c.toDataURL("image/jpeg",.45);
  return url.length<=280000?url:"";
}

async function submitRequest(){
  if(!user){ msg("আগে Google দিয়ে লগইন করুন, তারপর পেমেন্টের তথ্য পাঠান।"); return; }
  if(!db){ msg("এখন পাঠানো যাচ্ছে না, একটু পরে আবার চেষ্টা করুন।"); return; }
  const plan=$("#subPlan").value;
  const isMuse=plan==="muse";
  const months=isMuse?0:(Number(plan)||1);
  const method=$("#subMethod").value;
  const sender=$("#subSender").value.trim();
  const trx=$("#subTrx").value.trim();
  const shotFile=$("#subShot").files[0];
  if(!trx&&!shotFile){ msg("TrxID দিন অথবা পেমেন্টের স্ক্রিনশট দিন — যেকোনো একটা লাগবে।"); return; }
  msg("পাঠানো হচ্ছে…");
  const waWin=window.open("about:blank","_blank");
  try{
    const screenshot=await smallDataUrl(shotFile);
    const amount=isMuse?2500:(PLANS[months]||200);
    await addDoc(collection(db,"subscriptionRequests"),{
      uid:user.uid,name:user.displayName||"সদস্য",email:user.email||"",
      product:isMuse?"muse":"editor",months,amount,method,senderNumber:sender,trxId:trx,
      screenshot,status:"pending",createdAt:serverTimestamp()
    });
    msg(isMuse?"✅ পেমেন্টের তথ্য পাঠানো হয়েছে। Super Admin যাচাই করে অনুমোদন করলেই Muse AI + এডিটর ডাউনলোড দুটোই আনলক হবে। ১২ ঘণ্টার মধ্যে একটিভ না হলে নিচের WhatsApp বাটনে যোগাযোগ করুন।":"✅ পেমেন্টের তথ্য পাঠানো হয়েছে। Super Admin যাচাই করে অনুমোদন করলেই সাবস্ক্রিপশন চালু হবে, এখানেই দেখতে পাবেন। ১২ ঘণ্টার মধ্যে একটিভ না হলে নিচের WhatsApp বাটনে যোগাযোগ করুন।");
    $("#subTrx").value=""; $("#subShot").value="";
    const waUrl=paymentWhatsAppUrl({name:user.displayName||"সদস্য",packageLabel:isMuse?"👑 Muse AI সাবস্ক্রিপশন (আনলিমিটেড)":"✂️ এডিটর সাবস্ক্রিপশন "+months+" মাস",amount,method,sender,trx});
    if(waWin)waWin.location.href=waUrl; else window.open(waUrl,"_blank");
  }catch(e){
    if(waWin)waWin.close();
    msg("পাঠানো যায়নি — Super Admin-কে Firebase Rules একবার Publish করতে হবে, তারপর এটা কাজ করবে।");
  }
}


/* Muse AI subscription gate (owner 2026-12-31): tapping the Muse
   button shows the subscription screen (unlimited, special offer 2500 taka).
   Account-opening / referral instructions are shown ONLY after the
   subscription is active (or for Super Admin). Payment is manual
   bKash/Nagad Send Money, Super Admin approves. */
const MUSE_CODE="MP27R2", MUSE_JOIN="https://muse.ai/join";
function museMsg(t){ const m=$("#museSubMsg"); if(m)m.textContent=t; }
function renderMuseGate(){
  const gate=$("#museGate"), un=$("#museUnlocked"), st=$("#museSubStatus");
  if(!gate||!un)return;
  if(hasMuse()){
    gate.hidden=true; un.hidden=false;
    if(!un.dataset.done){
      un.dataset.done="1";
      un.innerHTML=
      "<h3>👑 Muse-এ যোগ দিন</h3>"+
      "<p class='museRefWarn'>⚠️ <b>অ্যাকাউন্ট খোলার আগেই পড়ুন:</b> নিচের কোডটি Muse-এর Settings-এ না বসালে <b>বোনাস টোকেন পাবেন না</b>। শুধু লিংকে ক্লিক করে অ্যাকাউন্ট খুললেই রেফার সম্পূর্ণ হবে না।</p>"+
      "<ol class='museRefSteps'>"+
      "<li>প্রথমে <b>📋 কোড কপি করুন</b> বাটনে চাপ দিয়ে কোডটি কপি করুন।</li>"+
      "<li>তারপর <b>🚀 Muse-এ যোগ দিন</b> বাটনে ক্লিক করে অ্যাকাউন্ট খুলুন।</li>"+
      "<li>অ্যাকাউন্ট খোলার <b>৪৮ ঘণ্টার মধ্যে</b> Muse অ্যাপে যান: <b>Settings → Redeem referral code</b></li>"+
      "<li>সেখানে কপি করা কোড <b>"+MUSE_CODE+"</b> বসিয়ে <b>Redeem / Confirm</b> করুন। তাহলেই ১ বিলিয়ন বোনাস টোকেন পাবেন ইনশাআল্লাহ।</li>"+
      "</ol>"+
      "<p>Sumon The Legend-এর রেফারেল কোড:</p>"+
      "<div id='museRefCode'>"+MUSE_CODE+"</div>"+
      "<button type='button' id='museRefCopy'>📋 কোড কপি করুন</button>"+
      "<a id='museRefJoin' href='"+MUSE_JOIN+"' target='_blank' rel='noopener'>🚀 Muse-এ যোগ দিন</a>"+
      "<p class='museRefNote'>✅ আপনার Muse সাবস্ক্রিপশন একটিভ। যেকোনো সাপোর্টের জন্য WhatsApp-এ যোগাযোগ করুন।</p>";
      const cp=$("#museRefCopy");
      if(cp)cp.onclick=async()=>{ try{await navigator.clipboard.writeText(MUSE_CODE);cp.textContent="✅ কোড কপি হয়েছে";setTimeout(()=>cp.textContent="📋 কোড কপি করুন",2000);}catch(e){cp.textContent="কোড: "+MUSE_CODE;} };
    }
    return;
  }
  gate.hidden=false; un.hidden=true;
  if(st){
    if(!user)st.innerHTML="🔐 সাবস্ক্রিপশন নিতে আগে <b>Google দিয়ে লগইন</b> করুন।";
    else st.innerHTML="🔒 এখনো Muse সাবস্ক্রিপশন একটিভ হয়নি — পেমেন্ট করে নিচে তথ্য পাঠান, অনুমোদন হলেই এখানে অ্যাকাউন্ট খোলার নিয়ম দেখাবে।";
  }
  const btn=$("#museSubSubmit");
  if(btn&&!btn.dataset.bound){ btn.dataset.bound="1"; btn.onclick=submitMuseRequest; }
}
async function submitMuseRequest(){
  if(!user){ museMsg("আগে Google দিয়ে লগইন করুন, তারপর পেমেন্টের তথ্য পাঠান।"); return; }
  if(!db){ museMsg("এখন পাঠানো যাচ্ছে না, একটু পরে আবার চেষ্টা করুন।"); return; }
  const method=$("#museMethod").value;
  const sender=$("#museSender").value.trim();
  const trx=$("#museTrx").value.trim();
  const shotFile=$("#museShot").files[0];
  if(!trx&&!shotFile){ museMsg("TrxID দিন অথবা পেমেন্টের স্ক্রিনশট দিন — যেকোনো একটা লাগবে।"); return; }
  museMsg("পাঠানো হচ্ছে…");
  const waWin=window.open("about:blank","_blank");
  try{
    const screenshot=await smallDataUrl(shotFile);
    await addDoc(collection(db,"subscriptionRequests"),{
      uid:user.uid,name:user.displayName||"সদস্য",email:user.email||"",
      product:"muse",months:0,amount:2500,method,senderNumber:sender,trxId:trx,
      screenshot,status:"pending",createdAt:serverTimestamp()
    });
    museMsg("✅ পেমেন্টের তথ্য পাঠানো হয়েছে। Super Admin যাচাই করে অনুমোদন করলেই Muse সাবস্ক্রিপশন একটিভ হবে এবং এখানে অ্যাকাউন্ট খোলার নিয়ম দেখাবে। ১২ ঘণ্টার মধ্যে একটিভ না হলে নিচের WhatsApp বাটনে যোগাযোগ করুন।");
    $("#museTrx").value=""; $("#museShot").value="";
    const waUrl=paymentWhatsAppUrl({name:user.displayName||"সদস্য",packageLabel:"👑 Muse AI সাবস্ক্রিপশন (আনলিমিটেড)",amount:2500,method,sender,trx});
    if(waWin)waWin.location.href=waUrl; else window.open(waUrl,"_blank");
  }catch(e){
    if(waWin)waWin.close();
    museMsg("পাঠানো যায়নি — Super Admin-কে নতুন Firebase Rules একবার Publish করতে হবে, তারপর এটা কাজ করবে।");
  }
}

async function loadPending(){
  const box=$("#subPending"); if(!box)return;
  if(!isSuper()||!db){ box.innerHTML=""; return; }
  box.innerHTML="<p class='sub-note'>পেমেন্ট অনুরোধ লোড হচ্ছে…</p>";
  try{
    const snap=await getDocs(query(collection(db,"subscriptionRequests"),where("status","==","pending"),limit(50)));
    if(snap.empty){ box.innerHTML="<p class='sub-note'>✅ কোনো পেন্ডিং পেমেন্ট অনুরোধ নেই।</p>"; return; }
    box.innerHTML="<h4>💳 পেন্ডিং পেমেন্ট অনুরোধ ("+snap.size+"টি)</h4>"+snap.docs.map(d=>{
      const r=d.data();
      return "<div class='sub-req'><b>"+esc(r.name||"সদস্য")+"</b> <small>"+esc(r.email||"")+"</small>"+
        "<div>"+(r.product==="muse"?"👑 <b>Muse AI সাবস্ক্রিপশন (আনলিমিটেড)</b>":"✂️ এডিটর সাবস্ক্রিপশন")+"</div>"+
        "<div>"+(r.method==="nagad"?"নগদ":"বিকাশ")+" · "+esc(r.amount)+" টাকা"+(r.product==="muse"?"":" · "+esc(r.months)+" মাস")+"</div>"+
        "<div>পাঠানো নম্বর: <b>"+esc(r.senderNumber||"-")+"</b> · TrxID: <b>"+esc(r.trxId||"-")+"</b></div>"+
        (r.screenshot?"<img src='"+esc(r.screenshot)+"' alt='পেমেন্ট স্ক্রিনশট' style='max-width:220px;border-radius:10px;margin:6px 0'>":"")+
        "<div class='sub-row'><button class='sub-btn' data-sub-approve='"+d.id+"' type='button'>✅ অনুমোদন করুন</button>"+
        "<button class='sub-btn sub-btn-red' data-sub-reject='"+d.id+"' type='button'>❌ বাতিল</button></div></div>";
    }).join("");
    box.querySelectorAll("[data-sub-approve]").forEach(b=>b.onclick=()=>approve(b.dataset.subApprove,snap));
    box.querySelectorAll("[data-sub-reject]").forEach(b=>b.onclick=()=>reject(b.dataset.subReject));
  }catch(e){
    box.innerHTML="<p class='sub-note'>অনুরোধ লোড হচ্ছে না — Firebase Rules Publish করা হয়েছে কিনা দেখুন।</p>";
  }
}
async function approve(id,snap){
  const d=snap.docs.find(x=>x.id===id); if(!d)return;
  const r=d.data(); const months=Number(r.months)||1;
  try{
    if(r.product==="muse"){
      await setDoc(doc(db,"museSubscriptions",r.uid),{
        uid:r.uid,name:r.name||"",email:r.email||"",amount:2500,active:true,
        updatedAt:serverTimestamp()
      });
      await updateDoc(doc(db,"subscriptionRequests",id),{status:"approved",decidedAt:serverTimestamp()});
      msg("✅ অনুমোদন হয়েছে — "+(r.name||"সদস্য")+"-এর Muse AI সাবস্ক্রিপশন (আনলিমিটেড) একটিভ।");
      loadPending(); return;
    }
    let base=Date.now();
    const cur=await getDoc(doc(db,"editorSubscriptions",r.uid));
    if(cur.exists()){ const e=cur.data().expiresAt; const ms=e&&e.toMillis?e.toMillis():0; if(ms>base)base=ms; }
    const expiry=base+months*30*24*60*60*1000;
    await setDoc(doc(db,"editorSubscriptions",r.uid),{
      uid:r.uid,name:r.name||"",email:r.email||"",months,amount:Number(r.amount)||PLANS[months]||200,
      expiresAt:Timestamp.fromMillis(expiry),updatedAt:serverTimestamp()
    });
    await updateDoc(doc(db,"subscriptionRequests",id),{status:"approved",decidedAt:serverTimestamp()});
    msg("✅ অনুমোদন হয়েছে — "+(r.name||"সদস্য")+"-এর সাবস্ক্রিপশন "+fmtDate(expiry)+" পর্যন্ত চালু।");
    loadPending();
  }catch(e){ msg("অনুমোদন হয়নি — Firebase Rules Publish করা হয়েছে কিনা দেখুন।"); }
}
async function reject(id){
  try{ await updateDoc(doc(db,"subscriptionRequests",id),{status:"rejected",decidedAt:serverTimestamp()});
    msg("অনুরোধ বাতিল করা হয়েছে।"); loadPending();
  }catch(e){ msg("বাতিল হয়নি — আবার চেষ্টা করুন।"); }
}

/* All editor work is free; only DOWNLOAD needs a subscription
   (owner 2026-12-30). Clicking any download inside the editor page
   (or the known editor download buttons anywhere) shows a popup:
   "ডাউনলোড করতে সাবস্ক্রিপশন নিন" with a button below it,
   "সাবস্ক্রিপশন নিতে এখানে ক্লিক করুন", which opens the
   subscription page. Super Admin / active subscribers download
   normally. Preview and every other tool stay free. */
function openSubscription(){
  const bb=document.querySelector('#editorPage .ep-bb[data-tool="sub"]');
  const page=document.getElementById("editorPage");
  if(bb&&page&&page.classList.contains("open")){ bb.click(); return; }
  const card=$("#editorSubscription");
  if(card){ card.scrollIntoView({behavior:"smooth",block:"start"}); }
}
function showSubPopup(){
  let pop=document.getElementById("subPopup");
  if(!pop){
    pop=document.createElement("div"); pop.id="subPopup";
    pop.setAttribute("role","dialog"); pop.setAttribute("aria-modal","true");
    pop.innerHTML=
    "<style>#subPopup{position:fixed;inset:0;z-index:99999;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.72);padding:18px;box-sizing:border-box}"+
    "#subPopup.open{display:flex}.sub-pop-box{background:linear-gradient(160deg,#1a1205,#3a2a08);border:2px solid #f5c542;border-radius:20px;padding:24px 20px;max-width:380px;width:100%;text-align:center;color:#fff3cf;box-shadow:0 18px 50px rgba(0,0,0,.6)}"+
    ".sub-pop-box .sub-pop-ico{font-size:46px}.sub-pop-box h3{margin:8px 0;color:#ffd76a;font-size:23px;line-height:1.4}"+
    ".sub-pop-box p{margin:6px 0 14px;line-height:1.6}.sub-pop-go{display:block;width:100%;padding:15px;border:0;border-radius:14px;background:linear-gradient(90deg,#c8102e,#e8a317);color:#fff;font-weight:900;font-size:18px;cursor:pointer}"+
    ".sub-pop-close{margin-top:10px;background:transparent;border:1px solid rgba(245,197,66,.6);color:#ffd76a;border-radius:12px;padding:9px 18px;font-weight:700;cursor:pointer}</style>"+
    "<div class='sub-pop-box'><div class='sub-pop-ico'>🔒</div>"+
    "<h3>ডাউনলোড করতে সাবস্ক্রিপশন নিন</h3>"+
    "<p>সব এডিটের কাজ ফ্রি, শুধু ডাউনলোডের জন্য সাবস্ক্রিপশন লাগবে।<br>📌 এডিটর ১ মাস — ২০০ টাকা · ২ মাস — ৩০০ টাকা<br>👑 Muse AI সাবস্ক্রিপশন (আনলিমিটেড) — বিশেষ অফার ২,৫০০ টাকা কিনলে Muse AI + এডিটর ডাউনলোড দুটোই আনলক হবে।</p>"+
    "<button class='sub-pop-go' id='subPopupGo' type='button'>💳 সাবস্ক্রিপশন নিতে এখানে ক্লিক করুন</button>"+
    "<button class='sub-pop-close' id='subPopupClose' type='button'>পরে নেব</button></div>";
    document.body.appendChild(pop);
    pop.querySelector("#subPopupClose").onclick=()=>pop.classList.remove("open");
    pop.addEventListener("click",e=>{ if(e.target===pop)pop.classList.remove("open"); });
    pop.querySelector("#subPopupGo").onclick=()=>{ pop.classList.remove("open"); openSubscription(); };
  }
  pop.classList.add("open");
}
window.RaselSub.popup=showSubPopup;
document.addEventListener("click",e=>{
  if(!e.target.closest)return;
  if(e.target.closest("#subPopup"))return;
  let t=e.target.closest("#ccExport,#ccDl,#feMake,[data-song-dl]");
  if(!t){
    const el=e.target.closest("#editorPage a, #editorPage button");
    if(el&&!el.closest("#editorSubscription")){
      const txt=(el.textContent||"");
      if(el.hasAttribute("download")||txt.includes("ডাউনলোড"))t=el;
    }
  }
  if(!t)return;
  if(hasSub())return;
  e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
  showSubPopup();
},true);

function build(){
  if(document.getElementById("editorSubscription"))return;
  const host=document.getElementById("newPageBody")||document.getElementById("newPage");
  if(!host)return;
  const wrap=document.createElement("section");
  wrap.id="editorSubscription"; wrap.className="sub-card";
  wrap.innerHTML=
  "<style>.sub-card{margin:14px;padding:16px;border:2px solid #f5c542;border-radius:18px;background:linear-gradient(160deg,#1a1205,#3a2a08);color:#fff3cf}"+
  ".sub-card h3{margin:0 0 8px;color:#ffd76a}.sub-note{opacity:.9}.sub-row{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}"+
  ".sub-btn{background:linear-gradient(90deg,#b8860b,#f5c542);color:#1a1205;border:0;border-radius:12px;padding:10px 14px;font-weight:800;cursor:pointer}"+
  ".sub-btn-red{background:#7a1f1f;color:#fff}.sub-card select,.sub-card input{width:100%;padding:10px;margin:5px 0;border-radius:10px;border:1px solid #f5c542;background:#120c02;color:#fff3cf}"+
  ".sub-num{font-size:26px;font-weight:900;letter-spacing:1px;color:#ffd76a}.sub-req{border:1px solid rgba(245,197,66,.5);border-radius:12px;padding:10px;margin:8px 0}</style>"+
  "<h3>💳 এডিটর সাবস্ক্রিপশন</h3>"+
  "<p>সব এডিটের কাজ <b>ফ্রি</b> — শুধু এডিট করে <b>ডাউনলোড</b> করতে সাবস্ক্রিপশন লাগবে।</p>"+
  "<p class='sub-note'>👑 <b>Muse AI সাবস্ক্রিপশন থাকলে আলাদা এডিটর সাবস্ক্রিপশন লাগবে না</b> — এডিটর ডাউনলোডও খোলা থাকবে। এডিটর সাবস্ক্রিপশন (২০০/৩০০ টাকা) শুধু এডিটর ডাউনলোড খোলে, Muse AI খোলে না।</p>"+
  "<p>📌 <b>১ মাস — ২০০ টাকা</b> &nbsp;·&nbsp; <b>২ মাস — ৩০০ টাকা</b></p>"+
  "<p style='border:2px dashed #ffd76a;border-radius:12px;padding:10px'>👑 <b>Muse AI সাবস্ক্রিপশন (আনলিমিটেড) — বিশেষ অফার ২,৫০০ টাকা</b><br>এখান থেকে বিশেষ অফার ২,৫০০ টাকার সাবস্ক্রিপশন কিনলেই <b>Muse AI + এডিটর ডাউনলোড দুটোই আনলক</b> হবে, আলাদা এডিটর সাবস্ক্রিপশন লাগবে না। নিচে প্যাকেজ থেকে Muse AI অপশনটা বাছুন।</p>"+
  "<p>বিকাশ / নগদ (পার্সোনাল) — শুধু <b>Send Money</b> করুন এই নম্বরে:</p>"+
  "<div class='sub-num'>"+PAY_NUMBER+"</div>"+
  "<div class='sub-row'><button class='sub-btn' id='subCopy' type='button'>📋 নম্বর কপি করুন</button></div>"+
  "<div id='subStatus' class='sub-note'></div>"+
  "<label>প্যাকেজ বাছুন<select id='subPlan'><option value='1'>✂️ এডিটর ১ মাস — ২০০ টাকা</option><option value='2'>✂️ এডিটর ২ মাস — ৩০০ টাকা</option><option value='muse'>👑 Muse AI সাবস্ক্রিপশন (আনলিমিটেড) — বিশেষ অফার ২,৫০০ টাকা (Muse AI + এডিটর আনলক)</option></select></label>"+
  "<label>কোথায় পাঠিয়েছেন<select id='subMethod'><option value='bkash'>বিকাশ</option><option value='nagad'>নগদ</option></select></label>"+
  "<label>যে নম্বর থেকে পাঠিয়েছেন<input id='subSender' inputmode='tel' placeholder='01XXXXXXXXX'></label>"+
  "<label>TrxID<input id='subTrx' placeholder='পেমেন্টের TrxID লিখুন'></label>"+
  "<label>অথবা পেমেন্টের স্ক্রিনশট<input id='subShot' type='file' accept='image/*'></label>"+
  "<div class='sub-row'><button class='sub-btn' id='subSubmit' type='button'>✅ সাবমিট করুন</button></div>"+
  "<p id='subMsg' class='sub-note'></p>"+
  "<p class='sub-note'>সত্যি কথা: পেমেন্ট যাচাই করে Super Admin অনুমোদন করলেই সাবস্ক্রিপশন চালু হবে, অটোমেটিক চালু হয় না। ভুল নম্বরে টাকা পাঠালে অ্যাপ থেকে ফেরত দেওয়া যাবে না।</p>"+
  "<p class='sub-note'>⏰ পেমেন্টের তথ্য পাঠানোর <b>১২ ঘণ্টার মধ্যে একটিভ না হলে</b> WhatsApp-এ যোগাযোগ করুন:</p>"+
  "<div class='sub-row'><a class='sub-btn' style='display:inline-block;text-decoration:none;background:linear-gradient(90deg,#128c4a,#25d366);color:#fff' href='"+WA_LINK+"' target='_blank' rel='noopener noreferrer'>💬 WhatsApp-এ যোগাযোগ করুন</a></div>"+
  "<div id='subPending'></div>";
  const cc=document.querySelector(".cc-editor");
  if(cc&&cc.parentNode===host)host.insertBefore(wrap,cc); else host.insertBefore(wrap,host.firstChild);
  $("#subCopy").onclick=async()=>{ try{await navigator.clipboard.writeText(PAY_NUMBER);msg("নম্বর কপি হয়েছে ✅ বিকাশ/নগদে Send Money করুন।");}catch(e){msg("নম্বরটা চেপে ধরে কপি করুন: "+PAY_NUMBER);} };
  $("#subSubmit").onclick=submitRequest;
  renderStatus();
  try{
    onAuthStateChanged(getAuth(),async u=>{
      user=u; role="member";
      if(u){
        if(SUPER_EMAILS.includes((u.email||"").toLowerCase()))role="superAdmin";
        else if(db){ try{const s=await getDoc(doc(db,"users",u.uid)); if(s.exists())role=s.data().role||"member";}catch(e){} }
      }
      await loadOwnSub(); loadPending();
    });
  }catch(e){}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build);else build();
let tries=0;const iv=setInterval(()=>{tries++;build();renderMuseGate();if((document.getElementById("editorSubscription")&&document.getElementById("museGate"))||tries>24){clearInterval(iv);renderMuseGate();}},500);
