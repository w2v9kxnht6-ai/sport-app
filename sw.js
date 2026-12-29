// Offline-Modus ist abgeschaltet (Entscheidung Tobias, 29.12.2026). Diese Datei räumt alte Installationen auf:
// löscht die Zwischenspeicher und meldet sich selbst ab. Danach lädt die App immer live.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys())await caches.delete(k);
  await self.registration.unregister();
  for(const c of await self.clients.matchAll())c.navigate(c.url);
})())});
