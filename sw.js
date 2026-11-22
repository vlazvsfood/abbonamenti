/* ==========================================================================
   Tracker abbonamenti · sw.js
   Service worker: salva i file dell'app sul telefono, così si apre anche offline.
   Quando modifichi un file dell'app, aumenta VERSION per far scaricare la nuova versione.
   ========================================================================== */
const VERSION="v2";
const CACHE="abbonamenti-"+VERSION;
const FILES=["./", "index.html", "manifest.webmanifest", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "css/base.css", "css/lists.css", "css/tabbar.css", "css/calendar.css", "css/settings.css", "css/sheets.css", "js/icons.js", "js/config.js", "js/state.js", "js/i18n.js", "js/theme.js", "js/dates.js", "js/ui.js", "js/detail.js", "js/render.js", "js/medusa.js", "js/seabed.js", "js/loop.js", "js/calendar.js", "js/settings.js", "js/tabs.js", "js/storage.js", "js/editor.js", "js/backup.js", "js/main.js"];

// installazione: salva tutti i file dell'app
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});

// attivazione: elimina le versioni vecchie
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});

// richieste: prima la rete (per avere sempre l'ultima versione), se manca la connessione usa la copia salvata.
// Il font delle icone di Google viene salvato la prima volta che viene scaricato.
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET") return;
  e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{});return r;})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("index.html"))));
});
