// Royal Plus (additive, preserves all data):
// animated logo (CSS), live online counter (Firestore presence heartbeat),
// member badges, quick theme change, home slideshow, Super Admin live toggle
// (settings/liveStatus — existing rules already allow Super Admin write +
// public read), daily message, share/copy link, back-to-top, scroll progress,
// offline/online toast. Presence needs the updated firestore.rules published
// once; until then the counter shows "—" and nothing else breaks.
import { getApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, doc, setDoc, onSnapshot, collection, query, where, Timestamp, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const db = getFirestore(getApp());
const $ = s => document.querySelector(s);
const SUPER_EMAILS = ["abkrim343434@gmail.com","abkarim343434@gmail.com","mdsumonmiah353535@gmail.com"];
const bn = n => Number(n).toLocaleString("bn-BD");

// ---------- Royal bar: greeting + online counter + themes + share ----------
const bar = document.createElement("section");
bar.className = "royal-bar";
const hour = new Date().getHours();
const greet = hour < 12 ? "🌅 শুভ সকাল" : hour < 17 ? "☀️ শুভ দুপুর" : hour < 20 ? "🌇 শুভ সন্ধ্যা" : "🌙 শুভ রাত্রি";
bar.innerHTML = `
  <span class="royal-greet">${greet} ❤️</span>
  <span class="royal-online" id="rpOnline"><i></i>এখন অনলাইন: — জন</span>
  <span class="royal-themes"><span>🎨 থিম:</span>
    ${[["gold","#f5c542","সোনালি"],["blue","#55b9f5","নীল"],["green","#2ee66b","সবুজ"],["purple","#c084fc","বেগুনি"],["rose","#fb7185","গোলাপি"],["light","#fff8e6","লাইট"]]
      .map(([k,c,t]) => `<button type="button" class="royal-theme-btn" data-rp-theme="${k}" title="${t}" aria-label="থিম ${t}" style="background:${c}"></button>`).join("")}
  </span>
  <button type="button" class="royal-share-btn" id="rpShare">📤 অ্যাপ শেয়ার / লিংক কপি</button>`;
const notice = $(".notice");
if (notice) notice.after(bar); else $("main.app")?.prepend(bar);

function applyTheme(k) {
  document.documentElement.dataset.royalTheme = k;
  try { localStorage.setItem("raselRoyalTheme", k); } catch {}
  document.querySelectorAll("[data-rp-theme]").forEach(b => b.classList.toggle("active", b.dataset.rpTheme === k));
}
applyTheme(localStorage.getItem("raselRoyalTheme") || "gold");
bar.querySelectorAll("[data-rp-theme]").forEach(b => b.onclick = () => applyTheme(b.dataset.rpTheme));

$("#rpShare").onclick = async () => {
  const url = "https://mdsumonmiah353535-ship-it.github.io/rasel-fans-group/";
  try {
    if (navigator.share) await navigator.share({ title: "Raseljoy BD 👑", text: "Raseljoy BD — Rasel Fan's Group অ্যাপ ❤️", url });
    else { await navigator.clipboard.writeText(url); toast("✅ লিংক কপি হয়েছে"); }
  } catch {}
};

// ---------- Daily message (changes every day, local) ----------
const dailyMsgs = [
  "❤️ আজকের বার্তা: সবাইকে ভালোবাসা ও সম্মান দিন, গ্রুপটাই আমাদের পরিবার।",
  "🔥 ১৩ জানুয়ারি বিগ PK ম্যাচ — সবাই তৈরি তো? Raseljoy-এর পাশে থাকুন!",
  "👑 Rasel Fan's Group মানেই একতা, ভালোবাসা আর সম্মান।",
  "🎬 প্রতিদিন নতুন ভিডিও দেখতে WhatsApp চ্যানেলে যুক্ত থাকুন।",
  "⭐ কুইজ খেলে পয়েন্ট জিতুন, ব্যাজ অর্জন করুন!",
  "🤝 নতুন সদস্যকে স্বাগত জানান, সবাই মিলে এগিয়ে যাই।",
  "🦁 10 Lion পানিশমেন্টের ম্যাচে সবাই লাইভে আসুন ইনশাআল্লাহ।"
];
const daily = document.createElement("section");
daily.className = "royal-daily";
daily.textContent = dailyMsgs[Math.floor(Date.now() / 86400000) % dailyMsgs.length];
bar.after(daily);

// ---------- Home slideshow (auto + manual; includes uploaded banners) ----------
const slideCard = document.createElement("section");
slideCard.className = "royal-slide-card";
slideCard.innerHTML = `<h2>🖼️ Raseljoy BD স্লাইডশো</h2>
  <div class="royal-slide-wrap"><img id="rpSlideImg" src="banner.jpg" alt="Raseljoy BD slideshow">
  <button type="button" class="royal-slide-nav royal-slide-prev" id="rpPrev" aria-label="আগের ছবি">◀</button>
  <button type="button" class="royal-slide-nav royal-slide-next" id="rpNext" aria-label="পরের ছবি">▶</button></div>
  <div class="royal-slide-dots" id="rpDots"></div>`;
const bannerArea = $("#bannerArea");
if (bannerArea) bannerArea.after(slideCard); else daily.after(slideCard);
let slides = ["banner.jpg", "group-logo.jpg", "logo.jpg"], si = 0, slideTimer = null;
function collectSlides() {
  const imgs = [...document.querySelectorAll("#bannerSlides img")].map(i => i.src).filter(Boolean);
  const merged = [...new Set([...imgs, "banner.jpg", "group-logo.jpg", "logo.jpg"])];
  if (merged.join() !== slides.join()) { slides = merged; renderDots(); }
}
function renderDots() { $("#rpDots").innerHTML = slides.map((_, i) => `<i class="${i === si ? "on" : ""}"></i>`).join(""); }
function showSlide(n) {
  si = (n + slides.length) % slides.length;
  const img = $("#rpSlideImg"); img.style.opacity = 0;
  setTimeout(() => { img.src = slides[si]; img.onload = () => img.style.opacity = 1; setTimeout(() => img.style.opacity = 1, 350); }, 180);
  renderDots();
}
function autoSlide() { clearInterval(slideTimer); slideTimer = setInterval(() => { collectSlides(); showSlide(si + 1); }, 3500); }
$("#rpNext").onclick = () => { showSlide(si + 1); autoSlide(); };
$("#rpPrev").onclick = () => { showSlide(si - 1); autoSlide(); };
slideCard.addEventListener("touchstart", () => clearInterval(slideTimer), { passive: true });
slideCard.addEventListener("touchend", autoSlide, { passive: true });
collectSlides(); renderDots(); autoSlide();

// ---------- Member badges (role-based, additive chips) ----------
function badgeFor(text) {
  const t = (text || "").toLowerCase();
  if (/লিডার|leader|👑/.test(t)) return ["👑 লিডার", "b-leader"];
  if (/এডিটর|editor/.test(t)) return ["✂️ এডিটর", "b-editor"];
  if (/অ্যাডমিন|এডমিন|admin/.test(t)) return ["🛡️ অ্যাডমিন", "b-admin"];
  if (/গিফটার|gifter/.test(t)) return ["🎁 গিফটার", "b-gifter"];
  if (/সহকারী/.test(t)) return ["⭐ সহকারী", "b-admin"];
  return ["❤️ সদস্য", ""];
}
function addBadges() {
  document.querySelectorAll(".fan-member:not([data-rp-badge])").forEach(card => {
    card.dataset.rpBadge = "1";
    const info = card.querySelector(".fan-info") || card;
    const [label, cls] = badgeFor(info.textContent);
    const s = document.createElement("span");
    s.className = "royal-badge " + cls; s.textContent = label;
    info.appendChild(s);
  });
}
addBadges();
new MutationObserver(addBadges).observe(document.body, { childList: true, subtree: true });

// ---------- Live online counter (presence heartbeat) ----------
function deviceId() {
  try {
    let id = localStorage.getItem("raselDeviceId");
    if (!id) { id = "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12); localStorage.setItem("raselDeviceId", id); }
    return id;
  } catch { return null; }
}
const myDevice = deviceId();
async function heartbeat() {
  if (!myDevice || document.hidden) return;
  try {
    await setDoc(doc(db, "appPresence", myDevice), {
      lastSeenAt: serverTimestamp(),
      platform: String(navigator.platform || "").slice(0, 40)
    }, { merge: true });
  } catch (e) { /* rules not published yet — counter stays "—" */ }
}
heartbeat();
setInterval(heartbeat, 30000);
document.addEventListener("visibilitychange", heartbeat);
let unsubPresence = null;
function watchPresence() {
  if (unsubPresence) unsubPresence();
  const since = Timestamp.fromMillis(Date.now() - 100000); // active in last ~100s
  unsubPresence = onSnapshot(query(collection(db, "appPresence"), where("lastSeenAt", ">", since)),
    snap => { const el = $("#rpOnline"); if (el) el.innerHTML = `<i></i>এখন অনলাইন: ${bn(Math.max(1, snap.size))} জন`; },
    () => { const el = $("#rpOnline"); if (el) el.innerHTML = `<i></i>এখন অনলাইন: — জন`; });
}
watchPresence();
setInterval(watchPresence, 60000); // refresh the time window

// ---------- Raseljoy LIVE toggle (Super Admin) + live banner ----------
let isLiveNow = false;
onSnapshot(doc(db, "settings", "liveStatus"), snap => {
  const d = snap.exists() ? snap.data() : {};
  isLiveNow = !!d.isLive;
  const banner = $("#liveBanner");
  if (banner) {
    banner.style.display = isLiveNow ? "" : "none";
    banner.classList.toggle("rp-live-on", isLiveNow);
    const txt = banner.querySelector("span:nth-child(2)");
    if (txt && isLiveNow) txt.innerHTML = "<b>LIVE 🔴</b> Raseljoy এখন লাইভে আছেন! সবাই আসুন ❤️";
  }
  const btn = $("#rpLiveToggleBtn");
  if (btn) { btn.textContent = isLiveNow ? "🔴 লাইভ বন্ধ করুন (এখন লাইভ চলছে)" : "🔴 Raseljoy লাইভে এলে এখানে চাপুন — লাইভ চালু করুন"; btn.classList.toggle("off", isLiveNow); }
  // Local notification while app is open (honest: not a push when closed)
  if (isLiveNow && d.updatedAt) {
    try {
      const seen = localStorage.getItem("rpLiveNotified");
      if (seen !== String(d.updatedAt) && "Notification" in window && Notification.permission === "granted") {
        new Notification("Raseljoy BD 🔴", { body: "Raseljoy এখন লাইভে আছেন! সবাই আসুন ❤️", icon: "./logo.jpg" });
        localStorage.setItem("rpLiveNotified", String(d.updatedAt));
      }
    } catch {}
  }
}, () => {});

onAuthStateChanged(getAuth(getApp()), user => {
  const isSuper = user && SUPER_EMAILS.includes((user.email || "").toLowerCase());
  const panel = $("#adminPanel");
  if (!isSuper || !panel || $("#rpLiveToggle")) return;
  const box = document.createElement("div");
  box.className = "rp-live-toggle"; box.id = "rpLiveToggle";
  box.innerHTML = `<h3>🔴 Raseljoy লাইভ ব্যানার</h3>
    <p class="hint">Raseljoy লাইভে এলেই বাটন চাপুন — সবার অ্যাপে লাইভ ব্যানার দেখাবে। লাইভ শেষ হলে আবার চাপুন।</p>
    <button type="button" id="rpLiveToggleBtn">🔴 লাইভ চালু করুন</button>`;
  panel.prepend(box);
  $("#rpLiveToggleBtn").onclick = async e => {
    e.target.disabled = true;
    try {
      await setDoc(doc(db, "settings", "liveStatus"),
        { isLive: !isLiveNow, updatedAt: Date.now(), by: user.email || "" }, { merge: true });
      toast(!isLiveNow ? "🔴 লাইভ ব্যানার চালু হয়েছে" : "লাইভ ব্যানার বন্ধ হয়েছে");
    } catch (err) { alert("লাইভ ব্যানার বদলানো যায়নি: " + err.message); }
    e.target.disabled = false;
  };
});

// ---------- Back-to-top, scroll progress, offline toast ----------
const topBtn = document.createElement("button");
topBtn.id = "rpTopBtn"; topBtn.type = "button"; topBtn.textContent = "⬆"; topBtn.setAttribute("aria-label", "উপরে যান");
topBtn.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
document.body.appendChild(topBtn);
const prog = document.createElement("div"); prog.id = "rpProgress"; document.body.appendChild(prog);
addEventListener("scroll", () => {
  topBtn.style.display = scrollY > 600 ? "block" : "none";
  const h = document.documentElement.scrollHeight - innerHeight;
  prog.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%";
}, { passive: true });
const toastEl = document.createElement("div"); toastEl.className = "rp-toast"; document.body.appendChild(toastEl);
let toastTimer;
function toast(msg) { toastEl.textContent = msg; toastEl.style.display = "block"; clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.style.display = "none", 2600); }
addEventListener("offline", () => toast("📴 ইন্টারনেট নেই — অফলাইন মোড"));
addEventListener("online", () => toast("✅ ইন্টারনেট ফিরে এসেছে"));

// ---------- TikTok latest videos grid (official TikTok embed, free) ----------
// Shows each account's latest public videos in a TikTok-style grid and
// updates automatically when new videos are uploaded. Honest limits:
// private/deleted videos don't show; playback may open TikTok; loading
// depends on TikTok + internet (VPN/region can block the embed, so a
// direct "open in TikTok" fallback button is included).
(function tiktokGrid() {
  const gallery = document.querySelector(".video-gallery");
  if (!gallery || document.getElementById("rpTikTokGrid")) return;
  const accounts = [
    ["👑 Sumon The Legend", "sumon879371"],
    ["🔥 Raseljoy_3", "raseljoy_3"],
    ["❤️ Joy_5", "rasel_joy_5"]
  ];
  const sec = document.createElement("section");
  sec.className = "rp-tt"; sec.id = "rpTikTokGrid";
  sec.innerHTML = `<h2>🎵 TikTok-এর সর্বশেষ ভিডিও</h2>
    <p class="rp-tt-note">নতুন ভিডিও আপলোড হলেই এখানে অটোমেটিক দেখাবে ❤️ ভিডিওতে ট্যাপ করলে চলবে / TikTok-এ খুলবে।</p>
    <div class="rp-tt-tabs">${accounts.map(([t, u], i) =>
      `<button type="button" class="rp-tt-tab${i === 0 ? " active" : ""}" data-rp-tt="${u}">${t}</button>`).join("")}</div>
    <button type="button" class="rp-tt-facade" id="rpTtFacade">▶<span>সর্বশেষ ভিডিও দেখুন</span><small>ট্যাপ করলেই লোড হবে — অ্যাপ দ্রুত থাকবে</small></button>
    <div id="rpTtFrameSlot"></div>
    <p><a class="royal-share-btn" id="rpTtOpen" href="https://www.tiktok.com/@sumon879371" target="_blank" rel="noopener noreferrer">▶ TikTok-এ সব ভিডিও দেখুন</a></p>`;
  const grid = gallery.querySelector(".video-gallery-grid");
  if (grid) gallery.insertBefore(sec, grid); else gallery.appendChild(sec);
  let ttUser = "sumon879371", ttLoaded = false;
  function loadGrid() {
    if (ttLoaded) { const f = document.getElementById("rpTtFrame"); if (f) f.src = "https://www.tiktok.com/embed/@" + ttUser; return; }
    ttLoaded = true;
    document.getElementById("rpTtFacade")?.remove();
    const f = document.createElement("iframe");
    f.className = "rp-tt-frame"; f.id = "rpTtFrame"; f.title = "TikTok latest videos";
    f.loading = "lazy"; f.allow = "encrypted-media; fullscreen; picture-in-picture";
    f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin";
    f.src = "https://www.tiktok.com/embed/@" + ttUser;
    document.getElementById("rpTtFrameSlot").appendChild(f);
  }
  document.getElementById("rpTtFacade").onclick = loadGrid;
  sec.querySelectorAll("[data-rp-tt]").forEach(btn => btn.onclick = () => {
    sec.querySelectorAll("[data-rp-tt]").forEach(b => b.classList.toggle("active", b === btn));
    ttUser = btn.dataset.rpTt;
    document.getElementById("rpTtOpen").href = "https://www.tiktok.com/@" + ttUser;
    if (ttLoaded) loadGrid(); // only reload if user already opened it
  });
})();

// ---------- TikTok in-app scroll feed (watch without entering TikTok) ----------
// Vertical snap-scroll feed of official TikTok embed players: tap ▶ to play
// inside the app, scroll for the next video. Seeded with recent uploads;
// Super Admin can add new video links from the admin panel (saved in
// settings/tiktokFeed — existing rules: public read, Super Admin write).
// Honest limits: TikTok provides no free API for auto-listing latest videos,
// so new uploads are added by pasting the link once; autoplay with sound is
// blocked by browsers, so first tap on ▶ is needed.
(function tiktokFeed() {
  const gallery = document.querySelector(".video-gallery");
  if (!gallery || document.getElementById("rpTikTokFeed")) return;
  const seed = ["7724772217434803463","7724760034072186164","7724741471773084936","7724728121148198152","7724709802571582727"];
  const sec = document.createElement("section");
  sec.className = "rp-tt"; sec.id = "rpTikTokFeed";
  sec.innerHTML = `<h2>📺 অ্যাপেই ভিডিও দেখুন</h2>
    <p class="rp-tt-note">TikTok-এ ঢুকতে হবে না ❤️ ▶ চাপ দিয়ে ভিডিও চালান, নিচে স্ক্রল করলেই পরের ভিডিও।</p>
    <div class="rp-feed" id="rpFeed"></div>`;
  const gridSec = document.getElementById("rpTikTokGrid");
  if (gridSec) gallery.insertBefore(sec, gridSec); else gallery.prepend(sec);
  const feedEl = sec.querySelector("#rpFeed");
  // FAST: show a light thumbnail facade instantly; the heavy TikTok
  // embed loads ONLY when the user taps ▶, and only ONE embed exists
  // at a time (tapping/scrolling away unloads the previous one).
  let activeItem = null;
  function thumbFor(id, img) {
    try {
      const cache = JSON.parse(localStorage.getItem("rpTtThumbs") || "{}");
      if (cache[id]) { img.src = cache[id]; return; }
    } catch (e) {}
    fetch("https://www.tiktok.com/oembed?url=" + encodeURIComponent("https://www.tiktok.com/@sumon879371/video/" + id))
      .then(r => r.ok ? r.json() : null)
      .then(d => {
        if (!d || !d.thumbnail_url) return;
        img.src = d.thumbnail_url;
        try {
          const cache = JSON.parse(localStorage.getItem("rpTtThumbs") || "{}");
          cache[id] = d.thumbnail_url;
          localStorage.setItem("rpTtThumbs", JSON.stringify(cache));
        } catch (e) {}
      }).catch(() => {});
  }
  function unloadActive() {
    if (!activeItem) return;
    const f = activeItem.querySelector("iframe");
    if (f) { f.src = "about:blank"; f.remove(); }
    const ph = activeItem.querySelector(".rp-feed-ph");
    if (ph) ph.style.display = "";
    activeItem = null;
  }
  function render(ids) {
    unloadActive();
    feedEl.innerHTML = ids.map(id =>
      `<div class="rp-feed-item"><button type="button" class="rp-feed-ph" data-rp-video="${id}" aria-label="ভিডিও চালান">
        <img class="rp-feed-thumb" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">
        <span class="rp-feed-play">▶</span>
        <span class="rp-feed-hint">▶ ট্যাপ করলেই ভিডিও চলবে</span>
      </button></div>`).join("");
    // Thumbnails lazy: fetch only for items near the viewport.
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      const ph = en.target; io.unobserve(ph);
      thumbFor(ph.dataset.rpVideo, ph.querySelector(".rp-feed-thumb"));
    }), { root: feedEl, rootMargin: "600px" });
    feedEl.querySelectorAll("[data-rp-video]").forEach(ph => {
      io.observe(ph);
      ph.onclick = () => {
        const item = ph.closest(".rp-feed-item");
        if (activeItem === item) return;
        unloadActive();
        activeItem = item;
        ph.style.display = "none";
        const f = document.createElement("iframe");
        f.title = "TikTok video"; f.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
        f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin";
        f.src = "https://www.tiktok.com/embed/v2/" + ph.dataset.rpVideo + "?autoplay=1";
        item.appendChild(f);
      };
    });
    // Scrolling far away from the playing video unloads it (frees memory/net).
    const io2 = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting && activeItem === en.target) unloadActive();
    }), { root: feedEl, threshold: 0 });
    feedEl.querySelectorAll(".rp-feed-item").forEach(el => io2.observe(el));
  }
  render(seed);
  onSnapshot(doc(db, "settings", "tiktokFeed"), snap => {
    const ids = snap.exists() && Array.isArray(snap.data().ids) ? snap.data().ids.filter(x => /^\d{10,}$/.test(String(x))) : [];
    render([...new Set([...ids, ...seed])].slice(0, 30));
  }, () => {});
  // Super Admin: add a new video link to the feed
  onAuthStateChanged(getAuth(getApp()), user => {
    const isSuper = user && SUPER_EMAILS.includes((user.email || "").toLowerCase());
    const panel = document.getElementById("adminPanel");
    if (!isSuper || !panel || document.getElementById("rpFeedAdmin")) return;
    const box = document.createElement("div");
    box.className = "rp-live-toggle"; box.id = "rpFeedAdmin";
    box.innerHTML = `<h3>📺 অ্যাপ ফিডে নতুন TikTok ভিডিও যোগ করুন</h3>
      <p class="hint">নতুন ভিডিও আপলোডের পর TikTok থেকে ভিডিওর লিংক কপি করে এখানে পেস্ট করুন — সবার অ্যাপ ফিডে সবার উপরে দেখাবে। ছোট লিংক (vt.tiktok.com) হলে আগে লিংকটা খুলে বড় লিংকটা কপি করুন।</p>
      <label>TikTok ভিডিও লিংক <input id="rpFeedLink" placeholder="https://www.tiktok.com/@sumon879371/video/..."></label>
      <button type="button" id="rpFeedAdd">ফিডে যোগ করুন</button>`;
    panel.prepend(box);
    box.querySelector("#rpFeedAdd").onclick = async e => {
      const v = box.querySelector("#rpFeedLink").value.trim();
      const m = v.match(/video\/(\d{10,})/) || v.match(/^(\d{10,})$/);
      if (!m) return alert("সঠিক TikTok ভিডিও লিংক দিন (…/video/ নম্বরসহ)। ছোট লিংক খুলে বড় লিংক কপি করুন।");
      e.target.disabled = true;
      try {
        const { getDoc } = await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js");
        const snap = await getDoc(doc(db, "settings", "tiktokFeed"));
        const old = snap.exists() && Array.isArray(snap.data().ids) ? snap.data().ids : [];
        const ids = [...new Set([m[1], ...old])].slice(0, 30);
        await setDoc(doc(db, "settings", "tiktokFeed"), { ids, updatedAt: Date.now() }, { merge: true });
        box.querySelector("#rpFeedLink").value = "";
        alert("✅ ভিডিও অ্যাপ ফিডে যোগ হয়েছে");
      } catch (err) { alert("যোগ করা যায়নি: " + err.message); }
      e.target.disabled = false;
    };
  });
})();

// ---------- Gallery tab: TikTok scroll feed FIRST, uploaded photos below ----------
// The Gallery tab used to open only the uploaded-photo fullscreen view, so
// the TikTok feed (inside .video-gallery on the New Page) was not visible
// there. Now Gallery opens a panel with the TikTok scroll feed prominent at
// the very top, then the latest-videos grid, then a button to the original
// uploaded-photo gallery (nothing deleted; original handler preserved).
(function galleryFeedFirst() {
  const btn = document.querySelector('.bottom-nav button[data-tab="gallery"]');
  const panel = document.getElementById("contentPanel");
  const body = document.getElementById("panelBody");
  const title = document.getElementById("panelTitle");
  if (!btn || !panel || !body) return;
  const originalGallery = btn.onclick; // uploaded-photo fullscreen gallery
  let feedEl = document.getElementById("rpTikTokFeed");
  let gridEl = document.getElementById("rpTikTokGrid");

  function restoreToVideoGallery() {
    const gallery = document.querySelector(".video-gallery");
    if (!gallery) return;
    const cards = gallery.querySelector(".video-gallery-grid");
    [feedEl, gridEl].forEach(el => {
      if (el && !gallery.contains(el)) {
        if (cards) gallery.insertBefore(el, cards); else gallery.appendChild(el);
      }
    });
  }
  // Opening the New Page puts the feed back there (its original home).
  document.addEventListener("click", e => {
    if (e.target.closest && e.target.closest("#openNewPageBtn")) restoreToVideoGallery();
  }, true);

  btn.onclick = () => {
    feedEl = document.getElementById("rpTikTokFeed") || feedEl;
    gridEl = document.getElementById("rpTikTokGrid") || gridEl;
    // Close the New Page if open so the panel is visible.
    const newPage = document.getElementById("newPage");
    if (newPage && !newPage.classList.contains("hidden")) {
      document.getElementById("backHomeBtn")?.click();
    }
    document.querySelectorAll(".bottom-nav button").forEach(x =>
      x.classList.toggle("active", x === btn));
    if (title) title.textContent = "🎬 Gallery — TikTok ভিডিও";
    body.innerHTML = `
      <p class="rp-gallery-top-note">📺 সবার উপরে TikTok ভিডিও ফিড — ▶ চাপ দিয়ে চালান, নিচে স্ক্রল করলেই পরের ভিডিও ❤️</p>
      <div id="rpGalleryFeedSlot"></div>
      <div id="rpGalleryGridSlot"></div>
      <section class="rp-gallery-photos">
        <h2>📷 আপলোড করা ছবি</h2>
        <p>অ্যাপে আপলোড করা ছবিগুলো এখানে আছে ❤️</p>
        <button type="button" class="gold-btn rp-gallery-photos-btn" id="rpOpenPhotos">📷 ছবিগুলো দেখুন</button>
      </section>`;
    const feedSlot = body.querySelector("#rpGalleryFeedSlot");
    const gridSlot = body.querySelector("#rpGalleryGridSlot");
    if (feedEl) feedSlot.appendChild(feedEl);
    if (gridEl) gridSlot.appendChild(gridEl);
    body.querySelector("#rpOpenPhotos").onclick = () => {
      if (typeof originalGallery === "function") originalGallery.call(btn);
    };
    panel.classList.remove("hidden");
    panel.scrollIntoView({ behavior: "smooth", block: "start" });
  };
})();
