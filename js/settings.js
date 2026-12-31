/* ==========================================================================
   Medusa Tracker · js/settings.js
   Impostazioni: tema, lingua, popup "i", avvisi di conferma, cancella tutti i dati
   I file JS condividono le stesse variabili globali: vanno caricati
   nell'ordine indicato in index.html.
   ========================================================================== */
"use strict";

/* ================= impostazioni ================= */
// Aggiorna i pulsanti delle Impostazioni in base alle scelte salvate (P = selettori, C = interruttori).
function renderSet(){
  const P=(id,v)=>$(id).setAttribute("aria-pressed",!!v), C=(id,v)=>$(id).setAttribute("aria-checked",!!v);
  P("lgIt",lang()==="it");P("lgEn",lang()==="en");
}
// Salva le impostazioni sul dispositivo.
function saveSet(){try{localStorage.setItem(LS_SET,JSON.stringify(settings));}catch(e){}}
// Cambia un'impostazione, la salva e ridisegna l'app.
const setOpt=(k,v)=>{settings[k]=v;saveSet();renderSet();render();};

// Avviso di conferma in stile iOS: Annulla a sinistra, l'azione a destra; cb parte solo se confermi.
function confirmAlert(title,msg,ok,cb){$("gaTitle").textContent=title;$("gaText").textContent=msg;$("gaYes").textContent=ok;
 $("gaScrim").classList.add("open");
  $("gaYes").onclick=()=>{$("gaScrim").classList.remove("open");setTimeout(cb,250);};}
// Annulla dell'avviso di conferma
$("gaNo").onclick=()=>$("gaScrim").classList.remove("open");
// Testi dei popup "i" (titolo e spiegazione).
const INFO={medusa:["Come leggere la medusa","Ogni tentacolo è un abbonamento attivo. Più è corto, più il rinnovo è vicino: da oggi fino a 30 giorni e oltre. Più è spesso, più l'abbonamento costa all'anno. Il corpo cresce con il numero di abbonamenti. Tocca l'icona in punta per vedere il riepilogo e, da lì, modificarlo."]};
// pulsanti "i": aprono il popup con la spiegazione; si chiude con "Ho capito" o toccando fuori
document.querySelectorAll(".info").forEach(b=>b.onclick=e=>{e.stopPropagation();const [t,m]=INFO[b.dataset.info];$("infoT").textContent=t;$("infoM").textContent=m;$("infoScrim").classList.add("open");});
$("infoOk").onclick=()=>$("infoScrim").classList.remove("open");
$("infoScrim").addEventListener("click",e=>{if(e.target===$("infoScrim"))$("infoScrim").classList.remove("open");});
// Cancella tutti i dati: due conferme, poi elimina un abbonamento alla volta
$("wipeBtn").onclick=()=>confirmAlert("Cancellare tutti i dati?","Verranno eliminati tutti gli abbonamenti, attivi e disattivati.","Cancella tutto",()=>
  confirmAlert("Sei sicuro?","L'operazione non si può annullare.","Cancella tutto",async()=>{
    const ids=subs.map(x=>x.id); for(const id of ids) await remove(id); $("toolMsg").textContent="Tutti i dati sono stati cancellati.";}));
// lingua e tema
$("lgIt").onclick=()=>{setOpt("lang","it");applyLang();};
$("lgEn").onclick=()=>{setOpt("lang","en");applyLang();};
$("thAuto").onclick=()=>setTheme("auto");$("thLight").onclick=()=>setTheme("light");$("thDark").onclick=()=>setTheme("dark");
$("modeBtn").onclick=()=>setTheme(isDark?"light":"dark");
