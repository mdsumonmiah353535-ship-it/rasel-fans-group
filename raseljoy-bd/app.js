import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithRedirect, getRedirectResult, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, collection, addDoc, deleteDoc, onSnapshot, query, orderBy, getDocs, where, updateDoc, deleteField } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";
import { raselFans } from "./member-data.js";

const $ = id => document.getElementById(id);
let deferredInstallPrompt = null;
const installButton = $("installAppBtn");
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault(); deferredInstallPrompt = event;
  if (installButton) installButton.hidden = false;
});
window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  if (installButton) { installButton.hidden = true; installButton.textContent = "ইনস্টল হয়েছে ✓"; }
});
if (installButton) installButton.addEventListener("click", async () => {
  if (!deferredInstallPrompt) { alert("Chrome-এর ⋮ মেনু খুলে ‘Add to Home screen’ অথবা ‘Install app’ নির্বাচন করুন।"); return; }
  deferredInstallPrompt.prompt(); await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null; installButton.hidden = true;
});

const app = initializeApp(firebaseConfig), auth = getAuth(app), db = getFirestore(app);
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });
getRedirectResult(auth).catch(error => { console.error("Google sign-in redirect error:", error); alert("Google লগইন সম্পন্ন হয়নি: " + (error.code || error.message)); });
const SUPER_ADMIN_EMAILS = ["abkrim343434@gmail.com","abkarim343434@gmail.com","mdsumonmiah353535@gmail.com"];
let currentUser=null, currentRole="member", unsubscribers=[];
const clean = s => String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const roleRef = uid => doc(db,"users",uid);
function stopListeners(){unsubscribers.forEach(fn=>fn());unsubscribers=[]}
function showPanel(title,html){$("panelTitle").textContent=title;$("panelBody").innerHTML=html;$("contentPanel").classList.remove("hidden");$("contentPanel").scrollIntoView({behavior:"smooth",block:"start"})}
function isSuper(){return currentRole==="superAdmin"}
function isFolderAdmin(id){return isSuper()||(currentRole==="folderAdmin" && window.myFolderId===id)}
function groupTiles(){
  const labels=["Rasel Fan's Group","গ্রুপ ফোল্ডার ২","গ্রুপ ফোল্ডার ৩","গ্রুপ ফোল্ডার ৪","গ্রুপ ফোল্ডার ৫","গ্রুপ ফোল্ডার ৬","গ্রুপ ফোল্ডার ৭","গ্রুপ ফোল্ডার ৮"];
  $("groupsGrid").innerHTML=labels.map((label,i)=>`<button class="group-card ${i===0?"featured-group":""}" data-group="${i+1}">${i===0?'<img class="group-logo" src="group-logo.jpg" alt="Rasel Fan’s Group logo">':'<span class="folder">📁</span>'}<small>${clean(label)}</small></button>`).join("");
  document.querySelectorAll("[data-group]").forEach(b=>b.onclick=()=>openGroup(b.dataset.group));
}
async function openGroup(id){
  if(String(id)==="1"){
    const cards=raselFans.map(m=>`<article class="fan-member"><img class="fan-photo" src="${clean(m.photo)}" alt="${clean(m.name)}" loading="lazy" onerror="this.src='logo.jpg'"><div class="fan-info"><b>${clean(m.name)}</b><span>${clean(m.role)}</span><small>📍 ${clean(m.place)}</small><a class="tiktok-btn" href="${clean(m.tiktok)}" target="_blank" rel="noopener noreferrer"><span>♪</span> TikTok প্রোফাইল</a></div></article>`).join("");
    showPanel("Rasel Fan's Group",`<div class="fan-group-head"><img src="group-logo.jpg" alt="Rasel Fan's Group"><div><h3>Rasel Fan's Group</h3><p>আমাদের পরিবারের সদস্যবৃন্দ</p><small>মোট সদস্য: ${raselFans.length} জন</small></div></div><div class="fan-members-grid">${cards}</div>`);
    return;
  }
  const rows=[]; const s=await getDocs(collection(db,"members"));
  s.forEach(d=>{const x=d.data();if(String(x.folderId)===String(id))rows.push({id:d.id,...x})});
  showPanel(`গ্রুপ ফোল্ডার ${id}`,rows.length?rows.map(m=>`<div class="member-card"><img src="${clean(m.photoUrl||"")}" onerror="this.style.display='none'"><div><b>${clean(m.name||"সদস্য")}</b><br><small>${clean(m.email||"")}</small></div>${isFolderAdmin(id)?`<button class="small-btn" data-del-member="${m.id}">মুছুন</button>`:""}</div>`).join(""):"এখনো কোনো সদস্য যোগ করা হয়নি।");
  if(isFolderAdmin(id)) $("panelBody").insertAdjacentHTML("beforeend",`<hr><h3>সদস্য যোগ করুন</h3><input id="mName" placeholder="নাম"><input id="mPhoto" placeholder="ছবির HTTPS URL"><input id="mEmail" placeholder="ইমেইল (ঐচ্ছিক)"><button id="saveMember" class="gold-btn">সদস্য যোগ</button>`);
  $("saveMember")?.addEventListener("click",async()=>{await addDoc(collection(db,"members"),{folderId:String(id),name:$("mName").value,photoUrl:$("mPhoto").value,email:$("mEmail").value,createdAt:Date.now()});openGroup(id)});
  document.querySelectorAll("[data-del-member]").forEach(b=>b.onclick=async()=>{await deleteDoc(doc(db,"members",b.dataset.delMember));openGroup(id)});
}
async function openGifters(){
  const s=await getDocs(collection(db,"gifters"));let html="";
  s.forEach(d=>{const g=d.data();html+=`<div class="member-card"><img src="${clean(g.photoUrl||"")}" onerror="this.style.display='none'"><div><b>${clean(g.name)}</b><br>${g.tiktokUrl?`<a target="_blank" rel="noopener" href="${clean(g.tiktokUrl)}">TikTok প্রোফাইল</a>`:""}</div>${isSuper()?`<button class="small-btn" data-del-gifter="${d.id}">মুছুন</button>`:""}</div>`});
  showPanel("Raseljoy all Gifters",html||"এখনো কোনো গিফটার যোগ করা হয়নি।");
  document.querySelectorAll("[data-del-gifter]").forEach(b=>b.onclick=async()=>{await deleteDoc(doc(db,"gifters",b.dataset.delGifter));openGifters()});
}
function subscribePublic(){
  unsubscribers.push(onSnapshot(doc(db,"settings","home"),snap=>{
    const d=snap.data()||{};
    $("noticeText").textContent=d.notice||"Raseljoy BD কমিউনিটিতে স্বাগতম। সবাইকে আন্তরিক শুভেচ্ছা...";
  },error=>console.error("Notice load failed:",error)));
  unsubscribers.push(onSnapshot(query(collection(db,"banners"),orderBy("createdAt","desc")),snap=>{
    const items=[];snap.forEach(d=>items.push({id:d.id,...d.data()}));
    const target=$("bannerSlides"),dots=$("bannerDots");
    if(!items.length){
      target.innerHTML=`<article class="banner-slide fallback-banner"><div><small>WELCOME TO</small><h1>Raseljoy BD</h1><p>Dream Big • Support Each Other • Grow Together</p></div><div class="banner-mark">♛<br><b>Raseljoy<br>BD</b></div></article>`;
      dots.innerHTML="";return;
    }
    target.innerHTML=items.map(b=>`<article class="banner-slide ${b.imageUrl?"has-banner":""}">${b.imageUrl?`<img src="${clean(b.imageUrl)}" alt="" onerror="this.remove();this.parentElement.classList.remove('has-banner')">`:""}<div class="banner-copy"><small>WELCOME TO</small><h1>${clean(b.title||"Raseljoy BD")}</h1><p>Dream Big • Support Each Other • Grow Together</p></div></article>`).join("");
    dots.innerHTML=items.map((_,i)=>`<i class="${i===0?"on":""}"></i>`).join("");
    let idx=0;if(window.bannerTimer)clearInterval(window.bannerTimer);
    window.bannerTimer=setInterval(()=>{
      const slides=target.children;if(slides.length<2)return;
      idx=(idx+1)%slides.length;target.scrollTo({left:slides[idx].offsetLeft,behavior:"smooth"});
      dots.querySelectorAll("i").forEach((x,i)=>x.classList.toggle("on",i===idx));
    },4500);
  },error=>{
    console.error("Banner load failed:",error);
    $("bannerSlides").innerHTML='<article class="banner-slide fallback-banner"><div><small>WELCOME TO</small><h1>Raseljoy BD</h1><p>ব্যানার লোড করা যায়নি। Firestore Rules পরীক্ষা করুন।</p></div></article>';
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
      btn.onclick=async()=>{if(!confirm(`${u.email||"এই সদস্য"}-এর ফোল্ডার অ্যাডমিন ক্ষমতা বাতিল করবেন?`))return;try{await updateDoc(doc(db,"users",userSnap.id),{role:"member",folderId:deleteField()});await renderFolderAdmins();alert("ফোল্ডার অ্যাডমিন ক্ষমতা বাতিল হয়েছে।");}catch(e){alert("পরিবর্তন করা যায়নি: "+e.message);}};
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
    await updateDoc(doc(db,"users",target.id),{role:"folderAdmin",folderId:String(folderId)});
    $("folderAdminEmail").value="";await renderFolderAdmins();alert(`গ্রুপ ফোল্ডার ${folderId}-এর অ্যাডমিন নিয়োগ সম্পন্ন হয়েছে।`);
  }catch(e){alert("অ্যাডমিন নিয়োগ করা যায়নি: "+e.message);}
}
function adminVisibility(){$("adminPanel").classList.toggle("hidden",!isSuper());$("authStatus").textContent=currentUser?`লগইন: ${currentUser.email} | ভূমিকা: ${currentRole}`:"সদস্য হিসেবে প্রবেশ করতে Google দিয়ে লগইন করুন।";$("loginBtn").classList.toggle("hidden",!!currentUser);$("logoutBtn").classList.toggle("hidden",!currentUser);}
$("loginBtn").dataset.authBound="yes";$("loginBtn").onclick=async()=>{try{$("loginBtn").disabled=true;$("loginBtn").textContent="Google খুলছে...";await signInWithRedirect(auth,provider)}catch(e){$("loginBtn").disabled=false;$("loginBtn").textContent="Google দিয়ে লগইন";alert("লগইন শুরু হয়নি: "+(e.code||e.message));}};
$("logoutBtn").onclick=()=>signOut(auth);
$("giftersButton").onclick=openGifters;
$("closePanel").onclick=()=>$("contentPanel").classList.add("hidden");
$("saveNotice").onclick=async()=>{if(!isSuper())return;await setDoc(doc(db,"settings","home"),{notice:$("noticeInput").value},{merge:true});alert("নোটিশ সংরক্ষণ হয়েছে।")};
$("addBanner").onclick=async()=>{if(!isSuper())return;const imageUrl=$("bannerUrl").value.trim(),title=$("bannerTitle").value.trim();if(!/^https:\\/\\//i.test(imageUrl)){alert("ব্যানারের সরাসরি HTTPS ছবির লিংক দিন।");return;}try{await addDoc(collection(db,"banners"),{imageUrl,title,createdAt:Date.now()});$("bannerUrl").value="";$("bannerTitle").value="";alert("ব্যানার যোগ হয়েছে। হোমপেজে দেখানোর কথা; না এলে ছবির লিংকটি সরাসরি খোলে কি না পরীক্ষা করুন।");}catch(e){alert("ব্যানার যোগ করা যায়নি: "+e.message);}};
$("addGifter").onclick=async()=>{if(!isSuper())return;await addDoc(collection(db,"gifters"),{name:$("gifterName").value,photoUrl:$("gifterPhoto").value,tiktokUrl:$("gifterTikTok").value,createdAt:Date.now()});$("gifterName").value=$("gifterPhoto").value=$("gifterTikTok").value="";alert("গিফটার যোগ হয়েছে।")};
$("assignFolderAdminBtn").onclick=assignFolderAdmin;
document.querySelectorAll(".bottom-nav button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".bottom-nav button").forEach(x=>x.classList.remove("active"));b.classList.add("active");if(b.dataset.tab==="home")window.scrollTo({top:0,behavior:"smooth"});else showPanel(b.textContent.trim(),"এই অংশটি পরবর্তী ধাপে যুক্ত করা যাবে।")});
groupTiles();subscribePublic();
onAuthStateChanged(auth,async user=>{
  stopListeners();currentUser=user;currentRole="member";window.myFolderId=null;
  if(user){
    const ref=roleRef(user.uid),snap=await getDoc(ref),email=(user.email||"").toLowerCase();
    if(!snap.exists()){const role=SUPER_ADMIN_EMAILS.includes(email)?"superAdmin":"member";await setDoc(ref,{email:user.email,role,createdAt:Date.now()});}
    else if(SUPER_ADMIN_EMAILS.includes(email)&&snap.data().role!=="superAdmin"){await updateDoc(ref,{role:"superAdmin"});}
    const fresh=await getDoc(ref),data=fresh.data()||{};currentRole=data.role||"member";window.myFolderId=data.folderId||null;
  }
  adminVisibility();if(isSuper())renderFolderAdmins();
});
