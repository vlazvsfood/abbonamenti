/* ==========================================================================
   Medusa Tracker · js/editor.js
   Scheda Aggiungi/Modifica: campi, icona e colore, pagamento da elenco, controlli prima di salvare,
   ricerca nel Dettaglio, servizi suggeriti in Home
   I file JS condividono le stesse variabili globali: vanno caricati
   nell'ordine indicato in index.html.
   ========================================================================== */
"use strict";

/* ================= editor ================= */
// icona e colore scelti nella scheda
let selIcon="play", selColor="#8E8E93";
// griglia delle icone e dei colori in "Altri dettagli" (creata una volta sola)
ICONS.forEach(n=>{const b=document.createElement("button");b.type="button";b.setAttribute("aria-label","Icona "+n);b.innerHTML=svgIco(n);b.dataset.v=n;b.onclick=()=>{selIcon=n;syncPicker();};$("iconGrid").appendChild(b);});
COLORS.forEach(c=>{const b=document.createElement("button");b.type="button";b.style.background=c;b.dataset.v=c;b.setAttribute("aria-label","Colore "+c);b.onclick=()=>{selColor=c;syncPicker();};$("colorGrid").appendChild(b);});
// Aggiorna anteprima, icone e colori della scheda in base alle scelte.
function syncPicker(){
  $("iconGrid").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===selIcon));
  $("colorGrid").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===selColor));
  const p=$("pvIco");glass(p,selColor,true);p.innerHTML=svgIco(selIcon);
  $("pvName").textContent=$("fName").value.trim()||"Nuovo abbonamento";
  const pr=parseMoney($("fPrice").value);
  $("pvSub").textContent=pr>=0?eur(annual({price:pr,cycle:$("fCycle").value}))+" all'anno":"Scegli icona e colore";
}
// mentre scrivi nome e prezzo, l'anteprima in alto si aggiorna
["fName","fPrice"].forEach(id=>$(id).addEventListener("input",syncPicker));$("fCycle").addEventListener("change",syncPicker);
// metodo di pagamento: scelta da elenco. Un valore scritto a mano in passato resta, come voce in più.
function setPay(v){const sel=$("fPay"); sel.querySelectorAll("option.custom").forEach(o=>o.remove()); v=(v||"").trim();
  if(v&&![...sel.options].some(o=>o.value===v)){const o=document.createElement("option");o.className="custom";o.value=v;o.textContent=v;o.setAttribute("translate","no");sel.appendChild(o);}
  sel.value=v;}
// Apre la scheda: vuota per un nuovo abbonamento, compilata per modificarne uno.
function openForm(s){
  s=norm(s||{}); editingId=s.id||null; selIcon=s.icon; selColor=s.color;
  $("fName").value=s.name||""; $("fPrice").value=s.price!=null?String(s.price).replace(".",","):"";
  $("fCycle").value=s.cycle||"m"; const nr=s.next?nextRenewal(s):null; $("fNext").value=nr?iso(nr):"";
  $("fCat").value=s.cat||"Altro"; setPay(s.pay); $("fTrial").value=s.trialEnd||""; $("trialField").hidden=!settings.trials;
  const H=(s.history||[]).slice().reverse(); $("histField").hidden=!settings.hist||!editingId;
  $("histList").replaceChildren(...(H.length?H.map(h=>{const d=document.createElement("div");d.className="hrow";d.innerHTML='<span></span><span class="num"></span>';d.firstChild.textContent="fino al "+fmtDate(parseD(h.d));d.lastChild.textContent=eur(h.p);return d;}):[Object.assign(document.createElement("div"),{className:"hrow",textContent:"Nessuna variazione di prezzo registrata."})])); $("fActive").checked=s.active!==false;
  $("moreBox").open=false; $("delBtn").hidden=!editingId; $("barTitle").textContent=editingId?"Modifica":"Nuovo"; $("fErr").textContent=""; syncPicker();
  $("edScrim").classList.add("open"); $("form").scrollTop=0;
}
// Chiude la scheda senza salvare.
function closeForm(){$("edScrim").classList.remove("open");editingId=null;}
// pulsanti + (Home e Dettaglio): nuovo abbonamento vuoto
$("addBtn").onclick=()=>openForm();
$("addBtn2").onclick=()=>openForm();
// grafico della spesa: frecce, "oggi" e trascinamento a destra/sinistra per cambiare anno
$("chPrev").onclick=()=>shiftChart(-12);$("chNext").onclick=()=>shiftChart(12);$("chNow").onclick=()=>{chOff=0;renderChart();};
(function(){let x0=0,y0=0,on=false;const w=$("chWrap");
  w.addEventListener("pointerdown",e=>{x0=e.clientX;y0=e.clientY;on=true;});
  w.addEventListener("pointerup",e=>{if(!on)return;on=false;const dx=e.clientX-x0,dy=e.clientY-y0;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3)shiftChart(dx<0?12:-12);});
  w.addEventListener("pointercancel",()=>on=false);
})();
// Apre la ricerca nel Dettaglio.
function openSearch(focus){$("srchWrap").classList.add("open");if(focus)setTimeout(()=>$("srch").focus(),60);}
// Chiude la ricerca e svuota il testo.
function closeSearch(){$("srchWrap").classList.remove("open");$("srch").value="";srchQ="";$("srchClr").hidden=true;$("srch").blur();renderDet();}
// ricerca nel Dettaglio: lente, Annulla, scrittura, ✕ per svuotare
$("srchBtn").onclick=()=>{$("srchWrap").classList.contains("open")?closeSearch():openSearch(true);};
$("srchCancel").onclick=closeSearch;
$("srch").addEventListener("input",()=>{srchQ=$("srch").value.trim();$("srchClr").hidden=!srchQ;renderDet();});
$("srchClr").onclick=e=>{e.preventDefault();$("srch").value="";srchQ="";$("srchClr").hidden=true;renderDet();$("srch").focus();};
// tirando giù dalla cima del Dettaglio compare la ricerca, come su iOS
(function(){let y0=null;const v=$("v-det");
  v.addEventListener("touchstart",e=>{y0=(pageY()<=0&&!e.target.closest(".sw"))?e.touches[0].clientY:null;},{passive:true});
  v.addEventListener("touchmove",e=>{if(y0===null)return;if(e.touches[0].clientY-y0>55){openSearch(false);y0=null;}},{passive:true});
  window.addEventListener("wheel",e=>{if(!v.hidden&&pageY()<=0&&e.deltaY<-30)openSearch(false);},{passive:true});
})();
// Dettaglio: Mensile / Annuale (la scelta viene ricordata)
$("detM").onclick=()=>{detMode="m";settings.defView="m";saveSet();renderSet();renderDet();};$("detY").onclick=()=>{detMode="y";settings.defView="y";saveSet();renderSet();renderDet();};
// chiusura della scheda: ✕ in alto o tocco fuori dalla scheda
$("cancelBtn").onclick=closeForm;
$("edScrim").addEventListener("click",e=>{if(e.target===$("edScrim"))closeForm();});
// ✓ Salva: controlla i campi, conserva lo storico del prezzo, salva e mostra l'avviso verde
$("form").addEventListener("submit",e=>{
  e.preventDefault();
  const name=$("fName").value.trim(), price=parseMoney($("fPrice").value), next=$("fNext").value;
  const showErr=t=>{$("fErr").textContent=t;$("form").scrollTop=0;};
  if(!name){showErr("Scrivi il nome del servizio.");return;}
  if(!(price>=0)){showErr("Inserisci un prezzo valido, per esempio 9,99.");return;}
  if(!next){showErr("Indica la data del prossimo rinnovo.");return;}
  const s={id:editingId||("s"+Date.now().toString(36)+Math.random().toString(36).slice(2,6)),name,price:Math.round(price*100)/100,cycle:$("fCycle").value,next,
    cat:$("fCat").value,pay:$("fPay").value.trim(),trialEnd:$("fTrial").value||"",icon:selIcon,color:selColor,active:$("fActive").checked,updated:Date.now()};
  const old=editingId?subs.find(x=>x.id===editingId):null;
  if(old)["cur","people","link","notice"].forEach(k=>{if(old[k]!=null)s[k]=old[k];});  // conserva i campi delle funzioni tolte
  s.history=old&&old.history?old.history.slice():[];
  // se il prezzo è cambiato, il vecchio prezzo va nello storico
  if(old&&Math.abs((Number(old.price)||0)-s.price)>0.004) s.history.push({d:iso(today()),p:Number(old.price)||0});
  const isNew=!old; closeForm(); save(s); toast(isNew?"Abbonamento aggiunto":"Salvato");
});
$("delBtn").onclick=()=>{const s=subs.find(x=>x.id===editingId);if(s)askDelete(s);};
$("cfNo").onclick=()=>$("cfScrim").classList.remove("open");

/* "Aggiungi un servizio" in Home: si apre e si chiude con un'animazione morbida */
(function(){const btn=$("quickBtn"), body=$("quickBody"), box=$("quickAdd"); let an=null;
  btn.onclick=()=>{const open=btn.getAttribute("aria-expanded")!=="true";
    btn.setAttribute("aria-expanded",open); box.classList.toggle("open",open);
    if(an){an.cancel();an=null;}
    if(reduce||!body.animate){body.hidden=!open;return;}
    body.hidden=false; const h=body.scrollHeight;
    an=body.animate(open?[{height:"0px",opacity:0},{height:h+"px",opacity:1}]:[{height:h+"px",opacity:1},{height:"0px",opacity:0}],{duration:open?420:300,easing:"cubic-bezier(.22,1,.36,1)"});
    an.onfinish=()=>{an=null;if(!open)body.hidden=true;};};
})();
