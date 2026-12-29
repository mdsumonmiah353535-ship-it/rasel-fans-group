// New Page Plus (additive, preserves all data): daily lucky draw, PK live
// score, best member photo, birthday wishes, video like/comment.
// Firebase-free-credit friendly: everything is localStorage except the PK
// score, which is ONE settings/pkScore doc (existing rules: public read,
// Super Admin write) listened to only after the New Page is first opened.
// Likes/comments are honestly labelled device-only (no fake counts).
import { getApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, doc, setDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const SUPER_EMAILS = ["abkrim343434@gmail.com","abkarim343434@gmail.com","mdsumonmiah353535@gmail.com"];
const store = {
  get(k, d) { try { const v = localStorage.getItem("np_" + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("np_" + k, JSON.stringify(v)); } catch {} }
};
const bn = n => Number(n).toLocaleString("bn-BD");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function build() {
  const body = document.getElementById("newPageBody");
  if (!body) { setTimeout(build, 400); return; }
  if (document.getElementById("newPagePlus")) return;
  const sec = document.createElement("section");
  sec.id = "newPagePlus"; sec.className = "np-wrap";
  sec.innerHTML = `
  <h2 class="np-title">🌟 আকর্ষণীয় ফিচার</h2>

  <div class="np-card np-pk">
    <b>🔥 PK লাইভ স্কোর</b>
    <div class="np-score">
      <div><span class="np-team">👑 Raseljoy</span><strong id="npScoreA">০</strong></div>
      <span class="np-vs">VS</span>
      <div><span class="np-team">Ravi chand Thakuri</span><strong id="npScoreB">০</strong></div>
    </div>
    <p class="np-note" id="npScoreNote">১৩ জানুয়ারি বিগ PK ম্যাচ — লাইভ চলাকালীন Super Admin স্কোর আপডেট করবেন, সবার অ্যাপে সাথে সাথে দেখাবে ❤️</p>
    <div class="np-admin" id="npScoreAdmin" hidden>
      <button type="button" data-np-score="a+">Raseljoy +১</button>
      <button type="button" data-np-score="a-">Raseljoy −১</button>
      <button type="button" data-np-score="b+">Ravi +১</button>
      <button type="button" data-np-score="b-">Ravi −১</button>
      <button type="button" data-np-score="reset">স্কোর রিসেট</button>
    </div>
  </div>

  <div class="np-card np-best">
    <b>🌟 সপ্তাহের সেরা সদস্য</b>
    <img id="npBestPhoto" alt="সেরা সদস্যের ছবি" src="group-logo.jpg">
    <h3 id="npBestName">লোড হচ্ছে…</h3>
    <p class="np-note">টপ গিফটার র‍্যাংকিং থেকে #১ — প্রতি সপ্তাহে সম্মান ❤️</p>
  </div>

  <div class="np-card np-draw">
    <b>🎡 দৈনিক লাকি ড্র</b>
    <div class="np-wheel" id="npWheel">🎁</div>
    <p id="npDrawResult">প্রতিদিন একবার ড্র করুন, পয়েন্ট জিতুন!</p>
    <button type="button" class="np-btn" id="npDrawBtn">🎡 আজকের ড্র করুন</button>
    <p class="np-note">আমার মোট লাকি পয়েন্ট: <b id="npDrawPoints">০</b> ⭐ (এই ডিভাইসে সেভ থাকে)</p>
  </div>

  <div class="np-card np-birthday">
    <b>🎂 জন্মদিনের শুভেচ্ছা</b>
    <p id="npBirthdayMsg">আপনার জন্মদিন সেভ করুন — ওই দিন অ্যাপে বিশেষ শুভেচ্ছা দেখাবে 🎉</p>
    <label class="np-label">জন্মদিন <input type="date" id="npBirthdayInput"></label>
    <button type="button" class="np-btn" id="npBirthdaySave">সেভ করুন</button>
    <button type="button" class="np-btn np-btn-alt" id="npBirthdayShare" hidden>📤 শুভেচ্ছা শেয়ার করুন</button>
  </div>


  <div class="np-card np-quiz">
    <b>🏆 দৈনিক কুইজ চ্যাম্পিয়ন</b>
    <p id="npQuizQ"></p>
    <div id="npQuizOpts"></div>
    <p class="np-note" id="npQuizMsg"></p>
    <p class="np-note">টানা সঠিক: <b id="npQuizStreak">০</b> দিন 🔥 · মোট সঠিক: <b id="npQuizTotal">০</b> · <span id="npQuizBadge"></span></p>
  </div>

  <div class="np-card np-giftcalc">
    <b>🎁 গিফট ক্যালকুলেটর</b>
    <label class="np-label">গিফটের কয়েন <input type="number" id="npGiftCoins" value="1000" min="0"></label>
    <label class="np-label">কয়টা গিফট <input type="number" id="npGiftQty" value="1" min="0"></label>
    <button type="button" class="np-btn" id="npGiftCalcBtn">হিসাব করুন</button>
    <p id="npGiftResult"></p>
    <p class="np-note">আনুমানিক হিসাব — TikTok-এর আসল রেট দেশ/সময় অনুযায়ী বদলাতে পারে।</p>
  </div>

  <div class="np-card np-membersearch">
    <b>🔍 সদস্য খুঁজুন</b>
    <div class="np-comment-row"><input type="text" id="npMemberSearch" placeholder="সদস্য / গিফটারের নাম লিখুন…"></div>
    <div id="npMemberResults"><p class="np-note">নাম লিখলেই অ্যাপে থাকা সদস্য ও গিফটারদের মধ্যে খুঁজে দেখাবে।</p></div>
  </div>

  <div class="np-card np-favs">
    <b>⭐ আমার ফেভারিট ভিডিও</b>
    <div id="npFavList"><p class="np-note">নিচের ভিডিওতে ⭐ চাপলেই এখানে সেভ থাকবে (এই ডিভাইসে)।</p></div>
  </div>

  <div class="np-card np-sharecard">
    <b>🖼️ শেয়ার কার্ড বানান</b>
    <label class="np-label">আপনার নাম <input type="text" id="npShareName" maxlength="40" placeholder="যেমন: Sumon The Legend"></label>
    <button type="button" class="np-btn" id="npShareCardBtn">কার্ড বানান ও ডাউনলোড</button>
    <p class="np-note">সোনালি Raseljoy BD কার্ড ছবি তৈরি হবে — TikTok/Facebook/WhatsApp-এ শেয়ার করুন ❤️</p>
  </div>

  <div class="np-card np-videos">
    <b>🎬 ভিডিওতে লাইক ও কমেন্ট</b>
    <p class="np-note">সাম্প্রতিক ভিডিওতে লাইক দিন, কমেন্ট লিখুন ❤️ লাইক/কমেন্ট এই ডিভাইসে সেভ থাকে; চাইলে কমেন্ট কপি করে চ্যাট রুমে পাঠাতে পারবেন।</p>
    <div id="npVideoList"></div>
  </div>`;
  body.prepend(sec);

  // ---- Best member: reuse already-loaded top gifter #1 (no extra reads) ----
  function fillBest() {
    const first = document.querySelector("#topGiftersList img");
    const nameEl = document.querySelector("#topGiftersList");
    if (!first) return false;
    const img = document.getElementById("npBestPhoto");
    if (first.src) img.src = first.src;
    const txt = (nameEl.textContent || "").replace(/\s+/g, " ").trim();
    const m = txt.match(/(?:🥇|#\s*১|#\s*1)?\s*([^\d🏆🥇🥈🥉]{2,40})/);
    document.getElementById("npBestName").textContent = (first.alt || (m && m[1]) || "টপ গিফটার #১").trim();
    return true;
  }
  if (!fillBest()) {
    const obs = new MutationObserver(() => { if (fillBest()) obs.disconnect(); });
    const list = document.getElementById("topGiftersList");
    if (list) obs.observe(list, { childList: true, subtree: true });
    setTimeout(() => { obs.disconnect(); if (!fillBest()) document.getElementById("npBestName").textContent = "Rasel Fan's Group ❤️"; }, 8000);
  }

  // ---- Daily lucky draw (local, once a day) ----
  const prizes = [5, 10, 15, 20, 25, 50, 10, 5];
  const today = new Date().toDateString();
  let draw = store.get("draw", { date: "", prize: 0, points: 0 });
  const drawBtn = document.getElementById("npDrawBtn");
  const drawMsg = document.getElementById("npDrawResult");
  function drawUI() {
    document.getElementById("npDrawPoints").textContent = bn(draw.points || 0);
    if (draw.date === today) {
      drawBtn.disabled = true; drawBtn.textContent = "✅ আজকের ড্র হয়ে গেছে";
      drawMsg.textContent = `🎉 আজ আপনি পেয়েছেন ${bn(draw.prize)} পয়েন্ট! আগামীকাল আবার ড্র করুন ❤️`;
      document.getElementById("npWheel").textContent = "🏆";
    }
  }
  drawBtn.onclick = () => {
    if (draw.date === today) return;
    const wheel = document.getElementById("npWheel");
    wheel.classList.add("np-spin"); drawBtn.disabled = true;
    let i = 0;
    const iv = setInterval(() => { wheel.textContent = ["🎁","⭐","👑","🦁","💎","❤️"][i++ % 6]; }, 120);
    setTimeout(() => {
      clearInterval(iv); wheel.classList.remove("np-spin");
      const prize = prizes[Math.floor(Math.random() * prizes.length)];
      draw = { date: today, prize, points: (draw.points || 0) + prize };
      store.set("draw", draw); drawUI();
    }, 1400);
  };
  drawUI();

  // ---- Birthday wishes (local) ----
  let birthday = store.get("birthday", "");
  if (!birthday) { try { const p = JSON.parse(localStorage.getItem("mega_profile") || localStorage.getItem("profile") || "{}"); birthday = p.birthday || ""; } catch {} }
  const bInput = document.getElementById("npBirthdayInput");
  const bMsg = document.getElementById("npBirthdayMsg");
  const bShare = document.getElementById("npBirthdayShare");
  function birthdayUI() {
    if (!birthday) return;
    bInput.value = birthday;
    const now = new Date(); const b = new Date(birthday + "T00:00:00");
    let next = new Date(now.getFullYear(), b.getMonth(), b.getDate());
    const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (next < startToday) next.setFullYear(now.getFullYear() + 1);
    const days = Math.round((next - startToday) / 86400000);
    if (days === 0) {
      bMsg.innerHTML = "🎉🎂 <b>শুভ জন্মদিন!</b> Rasel Fan's Group-এর পক্ষ থেকে অনেক অনেক শুভেচ্ছা ও ভালোবাসা ❤️👑";
      bShare.hidden = false;
      sec.querySelector(".np-birthday").classList.add("np-celebrate");
    } else {
      bMsg.textContent = `🎂 আপনার জন্মদিন আর ${bn(days)} দিন পর — ওই দিন বিশেষ শুভেচ্ছা দেখাবে ❤️`;
      bShare.hidden = true;
    }
  }
  document.getElementById("npBirthdaySave").onclick = () => {
    if (!bInput.value) { bMsg.textContent = "আগে জন্মদিনের তারিখ বেছে নিন 🎂"; return; }
    birthday = bInput.value; store.set("birthday", birthday); birthdayUI();
  };
  bShare.onclick = async () => {
    const text = "🎂 আজ আমার জন্মদিন! Raseljoy BD অ্যাপ থেকে শুভেচ্ছা পেলাম ❤️👑 https://mdsumonmiah353535-ship-it.github.io/rasel-fans-group/";
    try { if (navigator.share) await navigator.share({ title: "শুভ জন্মদিন 🎂", text }); else { await navigator.clipboard.writeText(text); bMsg.textContent = "✅ শুভেচ্ছা কপি হয়েছে, যেখানে খুশি পাঠান ❤️"; } } catch {}
  };
  birthdayUI();

  // ---- Video like/comment (local, honest) ----
  const videoIds = ["7724772217434803463","7724760034072186164","7724741471773084936","7724728121148198152","7724709802571582727"];
  let reactions = store.get("reactions", {});
  const list = document.getElementById("npVideoList");
  function renderVideos() {
    list.innerHTML = videoIds.map((id, i) => {
      const r = reactions[id] || { liked: false, comments: [] };
      return `<div class="np-video" data-np-video="${id}">
        <div class="np-video-head"><span>🎬 ভিডিও ${bn(i + 1)}</span>
        <a href="https://www.tiktok.com/@sumon879371/video/${id}" target="_blank" rel="noopener noreferrer">TikTok-এ দেখুন ›</a></div>
        <button type="button" class="np-like ${r.liked ? "liked" : ""}" data-np-like="${id}">${r.liked ? "❤️ লাইক দিয়েছেন" : "🤍 লাইক দিন"}</button>
        <button type="button" class="np-like ${r.fav ? "liked" : ""}" data-np-fav="${id}">${r.fav ? "⭐ ফেভারিটে আছে" : "☆ ফেভারিটে রাখুন"}</button>
        <div class="np-comments">${r.comments.map(c => `<p>💬 ${esc(c)}</p>`).join("")}</div>
        <div class="np-comment-row"><input type="text" maxlength="200" placeholder="কমেন্ট লিখুন…" data-np-input="${id}">
        <button type="button" data-np-send="${id}">পাঠান</button></div>
      </div>`;
    }).join("");
    list.querySelectorAll("[data-np-like]").forEach(btn => btn.onclick = () => {
      const id = btn.dataset.npLike;
      reactions[id] = reactions[id] || { liked: false, comments: [] };
      reactions[id].liked = !reactions[id].liked;
      store.set("reactions", reactions); renderVideos();
    });
    list.querySelectorAll("[data-np-fav]").forEach(btn => btn.onclick = () => {
      const id = btn.dataset.npFav;
      reactions[id] = reactions[id] || { liked: false, comments: [] };
      reactions[id].fav = !reactions[id].fav;
      store.set("reactions", reactions); renderVideos(); renderFavs();
    });
    list.querySelectorAll("[data-np-send]").forEach(btn => btn.onclick = async () => {
      const id = btn.dataset.npSend;
      const input = list.querySelector(`[data-np-input="${id}"]`);
      const text = input.value.trim(); if (!text) return;
      reactions[id] = reactions[id] || { liked: false, comments: [] };
      reactions[id].comments.push(text);
      store.set("reactions", reactions); renderVideos();
      try { await navigator.clipboard.writeText("🎬 ভিডিও কমেন্ট: " + text); } catch {}
    });
  }
  renderVideos();


  // ---- Daily quiz champion (local, rotating question, streak) ----
  const quizBank = [
    ["বিগ PK ম্যাচে শাস্তি কী?", ["৫ Lion","10 Lion","১০০ Lion"], 1],
    ["বিগ PK ম্যাচ কোন তারিখে?", ["১ জানুয়ারি","১৩ জানুয়ারি","২৫ জানুয়ারি"], 1],
    ["Raseljoy-এর প্রতিপক্ষ কে?", ["Ravi chand Thakuri","Jabed","Robiul"], 0],
    ["আমাদের গ্রুপের নাম কী?", ["Rasel Fan's Group","Dance Group","BD Group"], 0],
    ["ওমান সময় ম্যাচ কয়টায়?", ["রাত ৮টা","রাত ১০টা (১২ জানুয়ারি)","রাত ১২টা"], 1],
    ["অ্যাপের এডিটর কে?", ["Sumon The Legend","Ravi","MONSTER"], 0],
    ["বাংলাদেশ সময় ম্যাচ কয়টায়?", ["রাত ১০টা","রাত ১২টা (১৩ জানুয়ারি)","সকাল ৯টা"], 1]
  ];
  const dayIdx = Math.floor(Date.now() / 86400000);
  const quiz = quizBank[dayIdx % quizBank.length];
  let quizState = store.get("quiz", { date: "", streak: 0, total: 0, lastDay: -1 });
  document.getElementById("npQuizQ").textContent = "❓ " + quiz[0];
  const quizMsg = document.getElementById("npQuizMsg");
  function quizUI() {
    document.getElementById("npQuizStreak").textContent = bn(quizState.streak || 0);
    document.getElementById("npQuizTotal").textContent = bn(quizState.total || 0);
    document.getElementById("npQuizBadge").textContent =
      quizState.streak >= 7 ? "👑 কুইজ চ্যাম্পিয়ন!" : quizState.streak >= 3 ? "🏆 চ্যাম্পিয়ন পথে!" : quizState.total >= 1 ? "⭐ ভালো শুরু!" : "";
    document.querySelectorAll("[data-np-quiz]").forEach(b => b.disabled = quizState.date === today);
    if (quizState.date === today && !quizMsg.textContent) quizMsg.textContent = "✅ আজকের কুইজ হয়ে গেছে, আগামীকাল নতুন প্রশ্ন!";
  }
  document.getElementById("npQuizOpts").innerHTML =
    quiz[1].map((o, i) => `<button type="button" class="np-btn np-btn-alt" data-np-quiz="${i}">${esc(o)}</button>`).join("");
  document.querySelectorAll("[data-np-quiz]").forEach(btn => btn.onclick = () => {
    if (quizState.date === today) return;
    const correct = Number(btn.dataset.npQuiz) === quiz[2];
    quizState.date = today;
    if (correct) {
      quizState.streak = (quizState.lastDay === dayIdx - 1 ? quizState.streak : 0) + 1;
      quizState.total = (quizState.total || 0) + 1;
      quizMsg.textContent = "🎉 সঠিক উত্তর! আপনি আজকের কুইজ চ্যাম্পিয়ন 🏆";
    } else {
      quizState.streak = 0;
      quizMsg.textContent = "😊 ভুল হয়েছে, সঠিক উত্তর: " + quiz[1][quiz[2]] + " — আগামীকাল আবার চেষ্টা করুন!";
    }
    quizState.lastDay = dayIdx;
    store.set("quiz", quizState); quizUI();
  });
  quizUI();

  // ---- Gift calculator (local, honest estimate) ----
  document.getElementById("npGiftCalcBtn").onclick = () => {
    const coins = Math.max(0, Number(document.getElementById("npGiftCoins").value) || 0);
    const qty = Math.max(0, Number(document.getElementById("npGiftQty").value) || 0);
    const total = coins * qty;
    document.getElementById("npGiftResult").innerHTML =
      `মোট <b>${bn(total)}</b> কয়েন ≈ আনুমানিক <b>$${(total * 0.01).toFixed(2)}</b> (কয়েন কেনার দামে) 🎁`;
  };

  // ---- Member search (searches already-loaded DOM, no extra reads) ----
  const memberInput = document.getElementById("npMemberSearch");
  memberInput.addEventListener("input", () => {
    const q = memberInput.value.trim().toLowerCase();
    const out = document.getElementById("npMemberResults");
    if (!q) { out.innerHTML = '<p class="np-note">নাম লিখলেই অ্যাপে থাকা সদস্য ও গিফটারদের মধ্যে খুঁজে দেখাবে।</p>'; return; }
    const seen = new Set(); const hits = [];
    document.querySelectorAll("#topGiftersList *, .member-card, [class*='member-'], [class*='gifter-']").forEach(el => {
      const t = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (t && t.length <= 80 && t.toLowerCase().includes(q) && !seen.has(t)) { seen.add(t); hits.push(t); }
    });
    out.innerHTML = hits.length
      ? hits.slice(0, 10).map(h => `<p>👤 ${esc(h)}</p>`).join("")
      : '<p class="np-note">এই নামে কাউকে পাওয়া যায়নি — বানান ঠিক করে আবার লিখুন।</p>';
  });

  // ---- Favorite videos list (local) ----
  function renderFavs() {
    const favs = videoIds.filter(id => reactions[id] && reactions[id].fav);
    document.getElementById("npFavList").innerHTML = favs.length
      ? favs.map(id => `<p>⭐ <a href="https://www.tiktok.com/@sumon879371/video/${id}" target="_blank" rel="noopener noreferrer">ভিডিও ${bn(videoIds.indexOf(id) + 1)} দেখুন ›</a></p>`).join("")
      : '<p class="np-note">নিচের ভিডিওতে ⭐ চাপলেই এখানে সেভ থাকবে (এই ডিভাইসে)।</p>';
  }
  renderFavs();

  // ---- Share card (canvas PNG, local) ----
  document.getElementById("npShareCardBtn").onclick = async () => {
    const name = document.getElementById("npShareName").value.trim() || "Rasel Fan's Group";
    const c = document.createElement("canvas"); c.width = 1080; c.height = 1080;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 1080, 1080);
    g.addColorStop(0, "#1a1200"); g.addColorStop(0.55, "#000000"); g.addColorStop(1, "#2a1d00");
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1080);
    x.strokeStyle = "#f5c542"; x.lineWidth = 14; x.strokeRect(36, 36, 1008, 1008);
    x.textAlign = "center"; x.fillStyle = "#f5c542";
    x.font = "900 92px sans-serif"; x.fillText("♛ Raseljoy BD", 540, 300);
    x.fillStyle = "#fff8e6"; x.font = "700 58px sans-serif";
    x.fillText("Rasel Fan's Group ❤️", 540, 420);
    x.font = "800 72px sans-serif"; x.fillStyle = "#ffe08a";
    x.fillText(name.slice(0, 26), 540, 580);
    x.fillStyle = "#fff8e6"; x.font = "600 46px sans-serif";
    x.fillText("🔥 ১৩ জানুয়ারি বিগ PK ম্যাচ", 540, 720);
    x.fillText("সবাইকে আসার দাওয়াত রইল ❤️", 540, 800);
    x.font = "500 34px sans-serif"; x.fillStyle = "#f5c542";
    x.fillText("Editor: Sumon The Legend 👑", 540, 940);
    const blob = await new Promise(r => c.toBlob(r, "image/png"));
    const file = new File([blob], "raseljoy-bd-card.png", { type: "image/png" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: "Raseljoy BD 👑" }); return;
      }
    } catch {}
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "raseljoy-bd-card.png"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };

  // ---- PK live score: one settings doc, listener only on first open ----
  let score = { a: 0, b: 0 }, scoreStarted = false, isSuper = false, currentUser = null;
  function scoreUI() {
    document.getElementById("npScoreA").textContent = bn(score.a || 0);
    document.getElementById("npScoreB").textContent = bn(score.b || 0);
  }
  function startScore() {
    if (scoreStarted) return; scoreStarted = true;
    try {
      const db = getFirestore(getApp());
      onSnapshot(doc(db, "settings", "pkScore"), snap => {
        const d = snap.exists() ? snap.data() : {};
        score = { a: Number(d.a) || 0, b: Number(d.b) || 0 }; scoreUI();
      }, () => {});
    } catch {}
  }
  // Start when the card first becomes visible (New Page opened) — saves reads.
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { startScore(); io.disconnect(); } }, { threshold: 0.05 });
    io.observe(sec.querySelector(".np-pk"));
  } else startScore();
  document.addEventListener("click", e => {
    if (e.target.closest && e.target.closest("#openNewPageBtn")) setTimeout(startScore, 300);
  }, true);

  onAuthStateChanged(getAuth(getApp()), user => {
    currentUser = user;
    isSuper = !!(user && SUPER_EMAILS.includes((user.email || "").toLowerCase()));
    document.getElementById("npScoreAdmin").hidden = !isSuper;
  });
  sec.querySelectorAll("[data-np-score]").forEach(btn => btn.onclick = async () => {
    if (!isSuper) return;
    const k = btn.dataset.npScore;
    const next = { ...score };
    if (k === "a+") next.a++; else if (k === "a-") next.a = Math.max(0, next.a - 1);
    else if (k === "b+") next.b++; else if (k === "b-") next.b = Math.max(0, next.b - 1);
    else if (k === "reset") { next.a = 0; next.b = 0; }
    btn.disabled = true;
    try {
      const db = getFirestore(getApp());
      await setDoc(doc(db, "settings", "pkScore"), { ...next, updatedAt: Date.now(), by: currentUser?.email || "" }, { merge: true });
      score = next; scoreUI();
    } catch (err) { alert("স্কোর আপডেট করা যায়নি: " + err.message); }
    btn.disabled = false;
  });
  scoreUI();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
else build();
