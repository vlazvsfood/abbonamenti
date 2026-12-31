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
  P("dvM",(settings.defView||"m")==="m");P("dvY",(settings.defView||"m")==="y");
  C("stOn",settings.stats);C("trOn",settings.trials);
  C("chOn",settings.chart!==false);C("n30On",settings.next30);C("hiOn",settings.hist);
}
function saveSet(){try{localStorage.setItem(LS_SET,JSON.stringify(settings));}catch(e){}}
const setOpt=(k,v)=>{settings[k]=v;saveSet();renderSet();render();};
$("dvM").onclick=()=>{setOpt("defView","m");totalMode="m";detMode="m";render();};
$("dvY").onclick=()=>{setOpt("defView","y");totalMode="y";detMode="y";render();};
$("stOn").onclick=()=>setOpt("stats",!settings.stats);
$("trOn").onclick=()=>setOpt("trials",!settings.trials);
$("chOn").onclick=()=>setOpt("chart",settings.chart===false);
$("n30On").onclick=()=>setOpt("next30",!settings.next30);
$("hiOn").onclick=()=>setOpt("hist",!settings.hist);

function confirmAlert(title,msg,ok,cb){$("gaTitle").textContent=title;$("gaText").textContent=msg;$("gaYes").textContent=ok;
  $("gaScrim").querySelector(".alert").classList.toggle("stack",ok.length>11);  // titoli lunghi: pulsanti uno sotto l'altro, come iOS
 $("gaScrim").classList.add("open");
  $("gaYes").onclick=()=>{$("gaScrim").classList.remove("open");setTimeout(cb,250);};}
$("gaNo").onclick=()=>$("gaScrim").classList.remove("open");
const INFO={medusa:["Come leggere la medusa","Ogni tentacolo è un abbonamento attivo. Più è corto, più il rinnovo è vicino: da oggi fino a 30 giorni e oltre. Più è spesso, più l'abbonamento costa all'anno. Il corpo cresce con il numero di abbonamenti. Tocca l'icona in punta per vedere il riepilogo e, da lì, modificarlo."]};
document.querySelectorAll(".info").forEach(b=>b.onclick=e=>{e.stopPropagation();const [t,m]=INFO[b.dataset.info];$("infoT").textContent=t;$("infoM").textContent=m;$("infoScrim").classList.add("open");});
$("infoOk").onclick=()=>$("infoScrim").classList.remove("open");
$("infoScrim").addEventListener("click",e=>{if(e.target===$("infoScrim"))$("infoScrim").classList.remove("open");});
$("wipeBtn").onclick=()=>confirmAlert("Cancellare tutti i dati?","Verranno eliminati tutti gli abbonamenti, attivi e disattivati.","Cancella tutto",()=>
  confirmAlert("Sei sicuro?","L'operazione non si può annullare. Se vuoi, prima esporta il CSV.","Sì, cancella tutto",async()=>{
    const ids=subs.map(x=>x.id); for(const id of ids) await remove(id); $("toolMsg").textContent="Tutti i dati sono stati cancellati.";}));
$("csvBtn").onclick=async()=>{
  const q=v=>{v=String(v==null?"":v);return /[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}, n=v=>(Math.round(v*100)/100).toFixed(2).replace(".",",");
  const rows=[["Nome","Prezzo","Cadenza","Prossimo rinnovo","Categoria","Pagamento","Attivo","Costo mensile","Costo annuo","Fine prova"]];
  subs.forEach(x=>{const nr=nextRenewal(x);rows.push([x.name,n(Number(x.price)||0)+(x.cur&&x.cur!=="EUR"?" "+x.cur:""),CAD[x.cycle||"m"],nr?iso(nr):"",x.cat||"",x.pay||"",x.active?"Sì":"No",n(monthly(x)),n(annual(x)),x.trialEnd||""]);});
  const csv="﻿"+rows.map(r=>r.map(q).join(";")).join("\r\n");
  try{
    const dl=window.claude&&window.claude.use?await window.claude.use("downloads"):null;
    if(dl){await dl.save({filename:"abbonamenti.csv",data:csv});$("toolMsg").textContent="File CSV pronto.";return;}
    // fuori da Claude: su iPhone apre il foglio di condivisione (Salva su File, Mail…), altrove scarica il file
    const file=new File([csv],"abbonamenti.csv",{type:"text/csv"});
    if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"Abbonamenti"});$("toolMsg").textContent="File CSV pronto.";return;}
    const a=document.createElement("a");a.href=URL.createObjectURL(file);a.download="abbonamenti.csv";document.body.appendChild(a);a.click();
    setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1000);$("toolMsg").textContent="File CSV pronto.";}
  catch(e){$("toolMsg").textContent=(e&&(e.code==="declined"||e.name==="AbortError"))?"Esportazione annullata.":"Esportazione non riuscita: riprova.";}
};
$("lgIt").onclick=()=>{setOpt("lang","it");applyLang();};
$("lgEn").onclick=()=>{setOpt("lang","en");applyLang();};
$("thAuto").onclick=()=>setTheme("auto");$("thLight").onclick=()=>setTheme("light");$("thDark").onclick=()=>setTheme("dark");
$("modeBtn").onclick=()=>setTheme(isDark?"light":"dark");
