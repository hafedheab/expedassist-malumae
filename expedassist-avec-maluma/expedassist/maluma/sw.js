const VERSION = "design-2026-12-04d";
const CACHE = "frugal-" + VERSION;
const FILES = ["./", "index.html", "style.css", "i18n.js", "engine.js", "app.js", "llm.js", "kb.json", "manifest.json", "icon.svg", "icon-192.png", "icon-512.png", "embed.js", "art/dunes.jpg", "art/medkit.jpg", "art/soap.jpg", "art/water.jpg", "art/field.jpg", "art/camel.svg", "art/tree.jpg", "art/books.svg", "art/phone.svg", "art/shield.svg", "art/coins.svg", "art/oasis.jpg", "art/camp.jpg"];
// Bibliothèque WebLLM (mode IA) : mise en cache à la 1re utilisation pour un usage ensuite hors ligne.
// Les poids du modèle, eux, sont mis en cache par WebLLM lui-même ; on ne les intercepte pas.
const LIB_HOSTS = ["esm.run", "cdn.jsdelivr.net"];

self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("frugal-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  if (url.origin === location.origin) {                     // application : cache d'abord (hors ligne), mise à jour en arrière-plan si réseau
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(req, { ignoreSearch: true });   // ?embed=1&theme=… : même fichier
      const net = fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => null);
      return hit || (await net) || Response.error();
    }));
  } else if (LIB_HOSTS.includes(url.hostname)) {            // librairie IA : cache d'abord, puis réseau + mémorisation
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(req); if (hit) return hit;
      const res = await fetch(req); if (res.ok) c.put(req, res.clone()); return res;
    }));
  }                                                          // autres hôtes (poids du modèle) : non interceptés
});
