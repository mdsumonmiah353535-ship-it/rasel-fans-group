// Raseljoy BD service worker — SUPER FAST (2027-01-01)
// Static files (JS/CSS/images/feed videos): cache-first + background
// revalidate, so repeat opens and clicks are instant with no network wait.
// Page/navigation: network-first so members always get the newest app,
// falling back to cache when offline. Cross-origin (Firebase/TikTok/etc.)
// is never touched.
const CACHE_NAME = "raseljoy-bd-shell-v127";
const APP_SHELL = [
  "./", "./index.html", "./style.css", "./app.js", "./member-data.js", "./firebase-config.js",
  "./logo.svg", "./banner.jpg", "./group-logo.jpg", "./manifest.webmanifest?v=37", "./icons/app-icon.svg", "./enhancements.css?v=20261212-2", "./enhancements.js", "./royal-theme.css?v=1", "./community-hub.js", "./community-hub.css?v=1", "./pro-features.css?v=1", "./pro-features.js?v=4", "./pk-match.css?v=1", "./pk-match.js?v=2", "./pro-theme.css?v=2", "./mega-features.css?v=1", "./mega-features.js?v=1", "./chat-room.css?v=1", "./chat-room.js?v=3", "./notifications.css?v=2", "./notifications.js?v=2", "./pages.css?v=3", "./pages.js?v=1", "./sidebar.css?v=3", "./sidebar.js?v=9", "./profile.css?v=1", "./profile.js?v=2", "./admin-stats.css?v=1", "./admin-stats.js?v=1", "./royal-plus.css?v=9", "./royal-plus.js?v=12", "./newpage-plus.css?v=1", "./newpage-plus.js?v=1", "./modern.css?v=2", "./modern.js?v=2", "./editor.css?v=2", "./editor.js?v=6", "./capcut-editor.js?v=2", "./editor-home.js?v=8", "./bg-remove.js?v=3", "./levelup-poster.js?v=3", "./congrats-poster.js?v=3", "./subscription.js?v=10", "./vip-tools.js?v=1", "./cover-maker.js?v=1", "./badge.js?v=1", "./muse-button.js?v=9", "./member-tools.css?v=1", "./member-tools.js?v=1", "./community-batch.css?v=1", "./community-batch.js?v=4", "./cinematic.css?v=1"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache =>
    Promise.allSettled(APP_SHELL.map(url => cache.add(url)))
  ));
  self.skipWaiting();
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))
  ));
  self.clients.claim();
});
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.headers.has("range")) return;
  const isPage = req.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith("/index.html");
  if (isPage) {
    event.respondWith(
      fetch(req).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
        }
        return response;
      }).catch(() => caches.match(req).then(hit => hit || caches.match("./index.html")))
    );
    return;
  }
  event.respondWith(
    caches.match(req).then(hit => {
      const refresh = fetch(req).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
        }
        return response;
      }).catch(() => hit);
      return hit || refresh;
    })
  );
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "./";
  event.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) { if ("focus" in c) return c.focus(); }
    return clients.openWindow(url);
  }));
});
