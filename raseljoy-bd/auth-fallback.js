import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithRedirect, getRedirectResult, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { firebaseConfig } from "./firebase-config.js";
const app=getApps().length?getApp():initializeApp(firebaseConfig);
const auth=getAuth(app), provider=new GoogleAuthProvider();
provider.setCustomParameters({prompt:"select_account"});
const btn=document.getElementById("loginBtn"), out=document.getElementById("logoutBtn"), status=document.getElementById("authStatus");
getRedirectResult(auth).catch(e=>{console.error(e);if(status)status.textContent="Google লগইন সমস্যা: "+(e.code||e.message);});
if(btn&&!btn.dataset.authBound){btn.dataset.authBound="fallback";btn.addEventListener("click",async()=>{try{btn.disabled=true;btn.textContent="Google খুলছে...";await signInWithRedirect(auth,provider);}catch(e){btn.disabled=false;btn.textContent="Google দিয়ে লগইন";alert("লগইন শুরু হয়নি: "+(e.code||e.message));}});}
if(out&&!out.dataset.authBound){out.dataset.authBound="fallback";out.addEventListener("click",()=>signOut(auth));}
onAuthStateChanged(auth,user=>{if(status)status.textContent=user?"আপনি সফলভাবে লগইন করেছেন।":"সদস্য হিসেবে প্রবেশ করতে Google দিয়ে লগইন করুন।";if(btn&&btn.dataset.authBound==="fallback")btn.hidden=!!user;if(out&&out.dataset.authBound==="fallback")out.hidden=!user;});
