// Mode hors ligne du cockpit ExpedAssist : met en cache ses propres fichiers.
// (Maluma a son propre service worker dans /maluma/.) Version : changer pour forcer une mise à jour.
const CACHE = "expedassist-v1";
const FILES = ["./", "index.html", "style.css", "app.js", "data.js", "admin.html", "admin.css", "admin.js",
  "img/hero.jpg", "img/desert.jpg", "img/map.jpg", "img/storm.jpg", "img/rover.png", "img/body.png", "maluma/embed.js", "maluma/index.html", "maluma/style.css", "maluma/i18n.js", "maluma/engine.js", "maluma/app.js", "maluma/kb.json", "maluma/icon.svg"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;   // autres hôtes (Firebase, polices) : réseau normal
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
