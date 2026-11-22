/* ==========================================================================
   Tracker abbonamenti Medusa · js/editor.js
   Scheda di modifica: campi, icona e colore, storico prezzi, validazione
   I file JS condividono le stesse variabili globali: vanno caricati
   nell'ordine indicato in index.html.
   ========================================================================== */
"use strict";

/* ================= editor ================= */
let selIcon="play", selColor="#8E8E93";
ICONS.forEach(n=>{const b=document.createElement("button");b.type="button";b.setAttribute("aria-label","Icona "+n);b.innerHTML=svgIco(n);b.dataset.v=n;b.onclick=()=>{selIcon=n;syncPicker();};$("iconGrid").appendChild(b);});
COLORS.forEach(c=>{const b=document.createElement("button");b.type="button";b.style.background=c;b.dataset.v=c;b.setAttribute("aria-label","Colore "+c);b.onclick=()=>{selColor=c;syncPicker();};$("colorGrid").appendChild(b);});
function syncPicker(){
  $("iconGrid").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===selIcon));
  $("colorGrid").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===selColor));
  const p=$("pvIco");glass(p,selColor,true);p.innerHTML=svgIco(selIcon);
  $("pvName").textContent=$("fName").value.trim()||"Nuovo abbonamento";
  const pr=parseFloat(($("fPrice").value||"").replace(/\s/g,"").replace(",","."));
  $("pvSub").textContent=pr>=0?eur(annual({price:pr,cycle:$("fCycle").value,cur:$("fCur").value,people:$("fPeople").value}))+" all'anno":"Scegli icona e colore";
}
["fName","fPrice"].forEach(id=>$(id).addEventListener("input",syncPicker));$("fCycle").addEventListener("change",syncPicker);
function openForm(s){
  s=norm(s||{}); editingId=s.id||null; selIcon=s.icon; selColor=s.color;
  $("fName").value=s.name||""; $("fPrice").value=s.price!=null?String(s.price).replace(".",","):"";
  $("fCycle").value=s.cycle||"m"; const nr=s.next?nextRenewal(s):null; $("fNext").value=nr?iso(nr):"";
  $("fCat").value=s.cat||"Altro"; $("fPay").value=s.pay||""; $("fTrial").value=s.trialEnd||""; $("trialField").hidden=!settings.trials;
  $("fCur").value=s.cur||"EUR"; $("fPeople").value=String(s.people||1); $("curField").hidden=!settings.fx; $("peopleField").hidden=!settings.shared; $("fxShareRow").hidden=!settings.fx&&!settings.shared;
  $("fLink").value=s.link||""; $("fNotice").value=s.notice?String(s.notice):""; $("cancelField").hidden=!settings.cancel; syncLink();
  const H=(s.history||[]).slice().reverse(); $("histField").hidden=!settings.hist||!editingId;
  $("histList").replaceChildren(...(H.length?H.map(h=>{const d=document.createElement("div");d.className="hrow";d.innerHTML='<span></span><span class="num"></span>';d.firstChild.textContent="fino al "+fmtDate(parseD(h.d));d.lastChild.textContent=eur(h.p);return d;}):[Object.assign(document.createElement("div"),{className:"hrow",textContent:"Nessuna variazione di prezzo registrata."})])); $("fActive").checked=s.active!==false;
  $("moreBox").open=false; $("delBtn").hidden=!editingId; $("barTitle").textContent=editingId?"Modifica":"Nuovo"; $("fErr").textContent=""; syncPicker();
  $("edScrim").classList.add("open"); $("form").scrollTop=0;
}
function closeForm(){$("edScrim").classList.remove("open");editingId=null;}
$("addBtn").onclick=()=>openForm();
$("addBtn2").onclick=()=>openForm();
$("chPrev").onclick=()=>shiftChart(-12);$("chNext").onclick=()=>shiftChart(12);$("chNow").onclick=()=>{chOff=0;renderChart();};
(function(){let x0=0,y0=0,on=false;const w=$("chWrap");
  w.addEventListener("pointerdown",e=>{x0=e.clientX;y0=e.clientY;on=true;});
  w.addEventListener("pointerup",e=>{if(!on)return;on=false;const dx=e.clientX-x0,dy=e.clientY-y0;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3)shiftChart(dx<0?12:-12);});
  w.addEventListener("pointercancel",()=>on=false);
})();
function openSearch(focus){$("srchWrap").classList.add("open");if(focus)setTimeout(()=>$("srch").focus(),60);}
function closeSearch(){$("srchWrap").classList.remove("open");$("srch").value="";srchQ="";$("srchClr").hidden=true;$("srch").blur();renderDet();}
$("srchBtn").onclick=()=>{$("srchWrap").classList.contains("open")?closeSearch():openSearch(true);};
$("srchCancel").onclick=closeSearch;
$("srch").addEventListener("input",()=>{srchQ=$("srch").value.trim();$("srchClr").hidden=!srchQ;renderDet();});
$("srchClr").onclick=e=>{e.preventDefault();$("srch").value="";srchQ="";$("srchClr").hidden=true;renderDet();$("srch").focus();};
// tirando giù dalla cima del Dettaglio compare la ricerca, come su iOS
(function(){let y0=null;const v=$("v-det");
  v.addEventListener("touchstart",e=>{y0=(window.scrollY<=0&&!e.target.closest(".sw"))?e.touches[0].clientY:null;},{passive:true});
  v.addEventListener("touchmove",e=>{if(y0===null)return;if(e.touches[0].clientY-y0>55){openSearch(false);y0=null;}},{passive:true});
  window.addEventListener("wheel",e=>{if(!v.hidden&&window.scrollY<=0&&e.deltaY<-30)openSearch(false);},{passive:true});
})();
$("detM").onclick=()=>{detMode="m";renderDet();};$("detY").onclick=()=>{detMode="y";renderDet();};
$("cancelBtn").onclick=closeForm;
$("edScrim").addEventListener("click",e=>{if(e.target===$("edScrim"))closeForm();});
$("form").addEventListener("submit",e=>{
  e.preventDefault();
  const name=$("fName").value.trim(), price=parseFloat($("fPrice").value.replace(/\s/g,"").replace(",",".")), next=$("fNext").value;
  const showErr=t=>{$("fErr").textContent=t;$("form").scrollTop=0;};
  if(!name){showErr("Scrivi il nome del servizio.");return;}
  if(!(price>=0)){showErr("Inserisci un prezzo valido, per esempio 9,99.");return;}
  if(!next){showErr("Indica la data del prossimo rinnovo.");return;}
  const s={id:editingId||("s"+Date.now().toString(36)+Math.random().toString(36).slice(2,6)),name,price:Math.round(price*100)/100,cycle:$("fCycle").value,next,
    cat:$("fCat").value,pay:$("fPay").value.trim(),trialEnd:$("fTrial").value||"",cur:$("fCur").value,people:Number($("fPeople").value)||1,link:$("fLink").value.trim(),notice:parseInt($("fNotice").value,10)||0,icon:selIcon,color:selColor,active:$("fActive").checked,updated:Date.now()};
  const old=editingId?subs.find(x=>x.id===editingId):null;
  s.history=old&&old.history?old.history.slice():[];
  if(old&&Math.abs((Number(old.price)||0)-s.price)>0.004) s.history.push({d:iso(today()),p:Number(old.price)||0});
  const isNew=!old; closeForm(); save(s); toast(isNew?"Abbonamento aggiunto":"Salvato");
});
function syncLink(){const v=$("fLink").value.trim(),ok=/^https?:\/\/\S+\.\S+/.test(v);$("fLinkOpen").hidden=!ok;if(ok)$("fLinkOpen").href=v;}
$("fLink").addEventListener("input",syncLink);
["fCur","fPeople"].forEach(id=>$(id).addEventListener("change",syncPicker));
$("delBtn").onclick=()=>{const s=subs.find(x=>x.id===editingId);if(s)askDelete(s);};
$("cfNo").onclick=()=>$("cfScrim").classList.remove("open");
