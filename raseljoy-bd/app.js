import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, onAuthStateChanged, setPersistence, browserLocalPersistence } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, collection, addDoc, deleteDoc, onSnapshot, query, orderBy, getDocs, where, updateDoc, deleteField, limit, startAfter, increment } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";
import { raselFans } from "./member-data.js";
import { openCommunityHub } from "./community-hub.js";

const $ = id => document.getElementById(id);
let deferredInstallPrompt = null;
const installButton = $("installAppBtn");
const isStandaloneApp = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
// Honest limit: browsers never install silently from a link; one tap on
// "ইনস্টল করুন" is required by Chrome/Android security. So the install
// banner pops up by itself as soon as the link opens, one tap finishes it.
function showInstallBanner(iosHelp){
  if (isStandaloneApp() || document.getElementById("autoInstallBanner")) return;
  try{ if (localStorage.getItem("installBannerDismissed") === new Date().toDateString()) return; }catch(e){}
  const bar=document.createElement("div"); bar.id="autoInstallBanner";
  bar.style.cssText="position:fixed;left:10px;right:10px;bottom:78px;z-index:9999;background:linear-gradient(135deg,#3a0d12,#7a1020);border:2px solid #f5c542;border-radius:16px;padding:12px 14px;color:#fff;box-shadow:0 8px 30px rgba(0,0,0,.55);display:flex;gap:10px;align-items:center;font-family:inherit";
  bar.innerHTML='<img src="group-logo.jpg" alt="" style="width:46px;height:46px;border-radius:12px;object-fit:cover"><div style="flex:1;min-width:0"><b style="font-size:16px">📲 Raseljoy BD অ্যাপ ইনস্টল করুন</b><div style="font-size:13px;opacity:.92">'+(iosHelp?"Safari-র Share বাটনে চাপ দিয়ে ‘Add to Home Screen’ দিন":"একবার চাপ দিলেই ফোনে ইনস্টল হয়ে যাবে, ফ্রি")+'</div></div>'+(iosHelp?"":'<button id="autoInstallBtn" type="button" style="background:#f5c542;color:#2a1500;border:0;border-radius:12px;padding:11px 14px;font-weight:800;font-size:15px">ইনস্টল করুন</button>')+'<button id="autoInstallClose" type="button" aria-label="বন্ধ করুন" style="background:transparent;color:#fff;border:0;font-size:18px;padding:4px">✕</button>';
  document.body.appendChild(bar);
  const close=bar.querySelector("#autoInstallClose");
  if(close)close.onclick=()=>{try{localStorage.setItem("installBannerDismissed",new Date().toDateString());}catch(e){} bar.remove();};
  const go=bar.querySelector("#autoInstallBtn");
  if(go)go.onclick=async()=>{ if(!deferredInstallPrompt)return; go.disabled=true; go.textContent="ইনস্টল হচ্ছে…"; deferredInstallPrompt.prompt(); const choice=await deferredInstallPrompt.userChoice; deferredInstallPrompt=null; if(choice&&choice.outcome==="accepted")bar.remove(); else {go.disabled=false; go.textContent="ইনস্টল করুন";} };
}
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault(); deferredInstallPrompt = event;
  if (installButton) installButton.hidden = false;
  showInstallBanner(false);
});
window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  document.getElementById("autoInstallBanner")?.remove();
  if (installButton) { installButton.hidden = true; installButton.textContent = "ইনস্টল হয়েছে ✓"; }
});
if (installButton) installButton.addEventListener("click", async () => {
  if (isStandaloneApp()) { alert("অ্যাপটা ইতিমধ্যে ইনস্টল করা আছে ✅"); return; }
  if (!deferredInstallPrompt) { alert("Chrome-এর ⋮ মেনু খুলে ‘Add to Home screen’ অথবা ‘Install app’ নির্বাচন করুন।"); return; }
  deferredInstallPrompt.prompt(); await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null; installButton.hidden = true;
});
// iPhone/iPad Safari has no install prompt event: show the steps by itself.
if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !isStandaloneApp()) setTimeout(()=>showInstallBanner(true),1200);

const app = initializeApp(firebaseConfig), auth = getAuth(app), db = getFirestore(app);
const provider = new GoogleAuthProvider();
// One-tap login: no forced account chooser, so tapping the Gmail already
// signed in on the phone logs straight in. Stay signed in on this device.
// Honest limit: if no Gmail is signed in on the phone, or that Gmail has
// 2-Step Verification, Google itself may still ask password/OTP — no app
// can bypass Google's own security.
setPersistence(auth, browserLocalPersistence).catch(()=>{});
getRedirectResult(auth).then(result => {
  if (result?.user) console.info("Google redirect sign-in completed:", result.user.uid);
}).catch(error => {
  console.error("Google sign-in redirect error:", error);
  const status = $("authStatus");
  if (status) status.textContent = "Google লগইন সম্পন্ন হয়নি: " + (error.code || error.message);
  const button = $("loginBtn");
  if (button) { button.disabled = false; button.textContent = "Google দিয়ে লগইন"; }
});
const SUPER_ADMIN_EMAILS = ["abkrim343434@gmail.com","abkarim343434@gmail.com","mdsumonmiah353535@gmail.com"];
let currentUser=null, currentRole="member", unsubscribers=[];
const clean = s => String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const roleRef = uid => doc(db,"users",uid);
function stopListeners(){unsubscribers.forEach(fn=>fn());unsubscribers=[]}
function showPanel(title,html){$("panelTitle").textContent=title;$("panelBody").innerHTML=html;$("contentPanel").classList.remove("hidden");$("contentPanel").scrollIntoView({behavior:"smooth",block:"start"})}
function isSuper(){return currentRole==="superAdmin"}
function roleLabel(){return currentRole==="superAdmin"?"👑 Super Admin":currentRole==="folderAdmin"?"🛡️ Admin":"❤️ সদস্য"}
async function auditAction(action,target="",folderId="",details={}){if(!currentUser)return;try{await addDoc(collection(db,"adminAudit"),{actorUid:currentUser.uid,actorEmail:currentUser.email||"",actorName:currentUser.displayName||"",actorRole:currentRole,action,target:String(target),folderId:String(folderId||""),details,createdAt:Date.now()});}catch(e){console.error("Admin audit log failed:",e);throw new Error("কাজটি হয়েছে, কিন্তু অডিট রেকর্ড সংরক্ষণ হয়নি: "+e.message);}}
async function renderAuditLog(){if(!isSuper())return;try{const snap=await getDocs(query(collection(db,"adminAudit"),orderBy("createdAt","desc")));const rows=[];snap.forEach(d=>rows.push(d.data()));showPanel("অ্যাডমিন কাজের হিসাব",rows.slice(0,100).map(x=>`<article class="member-card" style="display:block"><b>${clean(x.action||"কাজ")}</b><p>${clean(x.actorName||x.actorEmail)} (${clean(x.actorRole)})</p><small>${clean(x.target)} ${x.folderId?"• ফোল্ডার "+clean(x.folderId):""}<br>${new Date(x.createdAt||0).toLocaleString("bn-BD")}</small></article>`).join("")||"এখনো কোনো অ্যাডমিন কাজের রেকর্ড নেই।");}catch(e){showPanel("অ্যাডমিন কাজের হিসাব","রেকর্ড দেখা যায়নি: "+clean(e.message));}}
function isFolderAdmin(id){return isSuper()||(currentRole==="folderAdmin" && String(window.myFolderId)===String(id))}
// Permissions (owner rule): app content/settings changes & additions = Super Admin only.
// Sole exception: member add/edit/delete inside a member folder = Super Admin or that folder's Admin.
function canManageMembers(id){return isFolderAdmin(id)}
function requireSuper(){if(isSuper())return true;alert("এই কাজ শুধু Super Admin করতে পারবেন।");return false}
function requireMemberManager(id){if(canManageMembers(id))return true;alert("সদস্য যোগ/সম্পাদনা/মুছে ফেলা শুধু Super Admin ও এই ফোল্ডারের Admin করতে পারবেন।");return false}
async function groupTiles(){
  const defaults=["Rasel Fan's Group","গ্রুপ ফোল্ডার ২","গ্রুপ ফোল্ডার ৩","গ্রুপ ফোল্ডার ৪","গ্রুপ ফোল্ডার ৫","গ্রুপ ফোল্ডার ৬","গ্রুপ ফোল্ডার ৭","গ্রুপ ফোল্ডার ৮"];
  let folders=[];
  try{
    const snap=await getDocs(collection(db,"folders"));
    const saved=new Map();snap.forEach(d=>saved.set(d.id,d.data()||{}));
    defaults.forEach((name,i)=>{const id=String(i+1),data=saved.get(id)||{};if(!data.deleted&&(isSuper()||!data.hidden))folders.push({id,name:data.name||name,logoUrl:data.logoUrl||data.logo||data.imageUrl||"",featured:i===0});});
    snap.forEach(d=>{const data=d.data()||{};if(!/^([1-8])$/.test(d.id)&&data.custom&&!data.deleted&&(isSuper()||!data.hidden))folders.push({id:d.id,name:data.name||"নতুন ফোল্ডার",logoUrl:data.logoUrl||data.logo||data.imageUrl||"",featured:false});});
  }catch(e){
    console.error("Folder list load failed:",e);
    folders=defaults.map((name,i)=>({id:String(i+1),name,featured:i===0}));
  }
  $("groupsGrid").innerHTML=folders.map(f=>{const logo=f.logoUrl?'<img class="group-logo" src="'+clean(f.logoUrl)+'" alt="'+clean(f.name)+' logo" loading="lazy" onerror="this.src=\'icons/app-icon.svg\'">':f.featured?'<img class="group-logo" src="group-logo.jpg" alt="Rasel Fan’s Group logo" onerror="this.src=\'icons/app-icon.svg\'">':'<span class="folder">📁</span>';return '<button class="group-card '+(f.featured?"featured-group":"")+'" data-group="'+clean(f.id)+'">'+logo+'<small>'+clean(f.name)+'</small></button>';}).join("");
  document.querySelectorAll("[data-group]").forEach(b=>b.onclick=()=>openGroup(b.dataset.group));
  const select=$("folderAdminSelect");
  if(select){const prior=select.value;select.innerHTML=folders.map(f=>`<option value="${clean(f.id)}">${clean(f.name)}</option>`).join("");if(folders.some(f=>f.id===prior))select.value=prior;}
}
async function renderFolderManagement(){
  const host=$("folderManagementList");if(!host||!isSuper())return;
  host.textContent="ফোল্ডার লোড হচ্ছে...";
  try{
    const [folderSnap,memberSnap,adminSnap]=await Promise.all([
      getDocs(collection(db,"folders")),getDocs(collection(db,"members")),getDocs(query(collection(db,"users"),where("role","==","folderAdmin")))
    ]);
    const saved=new Map();folderSnap.forEach(d=>saved.set(d.id,{id:d.id,...d.data()}));
    const defaults=["Rasel Fan's Group","গ্রুপ ফোল্ডার ২","গ্রুপ ফোল্ডার ৩","গ্রুপ ফোল্ডার ৪","গ্রুপ ফোল্ডার ৫","গ্রুপ ফোল্ডার ৬","গ্রুপ ফোল্ডার ৭","গ্রুপ ফোল্ডার ৮"];
    const folders=defaults.map((name,i)=>({id:String(i+1),name:saved.get(String(i+1))?.name||name,deleted:!!saved.get(String(i+1))?.deleted,custom:false}));
    folderSnap.forEach(d=>{const x=d.data()||{};if(x.custom)folders.push({id:d.id,name:x.name||"নতুন ফোল্ডার",deleted:!!x.deleted,custom:true});});
    const memberCounts=new Map(),adminCounts=new Map();
    memberSnap.forEach(d=>{const id=String(d.data().folderId||"");memberCounts.set(id,(memberCounts.get(id)||0)+1);});
    adminSnap.forEach(d=>{const id=String(d.data().folderId||"");adminCounts.set(id,(adminCounts.get(id)||0)+1);});
    host.innerHTML=folders.map(f=>{
      const count=memberCounts.get(f.id)||0,admins=adminCounts.get(f.id)||0;
      const canDelete=f.id!=="1"&&!f.deleted&&count===0&&admins===0;
      const visibilityButton=!f.deleted?(f.hidden?`<button class="small-btn" data-unhide-folder="${clean(f.id)}">Unhide — সবাই দেখবে</button>`:`<button class="small-btn" data-hide-folder="${clean(f.id)}">Hide — শুধু Super Admin</button>`):"";
      return `<div class="member-card"><div style="flex:1"><b>${clean(f.name)}</b><br><small>সদস্য: ${count} • ফোল্ডার অ্যাডমিন: ${admins} • ID: ${clean(f.id)} • ${f.deleted?"মুছে রাখা":f.hidden?"লুকানো":"সবার জন্য দৃশ্যমান"}</small></div>${visibilityButton}${f.deleted?`<button class="small-btn" data-restore-folder="${clean(f.id)}">আবার চালু</button>`:canDelete?`<button class="small-btn" data-delete-folder="${clean(f.id)}" data-custom-folder="${f.custom?"yes":"no"}">ফোল্ডার ডিলিট</button>`:`<small>${f.id==="1"?"মূল ফোল্ডার সুরক্ষিত":"সদস্য/অ্যাডমিন থাকায় ডিলিট বন্ধ"}</small>`}</div>`;
    }).join("")||"কোনো ফোল্ডার নেই।";
    host.querySelectorAll("[data-delete-folder]").forEach(btn=>btn.onclick=async()=>{if(!requireSuper())return;
      const id=btn.dataset.deleteFolder;
      if(!confirm("এই খালি ফোল্ডারটি মুছবেন? ফোল্ডারের সদস্য ও অ্যাডমিন না থাকলেই শুধু মুছতে পারবেন।"))return;
      try{
        if(btn.dataset.customFolder==="yes")await deleteDoc(doc(db,"folders",id));
        else await setDoc(doc(db,"folders",id),{deleted:true,updatedAt:Date.now()},{merge:true});
        await auditAction("সদস্য ফোল্ডার মুছে ফেলা",id,id);await groupTiles();await renderFolderManagement();alert("ফোল্ডার মুছে ফেলা হয়েছে। সদস্যদের কোনো তথ্য মুছা হয়নি।");
      }catch(e){alert("ফোল্ডার মুছতে পারেননি: "+e.message);}
    });
    host.querySelectorAll("[data-hide-folder],[data-unhide-folder]").forEach(btn=>btn.onclick=async()=>{
      if(!isSuper())return;
      const id=btn.dataset.hideFolder||btn.dataset.unhideFolder,hidden=!!btn.dataset.hideFolder;
      const label=hidden?"লুকাবেন":"সবার জন্য দেখাবেন";
      if(!confirm("এই ফোল্ডারটি "+label+"? সদস্য ও ফোল্ডারের তথ্য অক্ষত থাকবে।"))return;
      btn.disabled=true;
      try{await setDoc(doc(db,"folders",id),{hidden,updatedAt:Date.now()},{merge:true});await auditAction(hidden?"সদস্য ফোল্ডার Hide":"সদস্য ফোল্ডার Unhide",id,id);await groupTiles();await renderFolderManagement();}
      catch(e){alert("ফোল্ডারের দৃশ্যমানতা পরিবর্তন হয়নি: "+e.message);btn.disabled=false;}
    });
    host.querySelectorAll("[data-restore-folder]").forEach(btn=>btn.onclick=async()=>{if(!requireSuper())return;
      try{await setDoc(doc(db,"folders",btn.dataset.restoreFolder),{deleted:false,updatedAt:Date.now()},{merge:true});await auditAction("সদস্য ফোল্ডার পুনরায় চালু",btn.dataset.restoreFolder,btn.dataset.restoreFolder);await groupTiles();await renderFolderManagement();}catch(e){alert("ফোল্ডার চালু করা যায়নি: "+e.message);}
    });
  }catch(e){host.textContent="ফোল্ডার তালিকা লোড হয়নি: "+e.message;}
}
function isAppLogoBanner(b){
  const raw=b.imageUrl||b.image||b.url||b.bannerUrl||"";
  if(!raw)return false;
  try{return new URL(raw,location.href).pathname.toLowerCase().endsWith("/logo.svg");}
  catch(e){return raw.split("?")[0].toLowerCase().endsWith("logo.svg");}
}
function isRequestedRemovalBanner(b){
  const raw=b.imageUrl||b.image||b.url||b.bannerUrl||"";
  if(!raw)return false;
  try{
    const u=new URL(raw,location.href);
    return u.hostname.toLowerCase()==="i.postimg.cc" && u.pathname==="/cHPCkZHT/1796990558213.jpg";
  }catch(e){return String(raw).split("?")[0]==="https://i.postimg.cc/cHPCkZHT/1796990558213.jpg";}
}
async function renderBannerManagement(){
  const host=$("bannerAdminList");if(!host||!isSuper())return;
  host.textContent="ব্যানার লোড হচ্ছে...";
  try{
    const snap=await getDocs(query(collection(db,"banners"),orderBy("createdAt","desc")));
    // Remove only the two specifically identified mistaken banner records; keep app logo assets and all other banners untouched.
    const unwantedDocs=snap.docs.filter(d=>{const b=d.data()||{};return isAppLogoBanner(b)||isRequestedRemovalBanner(b);});
    for(const d of unwantedDocs){
      await deleteDoc(doc(db,"banners",d.id));
      await auditAction("নির্দিষ্ট ভুল ব্যানার রেকর্ড মুছে ফেলা",d.id);
    }
    const visibleDocs=snap.docs.filter(d=>!unwantedDocs.some(x=>x.id===d.id));
    if(!visibleDocs.length){host.textContent="এখনো কোনো ব্যানার যোগ করা হয়নি।";return;}
    host.innerHTML="";
    visibleDocs.forEach(d=>{
      const b=d.data()||{},item=document.createElement("div"),img=document.createElement("img"),info=document.createElement("div"),del=document.createElement("button");
      item.className="member-card";img.src=b.imageUrl||b.image||b.url||b.bannerUrl||"";img.alt=b.title||"ব্যানার";img.style.cssText="width:76px;height:48px;object-fit:cover;border-radius:8px";
      info.style.flex="1";info.innerHTML=`<b>${clean(b.title||"ব্যানার")}</b><br><small>${new Date(b.createdAt||0).toLocaleString("bn-BD")}</small>`;
      del.className="small-btn";del.textContent="ডিলিট";del.onclick=async()=>{if(!requireSuper())return;
        if(!confirm("এই ব্যানারটি মুছে ফেলবেন?"))return;
        del.disabled=true;try{await deleteDoc(doc(db,"banners",d.id));await auditAction("ব্যানার মুছে ফেলা",b.title||d.id);await renderBannerManagement();alert("ব্যানার মুছে ফেলা হয়েছে।");}catch(e){alert("ব্যানার মুছতে পারেননি: "+e.message);del.disabled=false;}
      };
      item.append(img,info,del);host.append(item);
    });
  }catch(e){host.textContent="ব্যানার তালিকা লোড হয়নি: "+e.message;}
}
async function openGroup(id){
  const folderSnap=await getDoc(doc(db,"folders",String(id)));
  const folder=folderSnap.exists()?folderSnap.data():{};
  if(folder.hidden&&!isSuper()){alert("এই ফোল্ডারটি বর্তমানে শুধু Super Admin দেখতে পারবেন।");return;}
  const folderName=folder.name||(String(id)==="1"?"Rasel Fan's Group":"গ্রুপ ফোল্ডার "+id);
  const allMembers=await getDocs(query(collection(db,"members"),where("folderId","==",String(id))));
  const rows=[];allMembers.forEach(d=>{const x=d.data();if(String(x.folderId)===String(id))rows.push({id:d.id,...x});});
  const linkFor=value=>/^https:\/\/(www\.)?tiktok\.com\//i.test(String(value||""))?String(value):"";
  const memberCard=m=>{
    const photo=m.photoUrl||m.photo||"logo.jpg",name=m.name||"সদস্য",role=m.role||m.designation||m.email||"গ্রুপ সদস্য",tiktok=linkFor(m.tiktok||m.tiktokUrl);
    return '<article class="fan-member"><img class="fan-photo" src="'+clean(photo)+'" alt="'+clean(name)+'" loading="lazy" onerror="this.src=\'logo.jpg\'"><div class="fan-info"><b>'+clean(name)+'</b><span>'+clean(role)+'</span>'+(tiktok?'<a class="tiktok-btn" href="'+clean(tiktok)+'" target="_blank" rel="noopener noreferrer">♪ TikTok প্রোফাইল</a>':'<small>TikTok লিংক দেওয়া হয়নি</small>')+'</div>'+(m.id&&isFolderAdmin(id)?'<button class="small-btn" data-edit-member="'+clean(m.id)+'" data-name="'+clean(name)+'" data-role="'+clean(m.role||m.designation||"")+'" data-tiktok="'+clean(m.tiktok||m.tiktokUrl||"")+'" data-photo="'+clean(m.photoUrl||m.photo||"")+'">সম্পাদনা</button><button class="small-btn" data-del-member="'+clean(m.id)+'">মুছুন</button>':'')+'</article>';
  };
  let cards="";
  if(String(id)==="1"){
    cards=raselFans.map(m=>memberCard({name:m.name,role:m.role,photoUrl:m.photo,tiktok:m.tiktok})).join("")+rows.map(memberCard).join("");
  }else{cards=rows.map(memberCard).join("");}
  const count=(String(id)==="1"?raselFans.length:0)+rows.length;
  const head='<div class="fan-group-head">'+(folder.logoUrl?'<img src="'+clean(folder.logoUrl)+'" alt="'+clean(folderName)+' logo">':'<div class="folder-head-placeholder">♛</div>')+'<div><h3>'+clean(folderName)+'</h3><p>আমাদের পরিবারের সদস্যবৃন্দ</p><small>মোট সদস্য: '+count+' জন</small></div></div>';
  showPanel(folderName,head+'<div class="fan-members-grid">'+(cards||'<p>এখনো কোনো সদস্য যোগ করা হয়নি।</p>')+'</div>');
  if(isFolderAdmin(id)){
    $("panelBody").insertAdjacentHTML("beforeend",'<hr><h3>সদস্য যোগ করুন</h3><label>নাম<input id="mName" placeholder="সদস্যের নাম"></label><label>পদবী<input id="mRole" placeholder="যেমন: গ্রুপ সদস্য"></label><label>TikTok লিংক<input id="mTikTok" type="url" placeholder="https://www.tiktok.com/@username"></label><label>ছবির HTTPS লিংক (ঐচ্ছিক)<input id="mPhoto" type="url" placeholder="https://..."></label><button id="saveMember" class="gold-btn">সদস্য যোগ করুন</button>');
    $("saveMember").addEventListener("click",async()=>{if(!requireMemberManager(id))return;
      const name=$("mName").value.trim(),role=$("mRole").value.trim(),tiktok=$("mTikTok").value.trim(),photoUrl=$("mPhoto").value.trim(),button=$("saveMember");
      if(!name||!role)return alert("নাম ও পদবী লিখুন।");
      if(tiktok&&!/^https:\/\/(www\.)?tiktok\.com\//i.test(tiktok))return alert("সঠিক TikTok HTTPS লিংক দিন।");
      if(photoUrl&&!/^https:\/\//i.test(photoUrl))return alert("ছবির HTTPS লিংক দিন।");
      button.disabled=true;try{await addDoc(collection(db,"members"),{folderId:String(id),name,role,tiktok,photoUrl,createdAt:Date.now()});await auditAction("সদস্য যোগ",name,id);await openGroup(id);}catch(e){alert("সদস্য যোগ করা যায়নি: "+e.message);button.disabled=false;}
    });
  }
  document.querySelectorAll("[data-edit-member]").forEach(b=>b.onclick=async()=>{if(!requireMemberManager(id))return;
    const name=prompt("সদস্যের নাম লিখুন:",b.dataset.name||"");if(name===null)return;if(!name.trim())return alert("নাম খালি রাখা যাবে না。");
    const role=prompt("সদস্যের পদবী লিখুন:",b.dataset.role||"");if(role===null)return;if(!role.trim())return alert("পদবী খালি রাখা যাবে না。");
    const tiktok=prompt("TikTok HTTPS লিংক লিখুন:",b.dataset.tiktok||"");if(tiktok===null)return;if(tiktok.trim()&&!/^https:\/\/(www\.)?tiktok\.com\//i.test(tiktok.trim()))return alert("সঠিক TikTok HTTPS লিংক দিন।");
    const photoUrl=prompt("ছবির HTTPS লিংক (না থাকলে ফাঁকা রাখুন):",b.dataset.photo||"");if(photoUrl===null)return;if(photoUrl.trim()&&!/^https:\/\//i.test(photoUrl.trim()))return alert("ছবির HTTPS লিংক দিন।");
    try{await updateDoc(doc(db,"members",b.dataset.editMember),{name:name.trim(),role:role.trim(),tiktok:tiktok.trim(),photoUrl:photoUrl.trim()});await auditAction("সদস্যের তথ্য সম্পাদনা",name.trim(),id);await openGroup(id);}catch(e){alert("সদস্যের তথ্য পরিবর্তন করা যায়নি: "+e.message);}
  });
  document.querySelectorAll("[data-del-member]").forEach(b=>b.onclick=async()=>{if(!requireMemberManager(id))return;if(!confirm("এই সদস্যকে ফোল্ডার থেকে মুছবেন?"))return;try{await deleteDoc(doc(db,"members",b.dataset.delMember));await auditAction("সদস্য মুছে ফেলা",b.dataset.delMember,id);await openGroup(id);}catch(e){alert("সদস্য মুছতে পারেননি: "+e.message);}});
}
// Gifter ranking: rank 1 = biggest/top. Gifters without a saved rank keep the
// legacy order (collection order reversed, as the ranking showed before).
async function loadGiftersRanked(){
  const s=await getDocs(collection(db,"gifters"));const list=[];
  s.forEach(d=>list.push({id:d.id,...d.data()}));
  const legacy=[...list].reverse();
  if(list.some(g=>Number(g.rank)>0))
    list.sort((a,b)=>((Number(a.rank)>0?Number(a.rank):1e9)-(Number(b.rank)>0?Number(b.rank):1e9))||(legacy.indexOf(a)-legacy.indexOf(b)));
  else list.reverse();
  return list;
}
async function saveGifterRanks(list){
  for(let i=0;i<list.length;i++)
    if(Number(list[i].rank)!==i+1){await updateDoc(doc(db,"gifters",list[i].id),{rank:i+1});list[i].rank=i+1;}
}
async function openGifters(){
  const list=await loadGiftersRanked();let html="";
  list.forEach((g,i)=>{html+=`<div class="member-card"><img src="${clean(g.photoUrl||"")}" onerror="this.style.display='none'"><div><b>#${i+1} ${clean(g.name)}</b><br>${g.tiktokUrl?`<a target="_blank" rel="noopener" href="${clean(g.tiktokUrl)}">TikTok প্রোফাইল</a>`:""}${isSuper()?`<br><label>র‍্যাংক <input type="number" min="1" max="${list.length}" step="1" value="${i+1}" data-rank-input="${g.id}" style="width:64px"></label> <button class="small-btn" data-rank-gifter="${g.id}">র‍্যাংক সেভ</button>`:""}</div>${isSuper()?`<button class="small-btn" data-del-gifter="${g.id}">মুছুন</button>`:""}</div>`});
  showPanel("Raseljoy all Gifters",html||"এখনো কোনো গিফটার যোগ করা হয়নি।");
  document.querySelectorAll("[data-rank-gifter]").forEach(b=>b.onclick=async()=>{if(!requireSuper())return;
    const input=document.querySelector(`[data-rank-input="${b.dataset.rankGifter}"]`);
    let target=parseInt(input?.value,10);
    if(!Number.isFinite(target)||target<1)return alert("সঠিক র‍্যাংক নম্বর দিন (১ বা তার বেশি)।");
    target=Math.min(target,list.length);
    const from=list.findIndex(g=>g.id===b.dataset.rankGifter);if(from<0)return;
    const [moved]=list.splice(from,1);list.splice(target-1,0,moved);
    try{await saveGifterRanks(list);await auditAction("গিফটার র‍্যাংক বদল",moved.name||moved.id,"",{rank:target});alert(`✅ ${moved.name||"গিফটার"} এখন #${target} র‍্যাংকে। বাকিরা অটোমেটিক সরে গেছে।`);openGifters();}
    catch(e){alert("র‍্যাংক সেভ হয়নি: "+e.message);openGifters();}
  });
  document.querySelectorAll("[data-del-gifter]").forEach(b=>b.onclick=async()=>{if(!requireSuper())return;await deleteDoc(doc(db,"gifters",b.dataset.delGifter));await auditAction("গিফটার মুছে ফেলা",b.dataset.delGifter);openGifters()});
}
function subscribePublic(){
  unsubscribers.push(onSnapshot(doc(db,"settings","home"),snap=>{
    const d=snap.data()||{};
    $("noticeText").textContent=d.notice||"Raseljoy BD কমিউনিটিতে স্বাগতম। সবাইকে আন্তরিক শুভেচ্ছা...";
  },error=>console.error("Notice load failed:",error)));
  unsubscribers.push(onSnapshot(collection(db,"banners"),snap=>{
    const items=[];snap.forEach(d=>{const item={id:d.id,...d.data()};if(!isAppLogoBanner(item)&&!isRequestedRemovalBanner(item))items.push(item);});
    items.sort((a,b)=>(Number(b.createdAt)||0)-(Number(a.createdAt)||0));
    const target=$("bannerSlides"),dots=$("bannerDots");
    if(window.bannerTimer){clearInterval(window.bannerTimer);window.bannerTimer=null;}
    target.replaceChildren();dots.replaceChildren();
    if(!items.length){
      const slide=document.createElement("article");slide.className="banner-slide fallback-banner";
      target.append(slide);return;
    }
    items.forEach((b,i)=>{
      const imageUrl=b.imageUrl||b.image||b.url||b.bannerUrl||"";
      const slide=document.createElement("article");slide.className="banner-slide"+(imageUrl?" has-banner":"");
      if(imageUrl){
        const img=document.createElement("img");img.alt="Raseljoy BD banner";img.loading=i===0?"eager":"lazy";img.decoding="async";
        img.onerror=()=>{img.remove();slide.classList.remove("has-banner");const warning=document.createElement("small");warning.textContent="এই ব্যানারের ছবিটি লোড করা যায়নি।";warning.style.cssText="position:absolute;bottom:8px;left:12px;color:#fff;z-index:3";slide.append(warning);};
        img.src=imageUrl;slide.append(img);
      }
      // Uploaded banners are displayed as clean images without text overlays.
      target.append(slide);
      const dot=document.createElement("i");if(i===0)dot.className="on";dots.append(dot);
    });
    target.scrollLeft=0;
    const updateActiveDot=()=>{
      const width=target.clientWidth||1;
      const idx=Math.max(0,Math.min(items.length-1,Math.round(target.scrollLeft/width)));
      dots.querySelectorAll("i").forEach((dot,i)=>dot.classList.toggle("on",i===idx));
    };
    target.onscroll=updateActiveDot;
    if(items.length>1){
      window.bannerTimer=setInterval(()=>{
        const width=target.clientWidth||1;
        const current=Math.round(target.scrollLeft/width);
        const next=(current+1)%items.length;
        target.scrollTo({left:next*width,behavior:"smooth"});
      },6000);
    }
  },error=>{
    console.error("Banner load failed:",error);
    if(window.bannerTimer){clearInterval(window.bannerTimer);window.bannerTimer=null;}
    $("bannerSlides").innerHTML='<article class="banner-slide fallback-banner"></article>';
    $("bannerDots").innerHTML="";
  }));
}
async function renderFolderAdmins(){
  const host=$("folderAdminList");if(!host||!isSuper())return;host.textContent="লোড হচ্ছে...";
  try{
    const snap=await getDocs(query(collection(db,"users"),where("role","==","folderAdmin")));
    if(snap.empty){host.textContent="এখনো কোনো ফোল্ডার অ্যাডমিন নিয়োগ করা হয়নি।";return;}
    host.innerHTML="";
    snap.forEach(userSnap=>{
      const u=userSnap.data(),item=document.createElement("div"),info=document.createElement("div"),btn=document.createElement("button");
      item.className="member-card";info.innerHTML=`<b>${clean(u.email||"ইমেইল নেই")}</b><br><small>গ্রুপ ফোল্ডার ${clean(u.folderId||"—")}</small>`;
      btn.className="small-btn";btn.textContent="অ্যাডমিন বাতিল";
      btn.onclick=async()=>{if(!requireSuper())return;if(!confirm(`${u.email||"এই সদস্য"}-এর ফোল্ডার অ্যাডমিন ক্ষমতা বাতিল করবেন?`))return;try{await updateDoc(doc(db,"users",userSnap.id),{role:"member",folderId:deleteField()});await auditAction("ফোল্ডার অ্যাডমিন বাতিল",u.email,u.folderId);await renderFolderAdmins();alert("ফোল্ডার অ্যাডমিন ক্ষমতা বাতিল হয়েছে।");}catch(e){alert("পরিবর্তন করা যায়নি: "+e.message);}};
      item.append(info,btn);host.append(item);
    });
  }catch(e){host.textContent="তালিকা লোড করা যায়নি: "+e.message;}
}
async function assignFolderAdmin(){
  if(!isSuper())return;
  const email=$("folderAdminEmail").value.trim().toLowerCase(),folderId=$("folderAdminSelect").value;
  if(!email||!email.includes("@")){alert("সদস্যের সঠিক Gmail লিখুন।");return;}
  try{
    const matches=await getDocs(query(collection(db,"users"),where("email","==",email)));
    if(matches.empty){alert("এই Gmail দিয়ে সদস্য এখনো অ্যাপে লগইন করেননি। আগে তাকে একবার Google দিয়ে লগইন করতে বলুন।");return;}
    const target=matches.docs[0];if(SUPER_ADMIN_EMAILS.includes(email)){alert("এই Gmail ইতিমধ্যে সুপার অ্যাডমিন।");return;}
    await updateDoc(doc(db,"users",target.id),{role:"folderAdmin",folderId:String(folderId)});await auditAction("ফোল্ডার অ্যাডমিন নিয়োগ",email,folderId);
    $("folderAdminEmail").value="";await renderFolderAdmins();alert(`গ্রুপ ফোল্ডার ${folderId}-এর অ্যাডমিন নিয়োগ সম্পন্ন হয়েছে।`);
  }catch(e){alert("অ্যাডমিন নিয়োগ করা যায়নি: "+e.message);}
}

async function openMembers(){
  const cards=raselFans.map(m=>`<article class="fan-member"><img class="fan-photo" src="${clean(m.photo)}" alt="${clean(m.name)}" loading="lazy" onerror="this.src='icons/app-icon.svg'"><div class="fan-info"><b>${clean(m.name)}</b><span>${clean(m.role)}</span><small>📍 ${clean(m.place)}</small><a class="tiktok-btn" href="${clean(m.tiktok)}" target="_blank" rel="noopener noreferrer">♪ TikTok প্রোফাইল</a></div></article>`).join("");
  showPanel("সদস্য তালিকা",`<p>Rasel Fan's Group-এর ${raselFans.length} জন সদস্য</p><div class="fan-members-grid">${cards}</div>`);
}
async function compressImageForFirestore(file,maxBytes=650000){
  if(!file || !file.type.startsWith("image/")) throw new Error("ছবির ফাইল নির্বাচন করুন।");
  const url=URL.createObjectURL(file);
  try {
    const img=new Image(); img.src=url;
    await new Promise((ok,no)=>{img.onload=ok;img.onerror=()=>no(new Error("ছবি খোলা যায়নি।"));});
    let scale=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));
    for(let n=0;n<6;n++){
      const c=document.createElement("canvas");
      c.width=Math.max(1,Math.round(img.naturalWidth*scale));
      c.height=Math.max(1,Math.round(img.naturalHeight*scale));
      c.getContext("2d").drawImage(img,0,0,c.width,c.height);
      for(let q=0.82;q>=0.42;q-=0.08){
        const data=c.toDataURL("image/jpeg",q);
        if(Math.ceil((data.length-data.indexOf(",")-1)*0.75)<=maxBytes)return data;
      }
      scale*=0.75;
    }
    throw new Error("ছবিটি ৬৫০ KB-এর মধ্যে ছোট করা যাচ্ছে না। ছোট ছবি নিন।");
  } finally { URL.revokeObjectURL(url); }
}

async function openGallery(){
  document.getElementById("galleryFullscreen")?.remove();
  let lastDoc=null, loading=false, hasMore=true, shown=0;
  document.body.classList.add("gallery-fullscreen-active");
  const overlay=document.createElement("div");
  overlay.id="galleryFullscreen";
  const upload=isSuper()?'<div class="gallery-full-upload"><input id="galleryFile" type="file" accept="image/*" hidden><input id="galleryCaption" type="text" maxlength="100" placeholder="ছবির বর্ণনা (ঐচ্ছিক)"><button id="gallerySave" type="button">＋ ছবি যোগ</button></div>':"";
  overlay.innerHTML='<button id="galleryFullClose" class="gallery-full-close" type="button" aria-label="গ্যালারি বন্ধ করুন">✕</button>'+upload+'<div class="gallery-full-scroll" id="galleryFullScroll"></div><button id="galleryLoadMore" class="gallery-full-load-more" type="button">আরও ছবি দেখুন</button><div class="gallery-full-hint">ছবি পাল্টাতে ওপর-নিচে সোয়াইপ করুন</div>';
  document.body.appendChild(overlay);
  $("contentPanel")?.classList.add("hidden");
  const scroll=$("galleryFullScroll"), more=$("galleryLoadMore");
  const close=()=>{overlay.remove();document.body.classList.remove("gallery-fullscreen-active");};
  $("galleryFullClose").onclick=close;
  const onKey=e=>{if(e.key==="Escape"&&document.getElementById("galleryFullscreen")){close();document.removeEventListener("keydown",onKey);}};
  document.addEventListener("keydown",onKey);
  async function loadMore(){
    if(loading||!hasMore)return;
    loading=true;more.disabled=true;more.textContent="ছবি লোড হচ্ছে...";
    try{
      const constraints=[orderBy("createdAt","desc"),limit(20)];
      if(lastDoc)constraints.push(startAfter(lastDoc));
      const snap=await getDocs(query(collection(db,"gallery"),...constraints));
      if(!snap.empty)lastDoc=snap.docs[snap.docs.length-1];
      const docs=snap.docs;
      docs.forEach(d=>{
        const g={id:d.id,...d.data()},idx=shown++;
        const slide=document.createElement("section");
        slide.className="gallery-full-slide";slide.dataset.galleryIndex=String(idx);
        slide.innerHTML='<img class="gallery-full-image" src="'+clean(g.imageUrl)+'" alt="'+clean(g.caption||"Gallery photo")+'" loading="'+(idx<2?"eager":"lazy")+'" draggable="false"><div class="gallery-full-shade"></div><div class="gallery-full-caption"><b>'+clean(g.caption||"ছবি")+'</b><small>'+clean(g.author||"সদস্য")+'</small></div><div class="gallery-full-actions"><button class="gallery-full-download" type="button" data-download-gallery="'+clean(g.imageUrl)+'" data-download-name="'+clean(g.caption||"Raseljoy-BD-photo")+'" aria-label="ছবি ডাউনলোড">↓</button>'+(isSuper()?'<button class="gallery-full-delete" type="button" data-del-gallery="'+clean(g.id)+'" aria-label="ছবি মুছুন">মুছুন</button>':"")+'</div><div class="gallery-full-counter">'+(idx+1)+'</div>';
        scroll.appendChild(slide);
      });
      hasMore=docs.length===20;more.hidden=!hasMore;
      if(!shown)scroll.innerHTML='<div class="gallery-full-empty">এখনো কোনো ছবি যোগ করা হয়নি।</div>';
    }catch(e){alert("গ্যালারি লোড করা যায়নি: "+e.message);more.textContent="আবার চেষ্টা করুন";}
    finally{loading=false;more.disabled=false;if(hasMore)more.textContent="আরও ছবি দেখুন";}
  }
  more.onclick=loadMore;
  overlay.addEventListener("click",async event=>{
    const b=event.target.closest("[data-download-gallery],[data-del-gallery]");
    if(!b)return;
    if(b.hasAttribute("data-del-gallery")){
      if(!requireSuper())return;
      if(!confirm("এই ছবিটি মুছে ফেলবেন?"))return;
      try{await deleteDoc(doc(db,"gallery",b.dataset.delGallery));if(isSuper())await auditAction("গ্যালারির ছবি মুছে ফেলা",b.dataset.delGallery);openGallery();}
      catch(e){alert("ছবি মুছতে পারেননি: "+e.message);}
      return;
    }
    const url=b.dataset.downloadGallery,name=(b.dataset.downloadName||"Raseljoy-BD-photo").replace(/[^a-zA-Z0-9-]+/g,"-").slice(0,60)||"Raseljoy-BD-photo";
    b.disabled=true;b.textContent="…";
    try{
      const response=await fetch(url);if(!response.ok)throw new Error("ছবিটি পাওয়া যায়নি");
      const blob=await response.blob(),objectUrl=URL.createObjectURL(blob),a=document.createElement("a");
      a.href=objectUrl;a.download=name+(blob.type.includes("png")?".png":blob.type.includes("webp")?".webp":blob.type.includes("gif")?".gif":".jpg");
      document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(objectUrl),1500);b.textContent="✓";
    }catch(e){
      const a=document.createElement("a");a.href=url;a.target="_blank";a.rel="noopener noreferrer";document.body.appendChild(a);a.click();a.remove();
      alert("ছবিটি নতুন ট্যাবে খুললে Chrome-এর ডাউনলোড অপশন ব্যবহার করুন।");b.textContent="↓";
    }finally{b.disabled=false;}
  });
  $("gallerySave")?.addEventListener("click",async()=>{
    if(!isSuper())return alert("শুধু Super Admin ছবি আপলোড করতে পারবেন।");
    const file=$("galleryFile").files?.[0],caption=$("galleryCaption").value.trim(),btn=$("gallerySave");
    if(!file){$("galleryFile").click();return;}
    btn.disabled=true;btn.textContent="আপলোড হচ্ছে...";
    try{
      const imageUrl=await compressImageForFirestore(file);
      await addDoc(collection(db,"gallery"),{imageUrl,caption,uid:currentUser.uid,author:currentUser.displayName||"Super Admin",createdAt:Date.now()});
      await auditAction("গ্যালারিতে ছবি আপলোড",caption);openGallery();
    }catch(e){alert("ছবি আপলোড হয়নি: "+e.message);btn.disabled=false;btn.textContent="＋ ছবি যোগ";}
  });
  $("galleryFile")?.addEventListener("change",()=>{const f=$("galleryFile").files?.[0];if(f)$("gallerySave").textContent="আপলোড করুন: "+f.name.slice(0,18);});
  await loadMore();
}
async function openPosts(){
  let lastDoc=null,loading=false,hasMore=true,rendered=0;
  const form=isSuper()?'<div class="admin-list"><h3>নতুন পোস্ট (শুধু Super Admin)</h3><textarea id="postText" rows="3" placeholder="পোস্টের লেখা লিখুন..." style="width:100%;padding:10px;border-radius:10px"></textarea><button id="postSave" class="gold-btn">পোস্ট প্রকাশ করুন</button></div>':"<p>পোস্ট প্রকাশ শুধু Super Admin করতে পারবেন। সকল সদস্য পোস্ট দেখতে পারবেন।</p>";
  showPanel("Posts",form+'<div id="postsList"></div><button id="postsLoadMore" class="gold-btn" type="button">আরও পোস্ট দেখুন</button>');
  const host=$("postsList"),more=$("postsLoadMore");
  $("postSave")?.addEventListener("click",async()=>{
    if(!isSuper())return alert("শুধু Super Admin পোস্ট প্রকাশ করতে পারবেন।");
    const text=$("postText").value.trim();if(!text)return alert("পোস্টের লেখা লিখুন।");
    const btn=$("postSave");btn.disabled=true;
    try{await addDoc(collection(db,"posts"),{text,uid:currentUser.uid,author:currentUser.displayName||"Super Admin",likes:0,createdAt:Date.now()});openPosts();}
    catch(e){alert("পোস্ট করা যায়নি: "+e.message);btn.disabled=false;}
  });
  async function loadMore(){
    if(loading||!hasMore)return;
    loading=true;more.disabled=true;more.textContent="পোস্ট লোড হচ্ছে...";
    try{
      const constraints=[orderBy("createdAt","desc"),limit(10)];
      if(lastDoc)constraints.push(startAfter(lastDoc));
      const snap=await getDocs(query(collection(db,"posts"),...constraints));
      if(!snap.empty)lastDoc=snap.docs[snap.docs.length-1];
      snap.forEach(d=>{
        const p={id:d.id,...d.data()},card=document.createElement("article");
        card.className="member-card";card.style.cssText="display:block;padding:14px";
        card.innerHTML='<b>'+clean(p.author||"সদস্য")+'</b><p style="white-space:pre-wrap">'+clean(p.text||"")+'</p><small>'+new Date(p.createdAt||Date.now()).toLocaleString("bn-BD")+'</small><div style="display:flex;gap:8px;margin-top:10px"><button class="small-btn" data-like-post="'+clean(p.id)+'">❤️ '+Number(p.likes||0)+'</button>'+(isSuper()?'<button class="small-btn" data-del-post="'+clean(p.id)+'">মুছুন</button>':"")+'</div>';
        host.appendChild(card);rendered++;
      });
      hasMore=snap.docs.length===10;more.hidden=!hasMore;
      if(!rendered)host.innerHTML="<p>এখনো কোনো পোস্ট নেই।</p>";
    }catch(e){alert("পোস্ট লোড করা যায়নি: "+e.message);more.textContent="আবার চেষ্টা করুন";}
    finally{loading=false;more.disabled=false;if(hasMore)more.textContent="আরও পোস্ট দেখুন";}
  }
  more.onclick=loadMore;
  host.addEventListener("click",async event=>{
    const like=event.target.closest("[data-like-post]"),del=event.target.closest("[data-del-post]");
    if(like){
      like.disabled=true;
      try{await updateDoc(doc(db,"posts",like.dataset.likePost),{likes:increment(1)});const n=Number((like.textContent.match(/\d+/)||["0"])[0])+1;like.textContent="❤️ "+n;}
      catch(e){alert("লাইক দেওয়া যায়নি: "+e.message);like.disabled=false;}
    }else if(del){
      if(!requireSuper())return;
      if(!confirm("এই পোস্টটি মুছে ফেলবেন?"))return;
      try{await deleteDoc(doc(db,"posts",del.dataset.delPost));if(isSuper())await auditAction("পোস্ট মুছে ফেলা",del.dataset.delPost);del.closest("article")?.remove();}
      catch(e){alert("পোস্ট মুছতে পারেননি: "+e.message);}
    }
  });
  await loadMore();
}
function openMore(){
  showPanel("RASEL FAN'S GROUP",`
    <section class="rasel-group-menu">
      <div class="rasel-group-menu-hero"><span>♛</span><h3>RASEL FAN'S GROUP</h3><p>একতা • সম্মান • ভালোবাসা • বন্ধুত্ব</p></div>
      <a class="rasel-group-action rasel-group-apply" href="https://wa.me/96551633302" target="_blank" rel="noopener noreferrer"><span>📝</span><span><b>নতুন সদস্য এড হওয়ার আবেদন</b><small>WhatsApp-এ আবেদন পাঠান</small></span><i>›</i></a>
      <a class="rasel-group-action rasel-group-complaint" href="https://wa.me/966509848785" target="_blank" rel="noopener noreferrer"><span>📩</span><span><b>অভিযোগ বক্স</b><small>সমস্যা বা অভিযোগ জানান</small></span><i>›</i></a>
      <button class="rasel-group-action rasel-group-rules" id="openRaselGroupRules" type="button"><span>📜</span><span><b>গ্রুপে এড হওয়ার শর্তাবলী</b><small>গ্রুপের নিয়ম-কানুন পড়ুন</small></span><i>›</i></button>
      <button class="rasel-group-action rasel-group-rules" id="openCommunityHub" type="button"><span>🎮</span><span><b>বন্ধুদের আড্ডা ও পয়েন্ট গেম</b><small>কুইজ, ধাঁধা, ব্যাজ, লেভেল ও সাপ্তাহিক চ্যালেঞ্জ</small></span><i>›</i></button>
    </section>`);
  $("openCommunityHub").onclick=()=>openCommunityHub(showPanel,currentUser,db);
  $("openRaselGroupRules").onclick=()=>showPanel("গ্রুপে এড হওয়ার শর্তাবলী",`
    <section class="rasel-group-rules-page">
      <p class="rasel-rules-intro">RASEL FAN'S GROUP একটি সামাজিক ও বন্ধুত্বপূর্ণ কমিউনিটি। গ্রুপে যুক্ত হওয়ার আগে নিচের নিয়মগুলো মনোযোগ দিয়ে পড়ুন এবং মেনে চলতে সম্মত হোন।</p>
      <ol>
        <li>আপনার TikTok আইডিতে আমাদের গ্রুপের নির্ধারিত DB (প্রোফাইল ছবি) ব্যবহার করতে হবে।</li>
        <li>কোনো গালিবাজ, অশালীন ভাষা ব্যবহারকারী বা নিয়মিত অন্যকে অপমান করে—এমন ব্যক্তির সঙ্গে ঘনিষ্ঠতা বা গ্রুপের পরিচয় ব্যবহার করে সমর্থনমূলক সম্পর্ক রাখা যাবে না।</li>
        <li>গ্রুপের সকল সদস্যের প্রতি সম্মান, ভালোবাসা ও শ্রদ্ধা বজায় রাখতে হবে।</li>
        <li>গ্রুপের দায়িত্বশীল সদস্য ও অ্যাডমিনদের যুক্তিসংগত নির্দেশনা মেনে চলতে হবে। কোনো বিষয়ে আপত্তি থাকলে ভদ্রভাবে দায়িত্বশীলদের জানাতে হবে।</li>
        <li>নিয়মিত রাসেলজয়ের ভিডিও আপলোড ও শেয়ার করে গ্রুপের কার্যক্রমে সহযোগিতা করতে হবে।</li>
        <li>রাসেলজয় লাইভে থাকাকালীন অন্য কোনো লাইভের গেস্ট কলে যাওয়া যাবে না।</li>
        <li>নিজের TikTok আইডিতে রাজনৈতিক প্রচারণামূলক ভিডিও আপলোড করা যাবে না; গ্রুপের নিরপেক্ষ ও বন্ধুত্বপূর্ণ পরিবেশ বজায় রাখতে হবে।</li>
        <li>গ্রুপে থাকতে না চাইলে নিজের সমস্যা বা কারণ দায়িত্বশীল সদস্যদের জানিয়ে সম্মানের সঙ্গে বিদায় নিতে হবে।</li>
        <li>কোনো সদস্যকে গালি, হুমকি, অপমান, হয়রানি, বুলিং বা ব্যক্তিগত আক্রমণ করা যাবে না।</li>
        <li>ধর্ম, ভাষা, অঞ্চল, পেশা বা ব্যক্তিগত পরিচয় নিয়ে বিদ্বেষ, উসকানি বা বৈষম্যমূলক মন্তব্য করা যাবে না।</li>
        <li>গ্রুপে অপ্রাসঙ্গিক বিজ্ঞাপন, স্প্যাম, প্রতারণামূলক লিংক, ভুয়া খবর বা অনুমতি ছাড়া প্রচারণা শেয়ার করা যাবে না।</li>
        <li>কোনো সদস্যের ব্যক্তিগত ছবি, ফোন নম্বর, চ্যাট বা পরিচয়সংক্রান্ত তথ্য তার অনুমতি ছাড়া বাইরে প্রকাশ করা যাবে না।</li>
        <li>মতভেদ হলে ঝগড়া বা পাল্টাপাল্টি পোস্ট না করে দায়িত্বশীল সদস্য বা অ্যাডমিনের মাধ্যমে শান্তিপূর্ণভাবে সমাধান করতে হবে।</li>
        <li>গ্রুপের নাম, DB বা পরিচয় ব্যবহার করে কাউকে বিভ্রান্ত, অপমান বা প্রতারণা করা যাবে না।</li>
        <li>গ্রুপের কোনো সদস্যের কাছে জোর করে টাকা, উপহার বা ব্যক্তিগত সুবিধা চাওয়া যাবে না। আর্থিক লেনদেনের ক্ষেত্রে সতর্ক থাকুন।</li>
        <li>গ্রুপের সুনাম নষ্ট হয়—এমন আচরণ, ভুয়া পরিচয় বা ইচ্ছাকৃত বিভ্রান্তিকর তথ্য দেওয়া থেকে বিরত থাকতে হবে।</li>
        <li>সবার সঙ্গে সৌজন্যমূলক আচরণ করতে হবে এবং নতুন সদস্যদের স্বাগত জানিয়ে সহযোগিতা করতে হবে।</li>
        <li>নিয়ম ভঙ্গের অভিযোগ যাচাই করে দায়িত্বশীলরা সতর্কতা দিতে বা গ্রুপের নিয়ম অনুযায়ী সদস্যপদ স্থগিত/বাতিলের সুপারিশ করতে পারবেন। গুরুতর সিদ্ধান্তের আগে সংশ্লিষ্ট সদস্যকে নিজের বক্তব্য জানানোর সুযোগ দেওয়া উচিত।</li>
      </ol>
      <p class="rasel-rules-end">এই নিয়মগুলো মেনে চলার মাধ্যমে আমরা একটি নিরাপদ, সম্মানজনক ও আনন্দময় RASEL FAN'S GROUP গড়ে তুলব।</p>
    </section>`);
}

function adminVisibility(){$("adminPanel").classList.toggle("hidden",!isSuper());if(isSuper()){renderBannerManagement();renderFolderManagement();}if(isSuper()&&!$("auditLogBtn")){$("adminPanel").insertAdjacentHTML("afterbegin",`<button id="auditLogBtn" class="gold-btn">অ্যাডমিন কাজের হিসাব দেখুন</button>`);$("auditLogBtn").onclick=renderAuditLog;}$("authStatus").textContent=currentUser?`✅ ${roleLabel()} — ${currentUser.displayName||currentUser.email||"সদস্য"} (লগইন করা আছে)`:"সদস্য হিসেবে প্রবেশ করতে এক ট্যাপে Google লগইন করুন — পাসওয়ার্ড লাগবে না।";const ln=$("loggedInName");if(ln)ln.textContent=currentUser?`${roleLabel()} — ${currentUser.displayName||currentUser.email||"সদস্য"}`:"";$("loginBtn").classList.toggle("hidden",!!currentUser);$("logoutBtn").classList.toggle("hidden",!currentUser);}
$("loginBtn").dataset.authBound="yes";
$("loginBtn").onclick=async()=>{
  const button=$("loginBtn"),status=$("authStatus");
  try{
    button.disabled=true;
    button.textContent="Google খুলছে...";
    status.textContent="Google অ্যাকাউন্ট যাচাইয়ের অপেক্ষায়...";
    try{
      await signInWithPopup(auth,provider);
    }catch(error){
      if(error.code==="auth/popup-blocked"){
        status.textContent="পপ-আপ খোলা যায়নি; নিরাপদ রিডাইরেক্ট পদ্ধতি চেষ্টা করা হচ্ছে...";
        await signInWithRedirect(auth,provider);
        return;
      }
      throw error;
    }
  }catch(error){
    console.error("Google sign-in failed:",error);
    button.disabled=false;
    button.textContent="এক ট্যাপে Google লগইন";
    status.textContent="লগইন হয়নি: "+(error.code||error.message);
    alert("Google লগইন সম্পন্ন হয়নি। ত্রুটি: "+(error.code||error.message));
  }
};
$("logoutBtn").onclick=()=>signOut(auth);
const gateBtn=$("gateLoginBtn");
if(gateBtn)gateBtn.onclick=()=>{const s=$("gateStatus");if(s)s.textContent="Google খুলছে...";$("loginBtn").click();};
$("giftersButton").onclick=openGifters;
$("closePanel").onclick=()=>$("contentPanel").classList.add("hidden");
$("saveNotice").onclick=async()=>{if(!isSuper())return;await setDoc(doc(db,"settings","home"),{notice:$("noticeInput").value},{merge:true});await auditAction("নোটিশ পরিবর্তন","হোম নোটিশ","",{notice:$("noticeInput").value});alert("নোটিশ সংরক্ষণ হয়েছে।")};
$("addBanner").onclick=async()=>{if(!isSuper())return;const file=$("bannerFile").files?.[0],title=$("bannerTitle").value.trim(),btn=$("addBanner");if(!file)return alert("ফোনের গ্যালারি থেকে ব্যানার ছবি নির্বাচন করুন।");btn.disabled=true;btn.textContent="আপলোড হচ্ছে...";try{const imageUrl=await compressImageForFirestore(file);await addDoc(collection(db,"banners"),{imageUrl,title,createdAt:Date.now(),uid:currentUser.uid});await auditAction("ব্যানার আপলোড",title);$("bannerFile").value="";$("bannerTitle").value="";await renderBannerManagement();alert("ব্যানার আপলোড হয়েছে।");}catch(e){alert("ব্যানার আপলোড হয়নি: "+e.message);}finally{btn.disabled=false;btn.textContent="ব্যানার আপলোড করুন";}};
$("addGifter").onclick=async()=>{if(!isSuper())return;const btn=$("addGifter");btn.disabled=true;try{
  const list=await loadGiftersRanked();
  const rankText=$("gifterRank").value.trim();let target=list.length+1;
  if(rankText){target=parseInt(rankText,10);if(!Number.isFinite(target)||target<1)return alert("সঠিক র‍্যাংক নম্বর দিন (১ বা তার বেশি), অথবা ফাঁকা রাখুন।");target=Math.min(target,list.length+1);}
  const ref=await addDoc(collection(db,"gifters"),{name:$("gifterName").value,photoUrl:$("gifterPhoto").value,tiktokUrl:$("gifterTikTok").value,rank:target,createdAt:Date.now()});
  list.splice(target-1,0,{id:ref.id,name:$("gifterName").value,rank:target});
  await saveGifterRanks(list);
  await auditAction("গিফটার যোগ",$("gifterName").value,"",{rank:target});
  const addedName=$("gifterName").value;$("gifterName").value=$("gifterPhoto").value=$("gifterTikTok").value=$("gifterRank").value="";
  alert(`✅ গিফটার যোগ হয়েছে — ${addedName} এখন #${target} র‍্যাংকে। বাকিরা অটোমেটিক সরে গেছে।`);
}catch(e){alert("গিফটার যোগ হয়নি: "+e.message);}finally{btn.disabled=false;}};
$("addFolderBtn").onclick=async()=>{if(!isSuper())return;const name=$("newFolderName").value.trim(),btn=$("addFolderBtn");if(!name)return alert("ফোল্ডারের নাম লিখুন।");btn.disabled=true;try{const ref=await addDoc(collection(db,"folders"),{name,custom:true,deleted:false,hidden:false,createdAt:Date.now(),createdBy:currentUser.uid});await auditAction("নতুন সদস্য ফোল্ডার যোগ",name,ref.id);$("newFolderName").value="";await groupTiles();await renderFolderManagement();alert("নতুন সদস্য ফোল্ডার যোগ হয়েছে।");}catch(e){alert("ফোল্ডার যোগ করা যায়নি: "+e.message);}finally{btn.disabled=false;}};
$("assignFolderAdminBtn").onclick=assignFolderAdmin;
document.querySelectorAll(".bottom-nav button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".bottom-nav button").forEach(x=>x.classList.remove("active"));b.classList.add("active");const tab=b.dataset.tab;if(tab==="home"){ $("contentPanel").classList.add("hidden");window.scrollTo({top:0,behavior:"smooth"});}else if(tab==="members")openMembers();else if(tab==="gallery")openGallery();else if(tab==="posts")openPosts();else if(tab==="more")openMore();});
$("bellBtn").onclick=()=>showPanel("নোটিশ",clean($("noticeText").textContent));
groupTiles();subscribePublic();
onAuthStateChanged(auth,async user=>{
  const gate=$("loginGate");if(gate)gate.style.display=user?"none":"flex";
  stopListeners();subscribePublic();currentUser=user;currentRole="member";window.myFolderId=null;
  try{
    if(user){
      const ref=roleRef(user.uid),snap=await getDoc(ref),email=(user.email||"").toLowerCase();
      if(!snap.exists()){const role=SUPER_ADMIN_EMAILS.includes(email)?"superAdmin":"member";await setDoc(ref,{email:user.email,role,createdAt:Date.now()});}
      else if(SUPER_ADMIN_EMAILS.includes(email)&&snap.data().role!=="superAdmin"){await updateDoc(ref,{role:"superAdmin"});}
      const fresh=await getDoc(ref),data=fresh.data()||{};currentRole=data.role||"member";window.myFolderId=data.folderId||null;
    }
    adminVisibility();await groupTiles();if(isSuper())renderFolderAdmins();
  }catch(error){console.error("Account setup failed:",error);adminVisibility();$("authStatus").textContent="লগইন হয়েছে, কিন্তু সদস্যের তথ্য লোড হয়নি। Firebase Rules ও সংযোগ পরীক্ষা করুন।";}
});
