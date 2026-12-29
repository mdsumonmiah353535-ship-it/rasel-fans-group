// Raseljoy BD notifications (free): Firestore realtime listener + Service Worker notification.
// Honest limit: delivers while app is open/background; if app is fully closed the browser
// may not deliver until reopened (then missed items are shown). True closed-app push needs
// FCM server setup (VAPID key in Firebase Console) — no paid service required for that either.
import { getApp, getApps, initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore, collection, onSnapshot } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);
const $ = s => document.querySelector(s);
const KEY = "rbd-notify-enabled", SEEN = "rbd-notify-seen";
const TYPES = {
  members: { label: "নতুন সদস্য", body: d => `Raseljoy BD তে নতুন সদস্য যোগ হয়েছে${d.name ? ": " + d.name : ""} ❤️` },
  gifters: { label: "নতুন গিফটার", body: d => `Raseljoy BD তে নতুন গিফটার যোগ হয়েছে${d.name ? ": " + d.name : ""} 🎁` },
  posts:   { label: "নতুন পোস্ট", body: d => `Raseljoy BD তে নতুন পোস্ট যোগ হয়েছে${d.text ? ": " + String(d.text).slice(0, 80) : ""} 📢` }
};
let seen = {}; try { seen = JSON.parse(localStorage.getItem(SEEN) || "{}"); } catch (e) {}
const saveSeen = () => { try { localStorage.setItem(SEEN, JSON.stringify(seen)); } catch (e) {} };
const enabled = () => localStorage.getItem(KEY) === "1" && "Notification" in window && Notification.permission === "granted";

async function show(body, tag) {
  if (!enabled()) return;
  const opts = { body, icon: "./logo.jpg", badge: "./logo.jpg", tag, renotify: true, data: { url: "./" } };
  try {
    const reg = await navigator.serviceWorker?.ready;
    if (reg?.showNotification) { await reg.showNotification("Raseljoy BD 👑", opts); return; }
    throw new Error("no sw");
  } catch (e) { try { new Notification("Raseljoy BD 👑", opts); } catch (_) {} }
}

function status() {
  const el = $("#notifyStatus"), btn = $("#notifyBtn"); if (!el || !btn) return;
  if (!("Notification" in window)) { el.textContent = "এই ব্রাউজারে নোটিফিকেশন সাপোর্ট নেই। অ্যাপটা ইনস্টল করে খুলুন।"; btn.disabled = true; return; }
  if (Notification.permission === "denied") { el.textContent = "নোটিফিকেশন বন্ধ করা আছে — ফোনের সেটিংস থেকে Raseljoy BD-এর নোটিফিকেশন Allow করুন।"; btn.textContent = "🔔 নোটিফিকেশন বন্ধ আছে"; return; }
  if (enabled()) { el.textContent = "✅ নোটিফিকেশন চালু — নতুন সদস্য, গিফটার বা পোস্ট যোগ হলে ফোনে জানানো হবে।"; btn.textContent = "🔕 নোটিফিকেশন বন্ধ করুন"; }
  else { el.textContent = "নতুন সদস্য, গিফটার বা পোস্ট যোগ হলে ফোনের স্ক্রিনে নোটিফিকেশন পেতে চালু করুন।"; btn.textContent = "🔔 নোটিফিকেশন চালু করুন"; }
}

function build() {
  if ($("#notifyCard")) return;
  const sec = document.createElement("section");
  sec.id = "notifyCard"; sec.className = "notify-card"; sec.setAttribute("aria-label", "Notifications");
  sec.innerHTML = `<h2>🔔 নোটিফিকেশন</h2><p id="notifyStatus"></p>
    <button id="notifyBtn" type="button">🔔 নোটিফিকেশন চালু করুন</button>
    <small>অ্যাপ খোলা বা ব্যাকগ্রাউন্ডে থাকলে সাথে সাথে নোটিফিকেশন যাবে। অ্যাপ পুরোপুরি বন্ধ থাকলে পরেরবার খুললেই বাকি নোটিফিকেশন দেখানো হবে।</small>`;
  const anchor = $("#liveBanner") || $(".notice");
  if (anchor) anchor.after(sec); else document.querySelector("main")?.prepend(sec);
  $("#notifyBtn").addEventListener("click", async () => {
    if (enabled()) { localStorage.setItem(KEY, "0"); status(); return; }
    if (!("Notification" in window)) { status(); return; }
    const p = await Notification.requestPermission();
    if (p === "granted") {
      localStorage.setItem(KEY, "1");
      // baseline = now, so old items don't flood
      for (const c of Object.keys(TYPES)) seen[c] = Math.max(seen[c] || 0, Date.now());
      saveSeen(); status();
      show("নোটিফিকেশন চালু হয়েছে! নতুন সদস্য, গিফটার বা পোস্ট যোগ হলে জানানো হবে ❤️", "rbd-on");
    } else status();
  });
  status();
}

function watch(name) {
  let first = true;
  onSnapshot(collection(db, name), snap => {
    const fresh = [];
    snap.docChanges().forEach(ch => {
      if (ch.type !== "added") return;
      const d = ch.doc.data(), t = Number(d.createdAt) || 0;
      if (t > (seen[name] || 0)) fresh.push({ d, t, id: ch.doc.id });
    });
    const maxT = Math.max(seen[name] || 0, ...snap.docs.map(d => Number(d.data().createdAt) || 0), 0);
    if (first) {
      first = false;
      // missed while closed: only if user had enabled before (seen baseline exists)
      if (seen[name] && fresh.length && enabled()) {
        fresh.sort((a, b) => a.t - b.t).slice(-3).forEach(f => show(TYPES[name].body(f.d), "rbd-" + name + "-" + f.id));
      }
    } else if (fresh.length) {
      fresh.sort((a, b) => a.t - b.t).forEach(f => show(TYPES[name].body(f.d), "rbd-" + name + "-" + f.id));
    }
    if (maxT > (seen[name] || 0)) { seen[name] = maxT; saveSeen(); }
  }, err => console.warn("notify watch", name, err));
}

// First-entry gate: ask once; browser permission + localStorage flag persist
// until app/browser data is deleted. Native prompt needs a user tap, so the
// gate's Allow button is that tap (auto-prompt on load is blocked by browsers).
const ASKED="rbd-notify-asked";
function firstEntryGate(){
  if(!("Notification" in window)) return;
  if(Notification.permission==="granted"){
    if(localStorage.getItem(KEY)!=="1"){localStorage.setItem(KEY,"1");}
    localStorage.setItem(ASKED,"1"); status(); return;
  }
  if(localStorage.getItem(ASKED)==="1" && Notification.permission==="denied") return;
  if(document.querySelector("#notifyGate")) return;
  const g=document.createElement("div"); g.id="notifyGate"; g.setAttribute("role","dialog"); g.setAttribute("aria-modal","true");
  g.innerHTML=`<div class="notify-gate-box"><div class="notify-gate-bell">🔔</div>
    <h2>Raseljoy BD 👑</h2>
    <p>নতুন সদস্য, গিফটার বা পোস্ট যোগ হলে ফোনের স্ক্রিনে নোটিফিকেশন পেতে <b>Allow</b> করুন। একবার Allow করলেই থাকবে — অ্যাপ ডিলিট না করা পর্যন্ত আর চাইবে না।</p>
    <button id="notifyGateAllow" type="button">🔔 Allow করুন</button>
    <p id="notifyGateMsg"></p>
    <button id="notifyGateSkip" type="button" hidden>অ্যাপে ঢুকুন</button></div>`;
  document.body.appendChild(g); document.body.style.overflow="hidden";
  const close=()=>{g.remove();document.body.style.overflow="";};
  g.querySelector("#notifyGateAllow").addEventListener("click",async()=>{
    let p="denied"; try{p=await Notification.requestPermission();}catch(e){}
    localStorage.setItem(ASKED,"1");
    if(p==="granted"){
      localStorage.setItem(KEY,"1");
      for(const c of Object.keys(TYPES)) seen[c]=Math.max(seen[c]||0,Date.now());
      saveSeen(); status(); close();
      show("নোটিফিকেশন চালু হয়েছে! নতুন সদস্য, গিফটার বা পোস্ট যোগ হলে জানানো হবে ❤️","rbd-on");
    }else{
      g.querySelector("#notifyGateMsg").textContent="নোটিফিকেশন Allow হয়নি। ফোনের সেটিংস থেকে Raseljoy BD-এর নোটিফিকেশন Allow করলে চালু হবে।";
      g.querySelector("#notifyGateSkip").hidden=false; status();
    }
  });
  g.querySelector("#notifyGateSkip").addEventListener("click",close);
}

build();
firstEntryGate();
Object.keys(TYPES).forEach(watch);
