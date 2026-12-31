/* ==========================================================================
   Medusa Tracker · js/storage.js
   Salvataggio dei dati, in tre modi:
   - "cloud": account Medusa (Supabase). I dati stanno anche sul telefono,
     così l'app funziona offline; le modifiche partono appena c'è rete.
   - "db":    dentro Claude, nel tuo account Claude.
   - "local": solo su questo dispositivo (prima del login, o se manca tutto il resto).
   I file JS condividono le stesse variabili globali: vanno caricati
   nell'ordine indicato in index.html.
   ========================================================================== */
"use strict";

/* ---------- solo dispositivo (e dati di prima del login) ---------- */
function lsLoad(){try{return JSON.parse(localStorage.getItem(LS_KEY)||"[]").map(norm);}catch(e){return [];}}
// Salva gli abbonamenti sul dispositivo (modalità senza account).
function lsSave(){try{localStorage.setItem(LS_KEY,JSON.stringify(subs));}catch(e){}}
// Mostra (o toglie, con testo vuoto) un avviso in cima alla Home.
function banner(t){const b=$("banner");b.replaceChildren();if(t){const d=document.createElement("div");d.className="banner";d.textContent=t;b.appendChild(d);}}
// Scrive la nota sui dati in fondo alle Impostazioni.
function setSync(t){$("syncNote").textContent="Dati: "+t.toLowerCase()+".";}

/* ---------- copia sul telefono dei dati dell'account ----------
   store = { subs:[…], dirty:{id:1} da inviare, gone:{id:quando} eliminati da inviare, last:ultima sincronizzazione } */
let store=null;
const storeKey=uid=>"medusa.u."+uid;
// Legge la copia sul telefono dei dati dell'utente (abbonamenti, modifiche da inviare, profilo).
function storeLoad(uid){let s=null;try{s=JSON.parse(localStorage.getItem(storeKey(uid))||"null");}catch(e){}
  s=s&&typeof s==="object"?s:{};
  const pf=s.profile&&typeof s.profile==="object"?s.profile:{};
  return {subs:Array.isArray(s.subs)?s.subs.map(norm):[],dirty:s.dirty||{},gone:s.gone||{},last:s.last||0,
    profile:{name:String(pf.name||""),avatar:String(pf.avatar||""),updated:pf.updated||0,dirty:!!pf.dirty}};}
// Salva la copia sul telefono dei dati dell'utente.
function storeSave(){if(!store||!cloudUser)return;try{localStorage.setItem(storeKey(cloudUser.id),JSON.stringify(store));}catch(e){}}

/* ---------- salva / elimina: uguali per tutte le modalità ---------- */
async function save(s){
  s=Object.assign({},s,{updated:Date.now()});
  const i=subs.findIndex(x=>x.id===s.id); if(i>=0)subs[i]=s; else subs.push(s); render();
  if(mode==="cloud"){store.subs=subs;store.dirty[s.id]=1;delete store.gone[s.id];storeSave();scheduleSync();}
  else if(mode==="db"){try{await col.doc(s.id).set(s);}catch(e){banner("Salvataggio non riuscito: controlla la connessione e riprova.");}}
  else lsSave();
}
// Elimina un abbonamento (nell'account resta un segnaposto, così sparisce anche dagli altri dispositivi).
async function remove(id){
  subs=subs.filter(x=>x.id!==id); render();
  if(mode==="cloud"){store.subs=subs;store.gone[id]=Date.now();store.dirty[id]=1;storeSave();scheduleSync();}
  else if(mode==="db"){try{await col.doc(id).delete();}catch(e){banner("Eliminazione non riuscita: riprova.");}}
  else lsSave();
}

/* ---------- sincronizzazione con l'account (vince la modifica più recente) ---------- */
let syncing=false, syncAgain=false, syncT=null;
// Programma una sincronizzazione tra poco (più modifiche ravvicinate partono insieme).
function scheduleSync(ms){clearTimeout(syncT);syncT=setTimeout(syncNow,ms==null?700:ms);}
// Sincronizza adesso: scarica i dati dell'account, li unisce con quelli del telefono, invia le modifiche.
async function syncNow(){
  if(mode!=="cloud"||!sb||!cloudUser) return;
  if(syncing){syncAgain=true;return;}
  if(navigator.onLine===false){setCloudState("offline");return;}
  syncing=true; setCloudState("sync");
  try{
    const {data,error}=await sb.from("subscriptions").select("id,data,updated,deleted");
    if(error) throw error;
    if(mode!=="cloud") return;
    // unisce quello che c'è nell'account con quello che c'è sul telefono
    const remote=new Map((data||[]).map(r=>[r.id,r])), local=new Map(store.subs.map(s=>[s.id,s]));
    for(const r of remote.values()){
      const lu=local.has(r.id)?(local.get(r.id).updated||0):(store.gone[r.id]||0);
      if(store.dirty[r.id]&&lu>=(r.updated||0)) continue;          // la modifica sul telefono è più recente
      if(r.deleted) local.delete(r.id); else local.set(r.id,norm(Object.assign({},r.data,{id:r.id,updated:r.updated})));
      delete store.dirty[r.id]; delete store.gone[r.id];
    }
    for(const id of local.keys()) if(!remote.has(id)) store.dirty[id]=1;   // mai inviati prima
    store.subs=[...local.values()]; subs=store.subs; storeSave(); render();
    // invia le modifiche fatte sul telefono
    const push=[];
    for(const id of Object.keys(store.dirty)){
      const s=local.get(id);
      if(s) push.push({user_id:cloudUser.id,id,data:s,updated:s.updated||Date.now(),deleted:false});
      else if(store.gone[id]) push.push({user_id:cloudUser.id,id,data:{},updated:store.gone[id],deleted:true});
      else delete store.dirty[id];
    }
    if(push.length){
      const {error:e2}=await sb.from("subscriptions").upsert(push,{onConflict:"user_id,id"});
      if(e2) throw e2;
      // toglie dalla lista solo ciò che non è stato modificato di nuovo nel frattempo
      for(const p of push){
        const cur=store.subs.find(x=>x.id===p.id);
        if(p.deleted?(!cur&&store.gone[p.id]===p.updated):(cur&&cur.updated===p.updated)){delete store.dirty[p.id];delete store.gone[p.id];}
      }
    }
    store.last=Date.now(); storeSave(); setCloudState("ok");
    syncProfile();
  }catch(e){
    setCloudState(navigator.onLine===false?"offline":"error");
    if(e&&(e.status===401||/jwt|token/i.test(e.message||""))) sb.auth.refreshSession().catch(()=>{});
  }finally{
    syncing=false; if(syncAgain){syncAgain=false;scheduleSync(300);}
  }
}
/* profilo (nome e foto): stessa regola, vince la modifica più recente.
   Se la tabella non c'è ancora (schema.sql non rieseguito) non blocca il resto. */
let profileMissing=false;
// Sincronizza nome e foto del profilo.
async function syncProfile(){
  if(!sb||!cloudUser||!store) return;
  const p=store.profile;
  try{
    const {data,error}=await sb.from("profiles").select("name,avatar,updated").maybeSingle();
    if(error) throw error;
    profileMissing=false;
    if(data&&(data.updated||0)>(p.updated||0)&&!p.dirty){store.profile={name:data.name||"",avatar:data.avatar||"",updated:data.updated||0,dirty:false};storeSave();renderAccount();return;}
    if(p.dirty||(!data&&(p.name||p.avatar))){
      const {error:e2}=await sb.from("profiles").upsert({user_id:cloudUser.id,name:p.name,avatar:p.avatar,updated:p.updated||Date.now()},{onConflict:"user_id"});
      if(e2) throw e2;
      if(store.profile===p) {p.dirty=false;storeSave();}
    }
  }catch(e){profileMissing=/relation|does not exist|schema cache|42P01|PGRST205/i.test((e&&(e.message||e.code))||"");}
}
// Quante modifiche aspettano ancora di essere inviate all'account.
const pendingCount=()=>store?Object.keys(store.dirty).length:0;

/* ---------- avvio ---------- */
function docsFrom(snap){const arr=snap&&snap.docs?snap.docs:(Array.isArray(snap)?snap:[]);
  return arr.map(d=>{const data=typeof d.data==="function"?d.data():(d.data||d);return norm(Object.assign({},data,{id:d.id||data.id}));});}
// Avvio dei dati: fuori da Claude usa l'account Medusa, dentro Claude l'account Claude.
async function initData(){
  // fuori da Claude: account Medusa
  if(!window.claude||!window.claude.use){
    try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist();}catch(e){}
    cloudStart(); return;
  }
  // dentro Claude: account Claude
  subs=lsLoad(); render(); setSync("Salvati su questo dispositivo");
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
