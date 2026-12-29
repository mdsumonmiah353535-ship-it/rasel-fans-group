// Super Admin stats: installs / devices / logins (free, Firestore-based).
// Honest limits: counting starts when this ships; a cleared browser or a new
// phone counts as a new device; "installed" = opened from home-screen app
// (standalone) or the browser reported an install. Panel is Super Admin only.
import { getApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, doc, getDoc, setDoc, onSnapshot, increment, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const db = getFirestore(getApp());
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const SUPER_EMAILS = ["abkrim343434@gmail.com","abkarim343434@gmail.com","mdsumonmiah353535@gmail.com"];

// --- device identity (anonymous, random id stored on the device) ---
function deviceId() {
  try {
    let id = localStorage.getItem("raselDeviceId");
    if (!id) {
      id = "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
      localStorage.setItem("raselDeviceId", id);
    }
    return id;
  } catch { return null; }
}
const isInstalled = () =>
  window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true;

async function recordDevice(installedNow) {
  const id = deviceId(); if (!id) return;
  try {
    await setDoc(doc(db, "appStatsDevices", id), {
      installed: installedNow || isInstalled(),
      visits: increment(1),
      lastSeenAt: serverTimestamp(),
      platform: String(navigator.platform || "").slice(0, 40)
    }, { merge: true });
  } catch (e) { console.warn("stats device", e?.code || e); }
}
recordDevice(false);
window.addEventListener("appinstalled", () => recordDevice(true));

// --- login recording: one doc per user, count auto-increments ---
let lastCountedUid = null;
async function recordLogin(u) {
  if (!u || lastCountedUid === u.uid) return;
  lastCountedUid = u.uid;
  try {
    await setDoc(doc(db, "appStatsLogins", u.uid), {
      uid: u.uid,
      name: String(u.displayName || "").slice(0, 80),
      email: String(u.email || "").slice(0, 120),
      photo: String(u.photoURL || "").slice(0, 500),
      loginCount: increment(1),
      lastLoginAt: serverTimestamp()
    }, { merge: true });
  } catch (e) { console.warn("stats login", e?.code || e); }
}

// --- Super Admin panel (live counts) ---
let unsubs = [];
function fmtDate(ts) {
  try { return ts?.toDate ? ts.toDate().toLocaleString("bn-BD") : "—"; } catch { return "—"; }
}
function renderPanel(devices, logins) {
  const el = document.getElementById("adminStatsBody"); if (!el) return;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const installed = devices.filter(d => d.installed).length;
  const activeToday = devices.filter(d => d.lastSeenAt?.toDate && d.lastSeenAt.toDate() >= today).length;
  const totalLogins = logins.reduce((n, l) => n + (Number(l.loginCount) || 0), 0);
  const recent = [...logins].sort((a, b) =>
    (b.lastLoginAt?.toMillis?.() || 0) - (a.lastLoginAt?.toMillis?.() || 0)).slice(0, 10);
  el.innerHTML = `
    <div class="stats-grid">
      <div class="stats-card"><b>${installed}</b><span>📱 ইনস্টল করা ডিভাইস</span></div>
      <div class="stats-card"><b>${devices.length}</b><span>👥 মোট ডিভাইস (ব্যবহারকারী)</span></div>
      <div class="stats-card"><b>${logins.length}</b><span>🔐 লগইন করা সদস্য</span></div>
      <div class="stats-card"><b>${totalLogins}</b><span>↻ মোট লগইন সংখ্যা</span></div>
      <div class="stats-card"><b>${activeToday}</b><span>🟢 আজ সক্রিয় ডিভাইস</span></div>
    </div>
    <h4>সাম্প্রতিক লগইন</h4>
    ${recent.length ? recent.map(l => `<div class="stats-row">
      ${l.photo ? `<img src="${esc(l.photo)}" alt="" loading="lazy">` : ""}
      <div><b>${esc(l.name || "সদস্য")}</b><small>${esc(l.email)}</small></div>
      <span>${Number(l.loginCount) || 0} বার<br><small>${fmtDate(l.lastLoginAt)}</small></span>
    </div>`).join("") : "<p>এখনো কোনো লগইন রেকর্ড নেই।</p>"}
    <p class="hint">গণনা আজ থেকে শুরু। কেউ ব্রাউজারের ডেটা মুছলে বা নতুন ফোনে খুললে নতুন ডিভাইস হিসেবে গণনা হবে। সংখ্যা অটোমেটিক আপডেট হয়।</p>`;
}
function showPanel() {
  if (document.getElementById("adminStats")) return;
  const host = document.getElementById("adminPanel") || document.querySelector("main.app");
  if (!host) return;
  const sec = document.createElement("section");
  sec.id = "adminStats"; sec.className = "admin-stats";
  sec.innerHTML = `<h3>📊 অ্যাপ পরিসংখ্যান (শুধু Super Admin)</h3><div id="adminStatsBody">লোড হচ্ছে…</div>`;
  host.appendChild(sec);
  let devices = [], logins = [];
  const draw = () => renderPanel(devices, logins);
  unsubs.push(onSnapshot(collection(db, "appStatsDevices"),
    s => { devices = s.docs.map(d => d.data()); draw(); },
    e => { const el = document.getElementById("adminStatsBody"); if (el) el.textContent = "পরিসংখ্যান দেখা যাচ্ছে না (" + (e.code || e.message) + ") — Firestore Rules আপডেট লাগতে পারে।"; }));
  unsubs.push(onSnapshot(collection(db, "appStatsLogins"),
    s => { logins = s.docs.map(d => d.data()); draw(); }, () => {}));
}
function hidePanel() {
  unsubs.forEach(u => { try { u(); } catch {} }); unsubs = [];
  document.getElementById("adminStats")?.remove();
}

onAuthStateChanged(getAuth(getApp()), async u => {
  if (!u) { lastCountedUid = null; hidePanel(); return; }
  recordLogin(u);
  let isSuper = SUPER_EMAILS.includes((u.email || "").toLowerCase());
  if (!isSuper) {
    try { isSuper = (await getDoc(doc(db, "users", u.uid))).data()?.role === "superAdmin"; } catch {}
  }
  isSuper ? showPanel() : hidePanel();
});
