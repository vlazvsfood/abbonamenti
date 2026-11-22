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
  P("dvM",(settings.defView||"y")==="m");P("dvY",(settings.defView||"y")==="y");
  const so=settings.sort||"next"; P("soNext",so==="next");P("soCost",so==="cost");P("soName",so==="name");
  C("bgOn",settings.budgetOn);C("stOn",settings.stats);C("trOn",settings.trials);
  C("pvOn",settings.privacy);C("lmOn",settings.lowMotion);C("chOn",settings.chart!==false);C("n30On",settings.next30);C("shOn",settings.shared);C("hiOn",settings.hist);C("caOn",settings.cancel);C("fxOn",settings.fx);
  ["fxUsd","fxGbp","fxChf"].forEach(id=>$(id).hidden=!settings.fx);
  const nAdv=["shared","hist","cancel","fx"].filter(k=>settings[k]).length; $("advCount").textContent=nAdv?nAdv+" attive":"";
  const rt=settings.rates||{};[["rUSD","USD"],["rGBP","GBP"],["rCHF","CHF"]].forEach(([id,c])=>{if(document.activeElement!==$(id))$(id).value=rt[c]?String(rt[c]).replace(".",","):"";});
  document.documentElement.classList.toggle("privacy",!!settings.privacy);
  $("bgRow").hidden=!settings.budgetOn; if(document.activeElement!==$("bgVal")) $("bgVal").value=settings.budget?String(settings.budget).replace(".",","):"";
}
function saveSet(){try{localStorage.setItem(LS_SET,JSON.stringify(settings));}catch(e){}}
const setOpt=(k,v)=>{settings[k]=v;saveSet();renderSet();render();};
$("dvM").onclick=()=>{setOpt("defView","m");totalMode="m";detMode="m";render();};
$("dvY").onclick=()=>{setOpt("defView","y");totalMode="y";detMode="y";render();};
$("soNext").onclick=()=>{sortMode="next";setOpt("sort","next");};
$("soCost").onclick=()=>{sortMode="cost";setOpt("sort","cost");};
$("soName").onclick=()=>{sortMode="name";setOpt("sort","name");};
$("bgOn").onclick=()=>{setOpt("budgetOn",!settings.budgetOn);if(settings.budgetOn&&!settings.budget)setTimeout(()=>$("bgVal").focus(),50);};
$("bgVal").addEventListener("input",()=>{const v=parseFloat($("bgVal").value.replace(/\s/g,"").replace(",","."));settings.budget=v>0?Math.round(v*100)/100:0;saveSet();render();});
$("stOn").onclick=()=>setOpt("stats",!settings.stats);
function openAdv(){const a=$("v-adv"),st=$("v-set");st.hidden=true;a.hidden=false;window.scrollTo(0,0);if(!reduce&&a.animate)a.animate([{transform:"translateX(40px)",opacity:.3},{transform:"none",opacity:1}],{duration:300,easing:"cubic-bezier(.2,.9,.3,1)"});requestAnimationFrame(placeAllThumbs);}
function closeAdv(){const a=$("v-adv"),st=$("v-set");a.hidden=true;st.hidden=false;window.scrollTo(0,0);if(!reduce&&st.animate)st.animate([{transform:"translateX(-40px)",opacity:.3},{transform:"none",opacity:1}],{duration:300,easing:"cubic-bezier(.2,.9,.3,1)"});}
$("advBtn").onclick=openAdv; $("advBack").onclick=closeAdv;
$("trOn").onclick=()=>setOpt("trials",!settings.trials);
$("pvOn").onclick=()=>setOpt("privacy",!settings.privacy);
$("lmOn").onclick=()=>setOpt("lowMotion",!settings.lowMotion);
$("chOn").onclick=()=>setOpt("chart",settings.chart===false);
$("n30On").onclick=()=>setOpt("next30",!settings.next30);
$("shOn").onclick=()=>setOpt("shared",!settings.shared);
$("hiOn").onclick=()=>setOpt("hist",!settings.hist);
$("caOn").onclick=()=>setOpt("cancel",!settings.cancel);
$("fxOn").onclick=()=>{if(!settings.rates)settings.rates={USD:1.08,GBP:0.85,CHF:0.94};setOpt("fx",!settings.fx);};
[["rUSD","USD"],["rGBP","GBP"],["rCHF","CHF"]].forEach(([id,c])=>$(id).addEventListener("input",()=>{const v=parseFloat($(id).value.replace(",","."));settings.rates=settings.rates||{};settings.rates[c]=v>0?v:0;saveSet();render();}));

function confirmAlert(title,msg,ok,cb){$("gaTitle").textContent=title;$("gaText").textContent=msg;$("gaYes").textContent=ok;$("gaScrim").classList.add("open");
  $("gaYes").onclick=()=>{$("gaScrim").classList.remove("open");setTimeout(cb,250);};}
$("gaNo").onclick=()=>$("gaScrim").classList.remove("open");
const INFO={motion:["Animazioni ridotte","Ferma il fondale marino e rallenta la medusa. Consuma meno batteria; tutte le informazioni restano visibili."],
  medusa:["Come leggere la medusa","Ogni tentacolo è un abbonamento attivo. Più è corto, più il rinnovo è vicino: da oggi fino a 30 giorni e oltre. Più è spesso, più l'abbonamento costa all'anno. Il corpo cresce con il numero di abbonamenti. Tocca l'icona in punta per vedere il riepilogo e, da lì, modificarlo."],
  advanced:["Funzioni avanzate","Aggiungono campi in più nella scheda di ogni abbonamento, dentro Altri dettagli: quota divisa con altre persone, storico dei prezzi, link e preavviso di disdetta, valute diverse dall'euro. I cambi valuta li imposti tu: l'app non li aggiorna da sola."],
  privacy:["Nascondi importi","Sfoca tutte le cifre dell'app: prezzi, totali, grafico e budget. Utile quando mostri il telefono a qualcuno. Gli importi restano salvati: spegni l'interruttore per rivederli."],
  budget:["Budget mensile","Imposti quanto vuoi spendere al mese in abbonamenti. Nel Dettaglio compare una barra verde finché sei sotto, arancione oltre l'85% e rossa se superi il limite. Se lo sfori, anche il totale diventa rosso."],
  copy:["Copia backup","Copia negli appunti tutti i tuoi abbonamenti sotto forma di testo: nome, prezzo, date, icona e colore. Incollalo in una nota per avere una copia di sicurezza, oppure usalo per trasferire i dati nell'altra app."],
  restore:["Ripristina da backup","Incolla il testo copiato con Copia backup e gli abbonamenti tornano nell'app. Serve per recuperare i dati cancellati per sbaglio o per spostarli dall'app con l'atomo a questa."]};
document.querySelectorAll(".info").forEach(b=>b.onclick=e=>{e.stopPropagation();const [t,m]=INFO[b.dataset.info];$("infoT").textContent=t;$("infoM").textContent=m;$("infoScrim").classList.add("open");});
$("infoOk").onclick=()=>$("infoScrim").classList.remove("open");
$("infoScrim").addEventListener("click",e=>{if(e.target===$("infoScrim"))$("infoScrim").classList.remove("open");});
$("wipeBtn").onclick=()=>confirmAlert("Cancellare tutti i dati?","Verranno eliminati tutti gli abbonamenti, attivi e disattivati.","Cancella tutto",()=>
  confirmAlert("Sei sicuro?","L'operazione non si può annullare. Se vuoi, prima copia un backup.","Sì, cancella tutto",async()=>{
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
