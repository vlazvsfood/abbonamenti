/* ==========================================================================
   Tracker abbonamenti Medusa · js/settings.js
   Impostazioni: opzioni, funzioni avanzate, popup info, esportazione CSV, cancella tutto
   I file JS condividono le stesse variabili globali: vanno caricati
   nell'ordine indicato in index.html.
   ========================================================================== */
"use strict";

/* ================= impostazioni ================= */
function renderSet(){
  const P=(id,v)=>$(id).setAttribute("aria-pressed",!!v), C=(id,v)=>$(id).setAttribute("aria-checked",!!v);
  P("lgIt",lang()==="it");P("lgEn",lang()==="en");
}
function saveSet(){try{localStorage.setItem(LS_SET,JSON.stringify(settings));}catch(e){}}
const setOpt=(k,v)=>{settings[k]=v;saveSet();renderSet();render();};

function confirmAlert(title,msg,ok,cb){$("gaTitle").textContent=title;$("gaText").textContent=msg;$("gaYes").textContent=ok;
 $("gaScrim").classList.add("open");
  $("gaYes").onclick=()=>{$("gaScrim").classList.remove("open");setTimeout(cb,250);};}
$("gaNo").onclick=()=>$("gaScrim").classList.remove("open");
const INFO={medusa:["Come leggere la medusa","Ogni tentacolo è un abbonamento attivo. Più è corto, più il rinnovo è vicino: da oggi fino a 30 giorni e oltre. Più è spesso, più l'abbonamento costa all'anno. Il corpo cresce con il numero di abbonamenti. Tocca l'icona in punta per vedere il riepilogo e, da lì, modificarlo."]};
document.querySelectorAll(".info").forEach(b=>b.onclick=e=>{e.stopPropagation();const [t,m]=INFO[b.dataset.info];$("infoT").textContent=t;$("infoM").textContent=m;$("infoScrim").classList.add("open");});
$("infoOk").onclick=()=>$("infoScrim").classList.remove("open");
$("infoScrim").addEventListener("click",e=>{if(e.target===$("infoScrim"))$("infoScrim").classList.remove("open");});
$("wipeBtn").onclick=()=>confirmAlert("Cancellare tutti i dati?","Verranno eliminati tutti gli abbonamenti, attivi e disattivati.","Cancella tutto",()=>
  confirmAlert("Sei sicuro?","L'operazione non si può annullare.","Cancella tutto",async()=>{
    const ids=subs.map(x=>x.id); for(const id of ids) await remove(id); $("toolMsg").textContent="Tutti i dati sono stati cancellati.";}));
$("lgIt").onclick=()=>{setOpt("lang","it");applyLang();};
$("lgEn").onclick=()=>{setOpt("lang","en");applyLang();};
$("thAuto").onclick=()=>setTheme("auto");$("thLight").onclick=()=>setTheme("light");$("thDark").onclick=()=>setTheme("dark");
$("modeBtn").onclick=()=>setTheme(isDark?"light":"dark");
