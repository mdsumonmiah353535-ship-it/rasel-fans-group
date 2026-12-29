import { getApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, doc, getDoc, getDocs, setDoc, onSnapshot, addDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app=getApp(),auth=getAuth(app),db=getFirestore(app);
const $=id=>document.getElementById(id);
let user=null,role="member",folderId=null,folderMeta={},folderListener=null,brandingListener=null;
const safe=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const superEmails=["abkrim343434@gmail.com","abkarim343434@gmail.com","mdsumonmiah353535@gmail.com"];
function panel(title,html){$("panelTitle").textContent=title;$("panelBody").innerHTML=html;$("contentPanel").classList.remove("hidden");$("contentPanel").scrollIntoView({behavior:"smooth",block:"start"});}
function roleLabel(){return role==="superAdmin"?"Super Admin":role==="folderAdmin"?"Folder Admin":"Member";}
async function uploadAsset(file,kind){
 if(!file)return "";
 if(!file.type.startsWith("image/")||file.size>10*1024*1024)throw new Error("১০ MB-এর কম ছবির ফাইল নির্বাচন করুন।");
 const bitmap=await createImageBitmap(file);
 let width=bitmap.width,height=bitmap.height;
 const maxSide=1600;
 if(Math.max(width,height)>maxSide){const scale=maxSide/Math.max(width,height);width=Math.round(width*scale);height=Math.round(height*scale);}
 const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
 for(let attempt=0;attempt<7;attempt++){
   canvas.width=width;canvas.height=height;ctx.clearRect(0,0,width,height);ctx.drawImage(bitmap,0,0,width,height);
   for(let quality=0.82;quality>=0.48;quality-=0.08){
     const dataUrl=canvas.toDataURL("image/webp",quality);
     if(dataUrl.length<=700000){bitmap.close();return dataUrl;}
   }
   width=Math.max(320,Math.round(width*0.82));height=Math.max(320,Math.round(height*0.82));
 }
 bitmap.close();
 throw new Error("ছবিটি Firestore-এর বিনামূল্যের সীমার মধ্যে ছোট করা যায়নি। আরও ছোট ছবি নির্বাচন করুন।");
}
async function audit(action,target="",folder=""){if(!user||!["superAdmin","folderAdmin"].includes(role))return;await addDoc(collection(db,"adminAudit"),{actorUid:user.uid,actorEmail:user.email||"",actorName:user.displayName||"",actorRole:role,action,target:String(target),folderId:String(folder||""),details:{source:"settings"},createdAt:Date.now()});}
function applyFolderMeta(){
  document.querySelectorAll("[data-group]").forEach(btn=>{
    const id=btn.dataset.group,m=folderMeta[id];if(!m)return;
    const small=btn.querySelector("small");if(small&&m.name)small.textContent=m.name;
    let img=btn.querySelector("img.group-logo");
    if(m.logoUrl){
      if(!img){img=document.createElement("img");img.className="group-logo";btn.prepend(img);}
      img.src=m.logoUrl;img.alt=(m.name||"Group")+" logo";
      btn.querySelector(".folder")?.remove();
      btn.classList.add("featured-group","branded-folder");
    }else if(img&&id!=="1"){img.remove();}
  });
}
function loadFolders(){
  if(folderListener)folderListener();
  folderListener=onSnapshot(collection(db,"folders"),snap=>{folderMeta={};snap.forEach(d=>folderMeta[d.id]=d.data());applyFolderMeta();},e=>console.warn("Folder settings unavailable",e));
}
function loadBranding(){
 if(brandingListener)brandingListener();
 brandingListener=onSnapshot(doc(db,"settings","branding"),snap=>{const d=snap.data()||{};const title=document.querySelector(".brand-title");if(title&&d.appName)title.textContent="♛ "+d.appName;if(d.appName)document.title=d.appName;const logo=$("appLogo");if(logo&&d.logoUrl)logo.src=d.logoUrl;},e=>console.warn("Branding unavailable",e));
}
function addFolderEditor(){
 const rows=Array.from({length:8},(_,i)=>{const id=String(i+1),m=folderMeta[id]||{};return '<div class="folder-setting"><label>ফোল্ডার '+id+' নাম<input id="folderName'+id+'" value="'+safe(m.name|| (id==="1"?"Rasel Fan’s Group":"গ্রুপ ফোল্ডার "+id))+'"></label><label>লোগোর HTTPS URL<input id="folderLogo'+id+'" value="'+safe(m.logoUrl||"")+'" placeholder="https://..."></label><label>অথবা গ্যালারি থেকে লোগো<input id="folderLogoFile'+id+'" type="file" accept="image/*"></label><button class="small-btn" data-save-folder="'+id+'">ফোল্ডার সংরক্ষণ</button></div>';}).join("");
 return '<h3>ফোল্ডারের নাম ও লোগো</h3><p class="hint">এখানে পরিবর্তন করলে ফোল্ডারের কার্ডে দেখাবে।</p>'+rows;
}
function openSettings(){
 let html='<div class="settings-grid">';
 if(role==="superAdmin")html+='<h3>অ্যাপের পরিচিতি</h3><label>অ্যাপের নাম<input id="brandAppName" placeholder="Raseljoy BD"></label><label>অ্যাপের লোগোর HTTPS URL<input id="brandAppLogo" placeholder="https://..."></label><label>অথবা ফোনের গ্যালারি থেকে লোগো<input id="brandAppLogoFile" type="file" accept="image/*"></label><button id="saveBranding" class="gold-btn">অ্যাপের নাম ও লোগো সংরক্ষণ</button>';
 html+='<h3>অ্যাপের রঙ</h3><label>থিম নির্বাচন<select id="appTheme"><option value="gold">Gold (বর্তমান)</option><option value="blue">Blue</option><option value="green">Green</option><option value="purple">Purple</option></select></label><button id="saveTheme" class="gold-btn">রঙ সংরক্ষণ</button>';
 if(role==="superAdmin")html+=addFolderEditor();
 html+='<p class="hint">নিয়মাবলি: অন্যের অ্যাকাউন্ট ব্যবহার করবেন না, সম্মতি ছাড়া কারও ছবি/তথ্য প্রকাশ করবেন না, এবং ভুয়া তথ্য বা হয়রানিমূলক পোস্ট করবেন না।</p></div>';
 panel("অ্যাপ সেটিংস",html);
 $("appTheme").value=localStorage.getItem("raseljoy-theme")||"gold";
 if(role==="superAdmin"){
  $("brandAppName").value=document.querySelector(".brand-title")?.textContent?.replace(/^♛\s*/,"")||"Raseljoy BD";
  $("brandAppLogo").value=$("appLogo")?.src?.startsWith("http")?$("appLogo").src:"";
  $("saveBranding").onclick=async()=>{if(role!=="superAdmin")return;const name=$("brandAppName").value.trim();let logoUrl=$("brandAppLogo").value.trim();if(!name)return alert("অ্যাপের নাম লিখুন।");if(logoUrl&&!/^https:\/\//i.test(logoUrl))return alert("লোগোর HTTPS লিংক দিন।");try{const file=$("brandAppLogoFile").files[0];if(file)logoUrl=await uploadAsset(file,"app-logo");await setDoc(doc(db,"settings","branding"),{appName:name,logoUrl,updatedAt:Date.now()},{merge:true});await audit("অ্যাপের নাম/লোগো পরিবর্তন",name);alert("অ্যাপের পরিচিতি সংরক্ষণ হয়েছে।");}catch(e){alert("সংরক্ষণ করা যায়নি: "+e.message);}};
 }
 $("saveTheme").onclick=()=>{const t=$("appTheme").value;document.documentElement.dataset.theme=t;localStorage.setItem("raseljoy-theme",t);alert("রঙ সংরক্ষণ হয়েছে।");};
 document.querySelectorAll("[data-save-folder]").forEach(b=>b.onclick=async()=>{if(role!=="superAdmin")return alert("এই কাজ শুধু Super Admin করতে পারবেন।");const id=b.dataset.saveFolder;try{let logoUrl=$("folderLogo"+id).value.trim();const file=$("folderLogoFile"+id).files[0];if(file)logoUrl=await uploadAsset(file,"folder-"+id);if(logoUrl&&!/^https:\/\//i.test(logoUrl))throw new Error("লোগোর HTTPS লিংক দিন।");await setDoc(doc(db,"folders",id),{name:$("folderName"+id).value.trim(),logoUrl,updatedAt:Date.now()},{merge:true});folderMeta[id]={...(folderMeta[id]||{}),name:$("folderName"+id).value.trim(),logoUrl};await audit("ফোল্ডারের নাম/লোগো পরিবর্তন",folderMeta[id].name,id);await loadFolders();
alert("ফোল্ডার সংরক্ষণ হয়েছে।");}catch(e){alert("সংরক্ষণ করা যায়নি: "+e.message);}});
}
async function openEmergency(){
 panel("সব দেশের জরুরি সেবা",'<p>দেশ নির্বাচন করলে জরুরি নম্বর দেখানোর চেষ্টা করা হবে। জরুরি পরিস্থিতিতে নম্বরটি স্থানীয় সরকারি উৎস থেকে যাচাই করুন।</p><label>দেশ খুঁজুন <input id="emCountrySearch" placeholder="দেশের নাম লিখুন"></label><select id="emCountry" style="width:100%;padding:10px;margin-top:8px"><option>দেশের তালিকা লোড হচ্ছে…</option></select><div id="emResult" class="emergency-result">দেশ নির্বাচন করুন।</div><p class="hint">এই তালিকা ইন্টারনেট-ভিত্তিক তৃতীয় পক্ষের ডেটা ব্যবহার করে; সব দেশে একই ধরনের নম্বর বা সেবা নাও থাকতে পারে।</p>');
 const select=$("emCountry"),result=$("emResult");
 try{
  const resp=await fetch("https://restcountries.com/v3.1/all?fields=name,cca2");
  if(!resp.ok)throw new Error("দেশের তালিকা পাওয়া যায়নি");
  const countries=(await resp.json()).sort((a,b)=>(a.name?.common||"").localeCompare(b.name?.common||""));
  select.innerHTML='<option value="">দেশ নির্বাচন করুন</option>'+countries.map(c=>'<option value="'+safe(c.cca2)+'">'+safe(c.name?.common||c.cca2)+'</option>').join("");
  $("emCountrySearch").oninput=()=>{const q=$("emCountrySearch").value.toLowerCase();Array.from(select.options).forEach(o=>{if(o.value)o.hidden=!o.text.toLowerCase().includes(q);});};
  select.onchange=async()=>{if(!select.value)return;result.textContent="জরুরি নম্বর খোঁজা হচ্ছে…";try{const r=await fetch("https://emergencynumberapi.com/api/country/"+encodeURIComponent(select.value));if(!r.ok)throw new Error("নম্বরের ডেটা পাওয়া যায়নি");const j=await r.json();const d=j.data||j;const nums=d||{};const entries=Object.entries(nums).filter(([k,v])=>/police|fire|ambulance|dispatch|general/i.test(k)&&v&&typeof v==="object");result.innerHTML=entries.map(([k,v])=>'<p><b>'+safe(k)+':</b> '+safe([v.all,v.specific].filter(Boolean).join(" / ")||JSON.stringify(v))+'</p>').join("")||"এই দেশের জন্য নির্ভরযোগ্য নম্বর পাওয়া যায়নি। স্থানীয় সরকারি জরুরি সেবা ওয়েবসাইট দেখুন।";}catch(e){result.textContent="এই মুহূর্তে নম্বর পাওয়া যায়নি। স্থানীয় সরকারি জরুরি সেবা বা দূতাবাসের তথ্য যাচাই করুন।";}};
 }catch(e){select.innerHTML='<option value="">দেশের তালিকা পাওয়া যায়নি</option>';result.textContent="ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।";}
}
onAuthStateChanged(auth,async u=>{
 user=u;role="member";folderId=null;
 if(u){try{const snap=await getDoc(doc(db,"users",u.uid));const data=snap.data()||{};role=data.role||"member";folderId=data.folderId||null;if(superEmails.includes((u.email||"").toLowerCase()))role="superAdmin";}catch(e){console.warn(e);}}
 const strip=$("roleStrip");if(strip)strip.textContent=u?"লগইন: "+(u.displayName||u.email||"সদস্য")+"  •  পরিচয়: "+roleLabel():"আপনি লগইন করেননি • পরিচয়: Guest";
 if(role==="superAdmin"&&$("adminPanel")){$("adminPanel").insertAdjacentHTML("beforeend",'<hr><h3>ব্যানার ছবি সরাসরি আপলোড</h3><input id="bannerFileUpload" type="file" accept="image/*"><button id="uploadBannerFile" class="gold-btn">গ্যালারি থেকে ব্যানার আপলোড</button><p class="hint">ছবি ছোট করে Firestore-এ রাখা হবে; Firebase Storage বা পেইড Upgrade লাগবে না। ১০ MB-এর কম মূল ছবি দিন।</p>');$("uploadBannerFile").onclick=async()=>{if(role!=="superAdmin")return alert("এই কাজ শুধু Super Admin করতে পারবেন।");const f=$("bannerFileUpload").files[0];if(!f)return alert("আগে একটি ছবি নির্বাচন করুন।");const button=$("uploadBannerFile");button.disabled=true;button.textContent="ছবি প্রস্তুত হচ্ছে...";try{const imageUrl=await uploadAsset(f,"banner");await addDoc(collection(db,"banners"),{imageUrl,title:"Raseljoy BD",createdAt:Date.now()});await audit("ব্যানার গ্যালারি থেকে আপলোড","Raseljoy BD");$("bannerFileUpload").value="";alert("ব্যানার যোগ হয়েছে। সব সদস্যের হোমপেজে দেখা যাবে।");}catch(e){alert("আপলোড হয়নি: "+e.message);}finally{button.disabled=false;button.textContent="গ্যালারি থেকে ব্যানার আপলোড";}};}
});
$("openAppSettings")?.addEventListener("click",openSettings);
$("openEmergency")?.addEventListener("click",openEmergency);

/* AI helper: API URL is added after the owner's free Cloudflare Worker is deployed. */
const AI_API_URL = "";
let aiConversation = [];
function openAiAssistant(){
 panel("🤖 Raseljoy AI সহকারী",'<p class="ai-intro">আপনার প্রশ্ন বাংলায় লিখুন। আমি সহজ ভাষায় ধাপে ধাপে সাহায্য করার চেষ্টা করব।</p><div id="aiSetupNotice" class="ai-setup-notice">AI সার্ভার এখনো সংযুক্ত করা হয়নি। নিরাপদ সার্ভার ঠিকানা যুক্ত হলে এখানেই প্রশ্নের উত্তর পাওয়া যাবে।</div><div id="aiChatMessages" class="ai-chat-messages" aria-live="polite"></div><form id="aiChatForm" class="ai-chat-form"><textarea id="aiChatInput" rows="2" maxlength="2000" placeholder="আপনার প্রশ্ন লিখুন..." aria-label="আপনার প্রশ্ন"></textarea><button id="aiSendButton" class="gold-btn" type="submit">পাঠান ➤</button></form><p class="hint">ব্যক্তিগত তথ্য, পাসওয়ার্ড, OTP বা ব্যাংকের গোপন তথ্য লিখবেন না। AI ভুলও করতে পারে—গুরুত্বপূর্ণ বিষয়ে যাচাই করুন।</p>');
 const messages=$("aiChatMessages"),form=$("aiChatForm"),input=$("aiChatInput"),send=$("aiSendButton"),notice=$("aiSetupNotice");
 if(AI_API_URL)notice.classList.add("hidden");
 const render=()=>{
   messages.innerHTML="";
   aiConversation.forEach(m=>{
     const bubble=document.createElement("div");bubble.className="ai-message "+(m.role==="user"?"ai-user":"ai-bot");bubble.textContent=m.content;messages.appendChild(bubble);
   });
   messages.scrollTop=messages.scrollHeight;
 };
 render();
 form.onsubmit=async event=>{
   event.preventDefault();
   const question=input.value.trim();if(!question||send.disabled)return;
   if(!AI_API_URL){notice.textContent="AI সার্ভার যুক্ত করার কাজ বাকি আছে। Cloudflare Worker চালু করে তার ঠিকানা অ্যাপে বসাতে হবে।";return;}
   aiConversation.push({role:"user",content:question});render();input.value="";send.disabled=true;send.textContent="উত্তর আসছে…";
   const pending=document.createElement("div");pending.className="ai-message ai-bot";pending.textContent="উত্তর তৈরি হচ্ছে…";messages.appendChild(pending);messages.scrollTop=messages.scrollHeight;
   try{
     const response=await fetch(AI_API_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:aiConversation.slice(-10)})});
     const data=await response.json().catch(()=>({}));
     if(!response.ok)throw new Error(data.error||"এই মুহূর্তে উত্তর পাওয়া যায়নি।");
     const answer=String(data.answer||"").trim();if(!answer)throw new Error("AI থেকে খালি উত্তর এসেছে।");
     aiConversation.push({role:"assistant",content:answer});aiConversation=aiConversation.slice(-10);render();
   }catch(error){
     pending.textContent="দুঃখিত, উত্তর পাওয়া যায়নি: "+error.message;
   }finally{send.disabled=false;send.textContent="পাঠান ➤";input.focus();}
 };
}
$("openAiAssistant")?.addEventListener("click",openAiAssistant);

document.documentElement.dataset.theme=localStorage.getItem("raseljoy-theme")||"gold";
loadFolders();
loadBranding();
