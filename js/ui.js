/* ==========================================================================
   Medusa Tracker · js/ui.js
   Elementi comuni: icone in vetro, righe dell'elenco, swipe (attiva/elimina), avvisi in basso, eliminazione con Annulla
   I file JS condividono le stesse variabili globali: vanno caricati
   nell'ordine indicato in index.html.
   ========================================================================== */
"use strict";

/* ================= UI helpers ================= */
function icoEl(s){const d=document.createElement("div");d.className="ico";glass(d,s.color);d.innerHTML=svgIco(s.icon);return d;}
// Crea una riga dell'elenco in Home (icona, nome, prossimo rinnovo, prezzo), già scorrevole.
function itemEl(s,dateOverride){
  const b=document.createElement("button");b.type="button";b.className="item"+(s.active?"":" off");
  const nd=dateOverride||nextRenewal(s), n=nd?daysTo(nd):null;
  b.appendChild(icoEl(s));
  const mid=document.createElement("div");
  const nm=document.createElement("div");nm.className="i-name";nm.textContent=s.name;
  const sb=document.createElement("div");sb.className="i-sub";
  if(!s.active){sb.textContent="Disattivato";}
  else if(settings.cancel&&Number(s.notice)>0&&nd&&(()=>{const dl=new Date(nd);dl.setDate(dl.getDate()-Number(s.notice));const k=daysTo(dl);return k>=0&&k<=10;})()){const dl=new Date(nd);dl.setDate(dl.getDate()-Number(s.notice));sb.textContent="Disdici entro "+fmtDate(dl)+" · preavviso "+s.notice+" gg";sb.classList.add("soon");}
  else if(settings.trials&&s.trialEnd&&parseD(s.trialEnd)>=today()){const tn=daysTo(parseD(s.trialEnd));sb.textContent="Prova gratuita · "+(tn===0?"finisce oggi":tn===1?"finisce domani":"finisce tra "+tn+" giorni");sb.classList.add("trial");}
  else if(nd){sb.textContent=(n>=0?whenTxt(n):"Pagato")+" · "+fmtDate(nd); if(n===0)sb.classList.add("today"); else if(n>0&&n<=7)sb.classList.add("soon");}
  mid.append(nm,sb);
  const pr=document.createElement("div");pr.className="i-price num";pr.textContent=eur(eurPrice(s));
  const ch=document.createElement("span");ch.className="ms chev";ch.textContent="chevron_right";
  b.append(mid,pr,ch); b.addEventListener("click",e=>{if(b.dataset.swiped){delete b.dataset.swiped;return;}openForm(s);}); return swipeWrap(b,s);
}
/* swipe sulle voci: sinistra = elimina, destra = attiva/disattiva */
let openSw=null;
// Richiude una riga che era stata fatta scorrere.
function closeSw(w){if(!w)return;if(w._set)w._set(0);if(openSw===w)openSw=null;}
// Rende scorrevole una riga: verso destra attiva/disattiva, verso sinistra elimina.
// A metà corsa restano visibili i pulsanti; oltre metà l'azione parte da sola.
function swipeWrap(item,s,compact){
  const w=document.createElement("div");w.className="sw";
  const del=document.createElement("button");del.type="button";del.className="sw-act sw-del";del.innerHTML='<span class="ms">delete</span><span>Elimina</span>';
  const tog=document.createElement("button");tog.type="button";tog.className="sw-act sw-tog"+(s.active?" off":"");tog.innerHTML='<span class="ms"></span><span></span>';
  tog.firstChild.textContent=s.active?"pause_circle":"play_circle";tog.lastChild.textContent=s.active?"Disattiva":"Attiva";
  del.onclick=()=>{closeSw(w);askDelete(s);};
  tog.onclick=()=>{closeSw(w);save(Object.assign({},s,{active:!s.active,updated:Date.now()}));};
  if(compact){del.classList.add("small");w.append(del,item);}else w.append(tog,del,item);
  let cur=0;
  w._set=x=>{cur=x;item.style.transform=x?"translateX("+x+"px)":"";del.style.width=(x<0?-x+22:0)+"px";tog.style.width=(x>0?x+22:0)+"px";};
  const OPEN=compact?84:96; let x0=0,y0=0,dx=0,base=0,mode=0,width=0;
  item.addEventListener("pointerdown",e=>{if(e.button)return;x0=e.clientX;y0=e.clientY;dx=0;mode=0;width=w.offsetWidth;base=cur;if(openSw&&openSw!==w)closeSw(openSw);});
  item.addEventListener("pointermove",e=>{if(e.buttons===0&&e.pointerType==="mouse")return;const ddx=e.clientX-x0,ddy=e.clientY-y0;
    if(mode===0){if(Math.abs(ddx)>10&&Math.abs(ddx)>Math.abs(ddy)*1.2){mode=1;w.classList.add("drag");try{item.setPointerCapture(e.pointerId);}catch(_){}}else if(Math.abs(ddy)>10){mode=2;}}
    if(mode!==1)return; dx=base+ddx; if(compact&&dx>0)dx=0; const lim=width*0.5; if(dx<-lim)dx=-lim+(dx+lim)*0.15; if(dx>lim)dx=lim+(dx-lim)*0.15; dx=Math.max(-lim-12,Math.min(lim+12,dx)); w._set(dx);});
  const end=()=>{if(mode!==1){mode=0;return;}w.classList.remove("drag");item.dataset.swiped="1";setTimeout(()=>delete item.dataset.swiped,350);mode=0;
    if(dx<=-width*0.46){closeSw(w);setTimeout(()=>askDelete(s),150);return;}
    if(dx>=width*0.46){closeSw(w);setTimeout(()=>save(Object.assign({},s,{active:!s.active,updated:Date.now()})),200);return;}
    if(dx<-OPEN/2){w._set(-OPEN);openSw=w;}
    else if(dx>OPEN/2){w._set(OPEN);openSw=w;}
    else closeSw(w);};
  item.addEventListener("pointerup",end);item.addEventListener("pointercancel",end);
  return w;
}
document.addEventListener("pointerdown",e=>{if(openSw&&!openSw.contains(e.target))closeSw(openSw);},true);
// Avviso in basso (toast): testo, pulsante facoltativo (es. Annulla) e icona (spunta verde o cestino rosso).
let toastT=null;
// Mostra l'avviso in basso per circa 2 secondi (5 se c'è il pulsante Annulla).
function toast(txt,btn,cb,kind){const t=$("toast");clearTimeout(toastT);$("toastTxt").textContent=txt;$("toastBtn").textContent=btn||"";$("toastIco").textContent=kind==="del"?"delete":"check_circle";
  t.classList.toggle("del",kind==="del");$("toastBtn").onclick=()=>{t.classList.remove("show");clearTimeout(toastT);cb&&cb();};
  t.classList.add("show");toastT=setTimeout(()=>t.classList.remove("show"),btn?5000:1800);}
// elimina subito, con 5 secondi per annullare
function askDelete(s){
  if(editingId===s.id) closeForm();
  const copy=Object.assign({},s); remove(s.id);
  toast("\u201C"+s.name+"\u201D eliminato","Annulla",()=>{save(copy);toast("Ripristinato");},"del");
}
// Vecchia conferma di eliminazione con avviso (non più usata: ora si elimina subito con Annulla).
function askDeleteOld(s){
  const ic=$("cfIco");ic.className="ico";glass(ic,s.color,true);ic.innerHTML=svgIco(s.icon);
  $("cfTitle").textContent="Eliminare \u201C"+s.name+"\u201D?";
  $("cfText").textContent="Verrà rimosso da elenco, medusa e calendario."+(s.active?" Se l'hai solo disdetto puoi disattivarlo e tenerlo nello storico.":"");
  $("cfOff").hidden=!s.active;
  $("cfScrim").classList.add("open");
  $("cfYes").onclick=()=>{$("cfScrim").classList.remove("open");if(editingId===s.id)closeForm();remove(s.id);};
  $("cfOff").onclick=()=>{$("cfScrim").classList.remove("open");if(editingId===s.id)closeForm();save(Object.assign({},s,{active:false,updated:Date.now()}));};
}
