// Guarda o app no celular para abrir na hora, mesmo sem internet na academia.
// Abre direto do que está guardado (rápido, sem esperar a rede) e, ao mesmo tempo,
// busca a versão nova em segundo plano. Quando sai versão nova deste arquivo,
// o app recarrega sozinho uma vez.
const CACHE = "treino-v21";
const FILES = ["./", "index.html", "firebase-config.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "splash-vazio.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => fetch(f, { cache: "no-store" }).then(r => c.put(f, r)))))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  const sameOrigin = u.origin === location.origin;
  const staticLib = u.hostname === "www.gstatic.com" || u.hostname === "fonts.gstatic.com" || u.hostname === "fonts.googleapis.com";
  if (!sameOrigin && !staticLib) return; // dados do Firebase passam direto
  if (sameOrigin && u.pathname.endsWith("/sw.js")) return;
  const key = sameOrigin && e.request.mode === "navigate" ? "./" : e.request;
  const fresh = (sameOrigin ? fetch(u.href, { cache: "no-store" }) : fetch(e.request))
    .then(r => { if (r.ok || r.type === "opaque") { const copy = r.clone(); caches.open(CACHE).then(c => c.put(key, copy)); } return r; });
  e.respondWith(caches.match(key).then(hit => {
    if (hit) { e.waitUntil(fresh.catch(() => {})); return hit; } // abre na hora; atualiza por trás
    return fresh.catch(() => caches.match("./"));
  }));
});
