/* ==========================================================================
   Medusa Tracker · js/auth.js
   Account Medusa (Supabase): accesso, registrazione, password dimenticata,
   nuova password, esci, elimina account, trasferimento dei dati di prima del login.
   I file JS condividono le stesse variabili globali: vanno caricati
   nell'ordine indicato in index.html.
   ========================================================================== */
"use strict";

// sb = collegamento a Supabase; cloudUser = utente collegato; authMode = schermata di accesso mostrata;
// recovering = true se si è arrivati dal link "password dimenticata".
let sb=null, cloudUser=null, authMode="in", recovering=false;
// Nome con cui Supabase salva la sessione sul dispositivo.
const SB_TOKEN_KEY="sb-"+(SB_URL.match(/https:\/\/([^.]+)\./)||[,"x"])[1]+"-auth-token";

/* utente salvato sul telefono: permette di aprire l'app anche senza rete */
function storedUser(){try{const t=JSON.parse(localStorage.getItem(SB_TOKEN_KEY)||"null");const u=t&&(t.user||(t.currentSession&&t.currentSession.user));return u&&u.id?u:null;}catch(e){return null;}}

/* ---------- avvio ---------- */
function cloudStart(){
  recovering=/type=recovery/.test(location.hash)||/type=recovery/.test(location.search);
  const known=storedUser();
  if(known) enterApp(known); else {subs=[];render();showAuth("in");}
  // link delle email scaduto o già usato
  const q=new URLSearchParams((location.hash||"").replace(/^#/,"")+"&"+(location.search||"").replace(/^\?/,""));
  if(q.get("error")||q.get("error_code")){recovering=false;showAuth("in");
    authMsg(/expired/i.test(q.get("error_code")||q.get("error_description")||"")?"Il link è scaduto: richiedine uno nuovo.":"Il link non è valido o è già stato usato.");
    try{history.replaceState(null,"",location.origin+location.pathname);}catch(e){}}
  if(!window.supabase||!window.supabase.createClient){       // libreria non scaricata (offline al primo avvio)
    if(known) setCloudState("offline"); else authMsg("Serve la connessione a internet per accedere la prima volta.");
    return;
  }
  sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  sb.auth.onAuthStateChange((ev,session)=>{
    if(ev==="PASSWORD_RECOVERY"){recovering=true;showAuth("newpw");return;}
    if(session&&session.user){
      if(!cloudUser||cloudUser.id!==session.user.id) enterApp(session.user);
      else {cloudUser=session.user;renderAccount();}
      if(ev==="SIGNED_IN"||ev==="INITIAL_SESSION") scheduleSync(50);
    } else if(ev==="SIGNED_OUT"&&cloudUser) leaveApp();
  });
  sb.auth.getSession().then(({data})=>{
    const s=data&&data.session;
    if(recovering){showAuth("newpw");return;}
    if(s) {if(!cloudUser||cloudUser.id!==s.user.id) enterApp(s.user); scheduleSync(50);}
    else if(known&&navigator.onLine!==false) leaveApp();      // sessione scaduta: si rientra
  }).catch(()=>{});
  // si risincronizza quando torna la rete, quando riapri l'app e ogni due minuti
  window.addEventListener("online",()=>scheduleSync(200));
  window.addEventListener("offline",()=>setCloudState("offline"));
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")scheduleSync(200);});
  setInterval(()=>{if(document.visibilityState==="visible")syncNow();},120000);
}

// Entra nell'app con l'utente indicato: carica la copia locale dei suoi dati e nasconde l'accesso.
function enterApp(user){
  cloudUser=user; mode="cloud"; store=storeLoad(user.id); subs=store.subs; render();
  if(!recovering) hideAuth();
  renderAccount(); setSync("Sincronizzati con il tuo account");
  offerLegacy();
}
// Esce: svuota l'app e torna alla schermata di accesso.
function leaveApp(){
  cloudUser=null; store=null; mode="local"; subs=[]; render(); renderAccount(); showAuth("in");
}

/* dati salvati sul telefono prima che esistesse il login */
function offerLegacy(){
  const old=lsLoad(); if(!old.length||!store) return;
  const fresh=old.filter(o=>!store.subs.some(s=>s.id===o.id));
  if(!fresh.length){try{localStorage.removeItem(LS_KEY);}catch(e){}return;}
  setTimeout(()=>confirmAlert("Aggiungere i dati di questo dispositivo?",
    fresh.length===1?"Su questo dispositivo c'è 1 abbonamento salvato prima dell'accesso. Vuoi aggiungerlo al tuo account?":"Su questo dispositivo ci sono "+fresh.length+" abbonamenti salvati prima dell'accesso. Vuoi aggiungerli al tuo account?",
    "Aggiungi",()=>{const now=Date.now();
      fresh.forEach(o=>{const s=Object.assign({},o,{updated:now});store.subs.push(s);store.dirty[s.id]=1;});
      subs=store.subs; storeSave(); render(); try{localStorage.removeItem(LS_KEY);}catch(e){}
      toast(fresh.length===1?"1 abbonamento aggiunto":fresh.length+" abbonamenti aggiunti"); syncNow();}),600);
}

/* ---------- stato della sincronizzazione (Impostazioni → Account) ---------- */
let cloudState="ok";
// Scrive lo stato della sincronizzazione sotto il nome in Impostazioni → Account.
function setCloudState(s){cloudState=s;const el=$("accSync");if(!el)return;
  const n=pendingCount();
  el.textContent=s==="sync"?"Sincronizzazione…":s==="offline"?(n?"Offline · le modifiche partiranno con la rete":"Offline"):s==="error"?"Sincronizzazione non riuscita · riprova più tardi":"Sincronizzato";
  el.classList.toggle("warn",s==="error");}
// Disegna il gruppo Account: foto (o iniziale), nome (o email), stato.
function renderAccount(){
  const has=!!cloudUser; $("accGroup").hidden=!has; $("accLabel").hidden=!has;
  if(!has) return;
  const em=cloudUser.email||"", pf=(store&&store.profile)||{};
  $("accEmail").textContent=pf.name||em;            // il nome, se c'è, prende il posto dell'email
  paintAvatar($("accAv"),pf.avatar,pf.name||em);
  setCloudState(cloudState);
}

/* ---------- schermata di accesso ---------- */
function showAuth(m){
  authMode=m; const A=$("auth"); A.hidden=false; document.documentElement.classList.add("auth-on");
  const T={
    in:   ["Accedi per ritrovare i tuoi abbonamenti su ogni dispositivo.","Accedi"],
    up:   ["Crea il tuo account: bastano email e password.","Crea account"],
    forgot:["Scrivi la tua email: ti mandiamo un link per scegliere una nuova password.","Invia link"],
    newpw:["Scegli la nuova password per il tuo account.","Salva password"],
    sent: ["",""]
  }[m];
  $("auSub").textContent=T[0]; $("auGo").textContent=T[1];
  $("auForm").hidden=m==="sent"; $("auSent").hidden=m!=="sent";
  $("auEmail").hidden=m==="newpw"; $("auPwRow").hidden=m==="forgot";
  $("auPw").autocomplete=m==="in"?"current-password":"new-password";
  $("auPw").placeholder=m==="newpw"?"Nuova password":"Password";
  $("auHint").hidden=!(m==="up"||m==="newpw");
  $("auForgot").hidden=m!=="in";
  $("auSwitchRow").hidden=m==="newpw"||m==="sent";
  $("auSwTxt").textContent=m==="in"?"Non hai un account?":m==="up"?"Hai già un account?":"";
  $("auSwitch").textContent=m==="in"?"Registrati":"Torna all'accesso";
  authMsg(""); $("auGo").disabled=false;
  if($("auPw").type!=="password") toggleEye();
  if(window.matchMedia&&matchMedia("(pointer:fine)").matches) setTimeout(()=>{(m==="newpw"?$("auPw"):$("auEmail")).focus();},80);
}
// Nasconde la schermata di accesso con una dissolvenza.
function hideAuth(){const A=$("auth");if(A.hidden)return;A.classList.add("leaving");document.documentElement.classList.remove("auth-on");
  requestAnimationFrame(()=>{sizeGlobe();placeAllThumbs();});
  setTimeout(()=>{A.hidden=true;A.classList.remove("leaving");},reduce?0:420);
  $("auPw").value="";}
// Mostra un messaggio nella schermata di accesso (rosso, o verde se ok) con eventuale dettaglio tecnico.
function authMsg(t,ok,detail){const m=$("auMsg");m.textContent=t;m.hidden=!t;m.classList.toggle("ok",!!ok);
  if(detail){const d=document.createElement("small");d.className="auth-detail";d.setAttribute("translate","no");d.textContent=detail;m.appendChild(d);}}
// dettaglio tecnico dell'errore (serve a capire cosa è successo)
function errDetail(e){if(!e)return "";const p=[e.code||e.error_code,e.status,e.message||e.error_description||e.msg].filter(Boolean);return p.length?"Dettaglio: "+p.join(" · "):"";}
// Traduce gli errori di Supabase in messaggi chiari in italiano.
function authErr(e){
  const s=((e&&(e.message||e.error_description||e.msg))||"")+" "+((e&&e.code)||"");
  if(/invalid login credentials|invalid_credentials/i.test(s)) return "Email o password non corretti.";
  if(/email not confirmed|email_not_confirmed/i.test(s)) return "Prima conferma l'email: apri il link che ti abbiamo mandato.";
  if(/already registered|user_already_exists|already been registered/i.test(s)) return "Esiste già un account con questa email.";
  if(/password.*(at least|characters|weak)|weak_password/i.test(s)) return "La password deve avere almeno 8 caratteri.";
  if(/same.*password|same_password/i.test(s)) return "La nuova password deve essere diversa da quella vecchia.";
  if(/rate limit|security purposes|over_email_send_rate_limit|too many/i.test(s)) return "Troppi tentativi: riprova tra qualche minuto.";
  if(/invalid.*email|email_address_invalid|validate email/i.test(s)) return "Questa email non sembra valida.";
  if(/error sending|confirmation email|not authorized|smtp/i.test(s)) return "Non riesco a mandare l'email di conferma. In Supabase spegni “Confirm email” (Authentication → Sign In / Providers → Email).";
  if(/email.*(signups|logins|provider).*disabled|email_provider_disabled|provider is not enabled/i.test(s)) return "In Supabase è spento l'accesso con email: riattiva il provider “Email” (lascia spenta solo “Confirm email”).";
  if(/signups? not allowed|signup_disabled|signups are disabled/i.test(s)) return "Le registrazioni sono chiuse. In Supabase attiva “Allow new users to sign up”.";
  if(/invalid api key|no api key|apikey/i.test(s)) return "La chiave del progetto non è valida: controlla SB_KEY in js/config.js.";
  if(/database error/i.test(s)) return "Il database ha rifiutato la registrazione: controlla di aver eseguito schema.sql.";
  if(/fetch|network|load failed|offline/i.test(s)||navigator.onLine===false) return "Nessuna connessione a internet.";
  return "Qualcosa non ha funzionato. Riprova.";
}
// Indirizzo dell'app (dove portano i link delle email).
const appUrl=()=>location.origin+location.pathname;

$("auForm").addEventListener("submit",async e=>{
  e.preventDefault(); if(!sb){authMsg("Serve la connessione a internet.");return;}
  const email=$("auEmail").value.trim().toLowerCase(), pw=$("auPw").value;
  if(authMode!=="newpw"&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){authMsg("Scrivi un'email valida.");return;}
  if((authMode==="up"||authMode==="newpw")&&pw.length<8){authMsg("La password deve avere almeno 8 caratteri.");return;}
  if(authMode==="in"&&!pw){authMsg("Scrivi la password.");return;}
  $("auGo").disabled=true; authMsg("");
  try{
    if(authMode==="in"){
      const {error}=await sb.auth.signInWithPassword({email,password:pw}); if(error) throw error;
    } else if(authMode==="up"){
      const {data,error}=await sb.auth.signUp({email,password:pw,options:{emailRedirectTo:appUrl()}}); if(error) throw error;
      if(!data.session){showAuth("sent");$("auSentTitle").textContent="Controlla la posta";
        $("auSentTxt").textContent="Ti abbiamo mandato un'email a "+email+". Apri il link per confermare l'account, poi torna qui e accedi.";}
    } else if(authMode==="forgot"){
      const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:appUrl()}); if(error) throw error;
      showAuth("sent"); $("auSentTitle").textContent="Controlla la posta";
      $("auSentTxt").textContent="Se esiste un account con "+email+", riceverai un link per scegliere una nuova password.";
    } else if(authMode==="newpw"){
      const {error}=await sb.auth.updateUser({password:pw}); if(error) throw error;
      recovering=false; history.replaceState(null,"",appUrl());
      const {data}=await sb.auth.getSession(); if(data&&data.session) enterApp(data.session.user);
      hideAuth(); toast("Password aggiornata");
    }
  }catch(err){const t=authErr(err);authMsg(t,false,errDetail(err));try{console.warn("auth",err);}catch(e){}}
  finally{$("auGo").disabled=false;}
});
$("auSwitch").onclick=()=>showAuth(authMode==="in"?"up":"in");
$("auForgot").onclick=()=>{const em=$("auEmail").value;showAuth("forgot");$("auEmail").value=em;};
$("auBack").onclick=()=>showAuth("in");
// occhio: mostra / nasconde la password senza chiudere la tastiera e senza spostare il cursore
function toggleEye(){const p=$("auPw"),show=p.type==="password",pos=p.selectionStart,had=document.activeElement===p;
  p.type=show?"text":"password";
  if(had){try{p.focus();p.setSelectionRange(pos,pos);}catch(e){}}
  $("auEye").setAttribute("aria-pressed",show);$("auEye").setAttribute("aria-label",show?"Nascondi password":"Mostra password");}
$("auEye").addEventListener("pointerdown",e=>e.preventDefault());
$("auEye").addEventListener("mousedown",e=>e.preventDefault());
$("auEye").addEventListener("click",e=>{e.preventDefault();toggleEye();});

/* ---------- Impostazioni → Account ---------- */
$("logoutBtn").onclick=async()=>{
  if(pendingCount()) await syncNow();
  const n=pendingCount();
  confirmAlert("Uscire dall'account?",
    n?"Alcune modifiche non sono ancora arrivate al tuo account perché manca la connessione: uscendo ora andranno perse.":"I tuoi abbonamenti restano salvati nel tuo account e li ritrovi quando accedi di nuovo.",
    "Esci",async()=>{
      const uid=cloudUser&&cloudUser.id;
      try{await sb.auth.signOut({scope:"local"});}catch(e){}
      try{localStorage.removeItem(SB_TOKEN_KEY);if(uid)localStorage.removeItem(storeKey(uid));}catch(e){}
      leaveApp();
    });
};
$("delAccBtn").onclick=()=>{
  confirmAlert("Eliminare l'account?","Verranno cancellati per sempre il tuo account e tutti i tuoi abbonamenti, su ogni dispositivo. Non si può annullare.","Elimina account",async()=>{
    if(!sb||navigator.onLine===false){toast("Serve la connessione a internet");return;}
    const uid=cloudUser&&cloudUser.id;
    const {error}=await sb.rpc("delete_my_account");
    if(error){toast("Eliminazione non riuscita: riprova");return;}
    try{await sb.auth.signOut({scope:"local"});}catch(e){}
    try{localStorage.removeItem(SB_TOKEN_KEY);if(uid)localStorage.removeItem(storeKey(uid));}catch(e){}
    leaveApp(); authMsg("Account eliminato.",true);
  });
};

/* ---------- profilo: nome e foto ---------- */
function paintAvatar(el,img,label){
  el.style.backgroundImage=img?'url("'+img+'")':""; el.classList.toggle("has-img",!!img);
  const t=el.querySelector("#pfInit")||el; if(t===el) el.textContent=img?"":(String(label||"?").trim()[0]||"?").toUpperCase();
  else t.textContent=img?"":(String(label||"?").trim()[0]||"?").toUpperCase();
}
// Bozza del profilo mentre la scheda Profilo è aperta (si salva solo con ✓).
let pfDraft=null;
// Apre la scheda Profilo (nome e foto).
function openProfile(){
  if(!cloudUser||!store) return;
  const pf=store.profile; pfDraft={name:pf.name,avatar:pf.avatar};
  $("pfName").value=pf.name; $("pfEmail").textContent=cloudUser.email||""; $("pfErr").textContent="";
  paintAvatar($("pfAv"),pfDraft.avatar,pfDraft.name||cloudUser.email); $("pfRemove").hidden=!pfDraft.avatar;
  $("pfScrim").classList.add("open");
}
// Chiude la scheda Profilo senza salvare.
function closeProfile(){$("pfScrim").classList.remove("open");pfDraft=null;}
/* ritaglio della foto, come in Contatti su iPhone: un dito sposta, due dita (o la barra, o la rotellina) ingrandiscono */
const crop={img:null,w:0,h:0,D:0,zoom:1,tx:0,ty:0,pts:new Map(),start:null,cb:null};
// Legge la foto scelta e, se è enorme, la rimpicciolisce (max 1600 px).
function loadPhoto(file){return new Promise((ok,ko)=>{
  const url=URL.createObjectURL(file), im=new Image();
  im.onload=()=>{const M=1600,k=Math.min(1,M/Math.max(im.naturalWidth,im.naturalHeight));   // le foto enormi vengono rimpicciolite subito
    const c=document.createElement("canvas");c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);
    c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);ok(c);};
  im.onerror=()=>{URL.revokeObjectURL(url);ko(new Error("img"));}; im.src=url;});}
// Calcola la grandezza del cerchio di ritaglio in base allo schermo.
function cropLayout(){const st=$("cropStage").getBoundingClientRect(); crop.D=Math.min(st.width,st.height)*0.86;
  const m=document.querySelector(".crop-mask"); m.style.width=m.style.height=crop.D+"px";}
// Impedisce di spostare la foto fino a lasciare vuoti dentro il cerchio.
function cropClamp(){const sc=crop.D/Math.min(crop.w,crop.h)*crop.zoom, mx=Math.max(0,(crop.w*sc-crop.D)/2), my=Math.max(0,(crop.h*sc-crop.D)/2);
  crop.tx=Math.max(-mx,Math.min(mx,crop.tx)); crop.ty=Math.max(-my,Math.min(my,crop.ty)); return sc;}
// Aggiorna posizione e zoom della foto sullo schermo.
function cropDraw(){const sc=cropClamp(), im=$("cropImg");
  im.style.width=crop.w+"px"; im.style.height=crop.h+"px";
  im.style.transform="translate(-50%,-50%) translate("+crop.tx+"px,"+crop.ty+"px) scale("+sc+")";
  $("cropZoom").value=crop.zoom;}
// Apre il ritaglio con la foto indicata; cb riceve l'immagine finale.
function openCrop(canvas,cb){
  crop.w=canvas.width;crop.h=canvas.height;crop.zoom=1;crop.tx=0;crop.ty=0;crop.cb=cb;crop.pts.clear();
  $("cropImg").src=canvas.toDataURL("image/jpeg",.92); crop.canvas=canvas;
  $("crop").hidden=false; requestAnimationFrame(()=>{cropLayout();cropDraw();$("crop").classList.add("on");});
}
// Chiude il ritaglio.
function closeCrop(){$("crop").classList.remove("on");setTimeout(()=>{$("crop").hidden=true;$("cropImg").removeAttribute("src");crop.canvas=null;},reduce?0:260);}
// Cambia lo zoom (da 1 a 4) tenendo fermo il punto sotto le dita.
function setZoom(z,cx,cy){ // ingrandisce tenendo fermo il punto sotto le dita
  z=Math.max(1,Math.min(4,z)); const r=$("cropStage").getBoundingClientRect(), px=(cx==null?0:cx-(r.left+r.width/2)), py=(cy==null?0:cy-(r.top+r.height/2));
  const k=z/crop.zoom; crop.tx=px-(px-crop.tx)*k; crop.ty=py-(py-crop.ty)*k; crop.zoom=z; cropDraw();}
(function(){const st=$("cropStage");
  st.addEventListener("pointerdown",e=>{st.setPointerCapture(e.pointerId);crop.pts.set(e.pointerId,{x:e.clientX,y:e.clientY});crop.start=null;});
  st.addEventListener("pointermove",e=>{const p=crop.pts.get(e.pointerId);if(!p)return;
    const prev={x:p.x,y:p.y}; p.x=e.clientX;p.y=e.clientY;
    if(crop.pts.size===1){crop.tx+=p.x-prev.x;crop.ty+=p.y-prev.y;cropDraw();return;}
    const [a,b]=[...crop.pts.values()], d=Math.hypot(a.x-b.x,a.y-b.y), mx=(a.x+b.x)/2, my=(a.y+b.y)/2;
    if(!crop.start){crop.start={d,z:crop.zoom,mx,my};return;}
    crop.tx+=mx-crop.start.mx; crop.ty+=my-crop.start.my; crop.start.mx=mx; crop.start.my=my;
    setZoom(crop.start.z*d/crop.start.d,mx,my);});
  const up=e=>{crop.pts.delete(e.pointerId);crop.start=null;};
  st.addEventListener("pointerup",up); st.addEventListener("pointercancel",up);
  st.addEventListener("wheel",e=>{e.preventDefault();setZoom(crop.zoom*(e.deltaY<0?1.08:1/1.08),e.clientX,e.clientY);},{passive:false});
  $("cropZoom").addEventListener("input",()=>setZoom(Number($("cropZoom").value)));
  addEventListener("resize",()=>{if(!$("crop").hidden){cropLayout();cropDraw();}});
  $("cropCancel").onclick=closeCrop;
  $("cropOk").onclick=()=>{const sc=cropClamp(), side=crop.D/sc, cx=crop.w/2-crop.tx/sc, cy=crop.h/2-crop.ty/sc;
    const S=256, c=document.createElement("canvas"); c.width=c.height=S; const x=c.getContext("2d"); x.imageSmoothingQuality="high";
    x.drawImage(crop.canvas,cx-side/2,cy-side/2,side,side,0,0,S,S);
    const out=c.toDataURL("image/jpeg",.85), cb=crop.cb; closeCrop(); cb&&cb(out);};
})();
$("accEdit").onclick=openProfile;
$("pfCancel").onclick=closeProfile;
$("pfScrim").addEventListener("click",e=>{if(e.target===$("pfScrim"))closeProfile();});
$("pfAv").onclick=$("pfPhoto").onclick=()=>$("pfFile").click();
$("pfFile").onchange=async()=>{const f=$("pfFile").files&&$("pfFile").files[0]; $("pfFile").value=""; if(!f||!pfDraft) return;
  try{const cv=await loadPhoto(f);
    openCrop(cv,out=>{if(!pfDraft)return;pfDraft.avatar=out;paintAvatar($("pfAv"),out,"");$("pfRemove").hidden=false;$("pfErr").textContent="";});}
  catch(e){$("pfErr").textContent="Questa immagine non si può usare: prova con un'altra foto.";}};
$("pfRemove").onclick=()=>{if(!pfDraft)return;pfDraft.avatar="";paintAvatar($("pfAv"),"",$("pfName").value||cloudUser.email);$("pfRemove").hidden=true;};
$("pfName").addEventListener("input",()=>{if(pfDraft&&!pfDraft.avatar)paintAvatar($("pfAv"),"",$("pfName").value||cloudUser.email);});
$("pfSave").onclick=async()=>{
  if(!pfDraft||!store) return;
  store.profile={name:$("pfName").value.trim().slice(0,40),avatar:pfDraft.avatar,updated:Date.now(),dirty:true};
  storeSave(); renderAccount(); closeProfile(); toast("Profilo aggiornato");
  await syncProfile();
  if(profileMissing) toast("Per salvare nome e foto nell'account riesegui schema.sql in Supabase");
};
