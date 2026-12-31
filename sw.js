/* ==========================================================================
   Tracker abbonamenti · sw.js
   Service worker: salva i file dell'app sul telefono, così si apre anche offline.
   Quando modifichi un file dell'app, aumenta VERSION per far scaricare la nuova versione.
   ========================================================================== */
const VERSION="v11";
const CACHE="abbonamenti-"+VERSION;
const FILES=["./", "index.html", "manifest.webmanifest", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "css/base.css", "css/lists.css", "css/tabbar.css", "css/calendar.css", "css/settings.css", "css/sheets.css", "css/ios.css", "css/auth.css", "js/icons.js", "js/config.js", "js/state.js", "js/i18n.js", "js/theme.js", "js/dates.js", "js/ui.js", "js/detail.js", "js/render.js", "js/medusa.js", "js/seabed.js", "js/loop.js", "js/calendar.js", "js/settings.js", "js/tabs.js", "js/storage.js", "js/auth.js", "js/editor.js", "js/main.js"];

// installazione: salva tutti i file dell'app
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});

// attivazione: elimina le versioni vecchie
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});

// richieste: prima la rete (per avere sempre l'ultima versione), se manca la connessione usa la copia salvata.
// Il font delle icone di Google e la libreria dell'account vengono salvati la prima volta che vengono scaricati.
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET") return;
  // l'account (Supabase) passa sempre dalla rete: mai copie vecchie dei dati
  const u=new URL(e.request.url);
  const mine=u.origin===self.location.origin, lib=/(^|\.)(jsdelivr\.net|googleapis\.com|gstatic\.com)$/.test(u.hostname);
  if(!mine&&!lib) return;
  e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{});return r;})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("index.html"))));
});
