/* ==========================================================================
   Tracker abbonamenti Medusa · js/main.js
   Avvio dell'app e comportamenti globali (blocco scorrimento, chiusura schede trascinando)
   I file JS condividono le stesse variabili globali: vanno caricati
   nell'ordine indicato in index.html.
   ========================================================================== */
"use strict";

/* ================= avvio ================= */
(function(){const done=()=>document.documentElement.classList.remove("fp");try{document.fonts.load('24px "Material Symbols Rounded"',"star").then(f=>{if(f&&f.length)done();});}catch(e){done();}})();
applyTheme(false); sizeStars(); sizeGlobe(); renderSet();
window.addEventListener("resize",()=>{sizeStars();sizeGlobe();});
initData(); requestAnimationFrame(loop); applyLang();
/* trascina giù una scheda per chiuderla */
document.querySelectorAll(".scrim").forEach(scrim=>{
  const sheet=scrim.querySelector(".sheet"); if(!sheet) return;
  let y0=0,dy=0,on=false,t0=0,fromTop=false;
  const close=()=>{ if(scrim.id==="edScrim") closeForm(); else scrim.classList.remove("open"); };
  sheet.addEventListener("touchstart",e=>{const t=e.touches[0];y0=t.clientY;dy=0;t0=Date.now();
    const inBar=!!e.target.closest(".grab,.sheet-bar"); fromTop=inBar||sheet.scrollTop<=0; on=fromTop && !e.target.closest("input,select,textarea");},{passive:true});
  sheet.addEventListener("touchmove",e=>{if(!on)return;dy=e.touches[0].clientY-y0;
    if(dy<=0){sheet.style.transform="";return;} if(sheet.scrollTop>0&&!e.target.closest(".grab,.sheet-bar")){on=false;return;}
    e.preventDefault(); sheet.classList.add("dragging"); sheet.style.transform="translateY("+dy+"px)";},{passive:false});
  sheet.addEventListener("touchend",()=>{if(!on)return;on=false;sheet.classList.remove("dragging");
    const fast=dy>60&&(Date.now()-t0)<250;
    if(dy>130||fast){sheet.classList.add("back");sheet.style.transform="translateY(110%)";setTimeout(()=>{close();sheet.classList.remove("back");sheet.style.transform="";},280);}
    else{sheet.classList.add("back");sheet.style.transform="";setTimeout(()=>sheet.classList.remove("back"),300);} });
  // con il mouse: trascinando la maniglia
  const grab=sheet.querySelector(".grab"); let md=false,my=0;
  if(grab){grab.style.cursor="grab";grab.parentElement.style.position=grab.parentElement.style.position;
    grab.addEventListener("mousedown",e=>{md=true;my=e.clientY;sheet.classList.add("dragging");});
    window.addEventListener("mousemove",e=>{if(!md)return;const d=Math.max(0,e.clientY-my);sheet.style.transform="translateY("+d+"px)";dy=d;});
    window.addEventListener("mouseup",()=>{if(!md)return;md=false;sheet.classList.remove("dragging");if(dy>130){close();}sheet.style.transform="";dy=0;});}
});
/* blocca lo scorrimento della pagina sotto quando è aperta una scheda o un avviso */
(function(){let lockedY=null;
  function sync(){const open=!!document.querySelector(".scrim.open,.alert-scrim.open,.info-scrim.open"), html=document.documentElement;
    if(open&&lockedY===null){lockedY=window.scrollY;document.body.style.top=(-lockedY)+"px";html.classList.add("locked");}
    else if(!open&&lockedY!==null){html.classList.remove("locked");document.body.style.top="";window.scrollTo(0,lockedY);lockedY=null;}}
  const mo=new MutationObserver(sync); document.querySelectorAll(".scrim,.alert-scrim,.info-scrim").forEach(e=>mo.observe(e,{attributes:true,attributeFilter:["class"]}));
})();

/* funzionamento offline: registra il service worker (solo quando l'app è su un sito suo, in https) */
if("serviceWorker" in navigator && location.protocol==="https:" && !window.claude){
  window.addEventListener("load",()=>{navigator.serviceWorker.register("sw.js").catch(()=>{});});
}
