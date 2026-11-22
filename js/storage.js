/* ==========================================================================
   Tracker abbonamenti Medusa · js/storage.js
   Salvataggio: nel tuo account Claude (database) o, in mancanza, nel browser
   I file JS condividono le stesse variabili globali: vanno caricati
   nell'ordine indicato in index.html.
   ========================================================================== */
"use strict";

/* ================= salvataggio ================= */
function lsLoad(){try{return JSON.parse(localStorage.getItem(LS_KEY)||"[]").map(norm);}catch(e){return [];}}
function lsSave(){try{localStorage.setItem(LS_KEY,JSON.stringify(subs));}catch(e){}}
function banner(t){const b=$("banner");b.replaceChildren();if(t){const d=document.createElement("div");d.className="banner";d.textContent=t;b.appendChild(d);}}
function setSync(t){$("syncNote").textContent="Dati: "+t.toLowerCase()+".";}
async function save(s){
  const i=subs.findIndex(x=>x.id===s.id); if(i>=0)subs[i]=s; else subs.push(s); render();
  if(mode==="db"){try{await col.doc(s.id).set(s);}catch(e){banner("Salvataggio non riuscito: controlla la connessione e riprova.");}} else lsSave();
}
async function remove(id){
  subs=subs.filter(x=>x.id!==id); render();
  if(mode==="db"){try{await col.doc(id).delete();}catch(e){banner("Eliminazione non riuscita: riprova.");}} else lsSave();
}
function docsFrom(snap){const arr=snap&&snap.docs?snap.docs:(Array.isArray(snap)?snap:[]);
  return arr.map(d=>{const data=typeof d.data==="function"?d.data():(d.data||d);return norm(Object.assign({},data,{id:d.id||data.id}));});}
async function initData(){
  subs=lsLoad(); render(); setSync("Salvati su questo dispositivo");
  // versione indipendente: i dati restano su questo dispositivo; chiede al browser di non cancellarli
  if(!window.claude||!window.claude.use){try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist();}catch(e){}return;}
  try{
    const db=await window.claude.use("db"), user=await window.claude.use("user");
    if(!db||!user){banner("Accedi a Claude per sincronizzare i dati. Per ora restano in questo browser.");return;}
    const uid=await user.id(); col=db.collection("data/users/"+uid);
    col.onSnapshot(snap=>{
      const remote=docsFrom(snap);
      if(mode!=="db"){mode="db";const ids=new Set(remote.map(r=>r.id));const local=lsLoad().filter(l=>!ids.has(l.id));
        local.forEach(l=>col.doc(l.id).set(l).catch(()=>{}));subs=remote.concat(local);} else subs=remote;
      setSync("Sincronizzati con il tuo account Claude"); banner(""); render();
    },()=>banner("Sincronizzazione non disponibile: i dati restano in questo browser."));
  }catch(e){banner("Sincronizzazione non disponibile: i dati restano in questo browser.");}
}
