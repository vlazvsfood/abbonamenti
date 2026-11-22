/* ==========================================================================
   Tracker abbonamenti Medusa · js/backup.js
   Backup: copia e ripristino del testo con tutti gli abbonamenti
   I file JS condividono le stesse variabili globali: vanno caricati
   nell'ordine indicato in index.html.
   ========================================================================== */
"use strict";

/* ================= backup ================= */
$("copyBtn").onclick=async()=>{const txt=JSON.stringify(subs);
  try{await navigator.clipboard.writeText(txt);$("toolMsg").textContent="Backup copiato: incollalo in una nota per conservarlo.";}
  catch(e){$("impTitle").textContent="Il tuo backup";$("impText").value=txt;$("impErr").textContent="Copia automatica non riuscita: seleziona il testo e copialo.";$("impOk").hidden=true;$("impScrim").classList.add("open");}};
$("importBtn").onclick=()=>{$("impTitle").textContent="Ripristina da backup";$("impText").value="";$("impErr").textContent="";$("impOk").hidden=false;$("impScrim").classList.add("open");};
$("impCancel").onclick=()=>$("impScrim").classList.remove("open");
$("impOk").onclick=()=>{try{const arr=JSON.parse($("impText").value);if(!Array.isArray(arr))throw 0;
  const clean=arr.filter(x=>x&&x.name&&x.id).map(x=>norm({id:String(x.id),name:String(x.name),price:Number(x.price)||0,cycle:CYCLE[x.cycle]?x.cycle:"m",
    next:/^\d{4}-\d{2}-\d{2}$/.test(x.next)?x.next:iso(today()),pay:String(x.pay||""),cat:String(x.cat||"Altro"),icon:String(x.icon||"play"),
    color:/^#[0-9A-Fa-f]{6}$/.test(x.color)?x.color:"#8E8E93",active:x.active!==false,updated:Date.now()}));
  if(!clean.length)throw 0; $("impScrim").classList.remove("open"); clean.forEach(save); $("toolMsg").textContent=clean.length+" abbonamenti ripristinati.";
}catch(e){$("impErr").textContent="Il testo non sembra un backup valido di questa app.";}};
