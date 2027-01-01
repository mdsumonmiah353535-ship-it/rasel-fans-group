import { getApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, addDoc, deleteDoc, doc, getDoc, onSnapshot, query, orderBy, limit, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let user = null, role = "member", unsub = null, sending = false;

function build() {
  if (document.getElementById("chatRoom")) return;
  const sec = document.createElement("section");
  sec.id = "chatRoom"; sec.className = "chat-room"; sec.setAttribute("aria-label", "Chat Room");
  sec.innerHTML = `<h2>💬 চ্যাট রুম</h2><p class="chat-sub">Rasel Fan's Group-এর সবাই এখানে কথা বলুন ❤️ ভদ্রভাবে মেসেজ করুন।</p>
    <div id="chatMessages" class="chat-messages" aria-live="polite"><p class="chat-empty">লোড হচ্ছে…</p></div>
    <form id="chatForm" class="chat-form">
      <input id="chatInput" maxlength="500" placeholder="মেসেজ লিখুন…" autocomplete="off" aria-label="মেসেজ লিখুন">
      <button id="chatSend" type="submit">পাঠান ➤</button>
    </form>
    <p id="chatHint" class="chat-hint">মেসেজ পাঠাতে Google দিয়ে লগইন করুন।</p>`;
  const auth = document.getElementById("authPanel");
  auth ? auth.before(sec) : document.querySelector("main.app")?.appendChild(sec);
  document.getElementById("chatForm").addEventListener("submit", send);
}
async function send(e) {
  e.preventDefault();
  const input = document.getElementById("chatInput"), text = input.value.trim();
  if (!text || sending) return;
  if (!user) { document.getElementById("chatHint").textContent = "আগে নিচে Google দিয়ে লগইন করুন, তারপর মেসেজ পাঠান।"; return; }
  sending = true;
  try {
    await addDoc(collection(getFirestore(getApp()), "chatMessages"), {
      uid: user.uid, name: (((window.RaselSub&&window.RaselSub.has&&window.RaselSub.has())?"👑 VIP ":"")+(role==="superAdmin"?"👑 Super Admin":role==="folderAdmin"?"🛡️ Admin":"❤️ সদস্য")+" — "+(user.displayName || "সদস্য")).slice(0, 80),
      photo: user.photoURL || "", text: text.slice(0, 500), createdAt: serverTimestamp()
    });
    input.value = "";
  } catch (err) {
    document.getElementById("chatHint").textContent = "মেসেজ পাঠানো যায়নি: " + err.message;
  } finally { sending = false; }
}
function render(docs) {
  const box = document.getElementById("chatMessages"); if (!box) return;
  const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 120;
  if (!docs.length) { box.innerHTML = `<p class="chat-empty">এখনো কোনো মেসেজ নেই — প্রথম মেসেজটা আপনিই দিন ❤️</p>`; return; }
  box.innerHTML = docs.map(d => {
    const m = d.data(), mine = user && m.uid === user.uid, canDelete = mine || role === "superAdmin";
    const t = m.createdAt?.toDate ? m.createdAt.toDate().toLocaleString("bn-BD", {day:"numeric",month:"short",hour:"numeric",minute:"2-digit"}) : "";
    return `<article class="chat-msg${mine ? " mine" : ""}">
      <img src="${esc(m.photo || "logo.jpg")}" alt="" loading="lazy" onerror="this.src='logo.jpg'">
      <div class="chat-bubble"><b>${esc(m.name || "সদস্য")}</b>
      <p>${esc(m.text)}</p><small>${esc(t)}</small></div>
      ${canDelete ? `<button class="chat-del" data-del="${esc(d.id)}" title="মেসেজ মুছুন" aria-label="মেসেজ মুছুন">🗑</button>` : ""}
    </article>`;
  }).join("");
  box.querySelectorAll("[data-del]").forEach(b => b.onclick = async () => {
    if (!confirm("এই মেসেজটা মুছে ফেলবেন?")) return;
    try { await deleteDoc(doc(getFirestore(getApp()), "chatMessages", b.dataset.del)); }
    catch (err) { alert("মোছা যায়নি: " + err.message); }
  });
  if (nearBottom) box.scrollTop = box.scrollHeight;
}
function subscribe() {
  if (unsub) unsub();
  const box = document.getElementById("chatMessages");
  if (!user) { box.innerHTML = `<p class="chat-empty">চ্যাট দেখতে ও মেসেজ পাঠাতে Google দিয়ে লগইন করুন।</p>`; return; }
  const q = query(collection(getFirestore(getApp()), "chatMessages"), orderBy("createdAt", "desc"), limit(100));
  unsub = onSnapshot(q, snap => render([...snap.docs].reverse()), err => {
    box.innerHTML = `<p class="chat-empty">চ্যাট লোড হয়নি: ${esc(err.message)}</p>`;
  });
}
build();
onAuthStateChanged(getAuth(getApp()), async u => {
  user = u; role = "member";
  if (u) {
    try { const s = await getDoc(doc(getFirestore(getApp()), "users", u.uid)); role = s.data()?.role || "member"; } catch {}
  }
  const hint = document.getElementById("chatHint");
  if (hint) hint.textContent = u
    ? (role === "superAdmin" ? "👑 Super Admin: আপনি যেকোনো মেসেজ মুছতে পারবেন (মডারেশন)।" : "ভদ্রভাবে মেসেজ করুন ❤️ নিজের মেসেজ নিজে মুছতে পারবেন।")
    : "মেসেজ পাঠাতে Google দিয়ে লগইন করুন।";
  subscribe();
});
