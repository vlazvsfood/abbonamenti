/* ==========================================================================
   Medusa Tracker · js/main.js
   Avvio dell'app e comportamenti globali: chiudere le schede trascinando, bloccare la pagina sotto le schede,
   adattare le schede alla tastiera, Esc / tasto Indietro, correzione dello schermo dopo la tastiera su iPhone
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
  let y0=0,dy=0,on=false,t0=0;
  const close=()=>{ if(scrim.id==="edScrim") closeForm(); else scrim.classList.remove("open"); };
  const reset=()=>{on=false;dy=0;sheet.classList.remove("dragging");sheet.style.transform="";};
  sheet.addEventListener("touchstart",e=>{if(e.touches.length>1){reset();return;}const t=e.touches[0];y0=t.clientY;dy=0;t0=Date.now();
    const inBar=!!e.target.closest(".grab,.sheet-bar"); on=(inBar||sheet.scrollTop<=0) && !e.target.closest("input,select,textarea");},{passive:true});
  sheet.addEventListener("touchmove",e=>{if(!on)return;dy=e.touches[0].clientY-y0;
    if(dy<=0){sheet.style.transform="";return;} if(sheet.scrollTop>0&&!e.target.closest(".grab,.sheet-bar")){reset();return;}
    if(e.cancelable)e.preventDefault(); sheet.classList.add("dragging"); sheet.style.transform="translateY("+dy+"px)";},{passive:false});
  sheet.addEventListener("touchend",()=>{if(!on)return;on=false;sheet.classList.remove("dragging");
    const fast=dy>60&&(Date.now()-t0)<250;
    if(dy>130||fast){sheet.classList.add("snapback");sheet.style.transform="translateY(110%)";setTimeout(()=>{close();sheet.classList.remove("snapback");sheet.style.transform="";},280);}
    else if(dy>0){sheet.classList.add("snapback");sheet.style.transform="";setTimeout(()=>sheet.classList.remove("snapback"),300);} });
  // iOS può interrompere un gesto (tastiera, selettore data, notifiche): la scheda torna al suo posto
  sheet.addEventListener("touchcancel",reset,{passive:true});
  // con il mouse: trascinando la maniglia
  const grab=sheet.querySelector(".grab"); let md=false,my=0,mdy=0;
  if(grab){grab.style.cursor="grab";
    grab.addEventListener("mousedown",e=>{md=true;my=e.clientY;mdy=0;sheet.classList.add("dragging");});
    window.addEventListener("mousemove",e=>{if(!md)return;mdy=Math.max(0,e.clientY-my);sheet.style.transform="translateY("+mdy+"px)";});
    window.addEventListener("mouseup",()=>{if(!md)return;md=false;sheet.classList.remove("dragging");if(mdy>130)close();sheet.style.transform="";mdy=0;});}
});

/* blocca lo scorrimento della pagina sotto quando è aperta una scheda o un avviso.
   Niente "body fisso": su iPhone, insieme alla tastiera, poteva lasciare la pagina bloccata dopo la chiusura. */
const overlayOpen=()=>!!document.querySelector(".scrim.open,.alert-scrim.open,.info-scrim.open");
(function(){const html=document.documentElement; let lockedY=null;
  function sync(){const open=overlayOpen();
    const sheet=$("edScrim").classList.contains("open");
    if(sheet&&!html.classList.contains("sheet-open")){document.querySelector("main").style.transformOrigin="50% "+(pageY()+innerHeight*0.45)+"px";html.classList.add("sheet-open");}
    else if(!sheet) html.classList.remove("sheet-open");
    if(open&&lockedY===null){lockedY=pageY();html.classList.add("locked");}
    else if(!open&&lockedY!==null){
      const ae=document.activeElement; if(ae&&ae!==document.body&&ae.blur) ae.blur();   // chiude la tastiera
      html.classList.remove("locked"); const y=lockedY; lockedY=null;
      document.querySelectorAll(".sheet").forEach(s=>{s.classList.remove("dragging");if(!s.classList.contains("snapback"))s.style.transform="";});
      requestAnimationFrame(()=>{if(Math.abs(pageY()-y)>1)pageTo(y);});
    }}
  const mo=new MutationObserver(sync); document.querySelectorAll(".scrim,.alert-scrim,.info-scrim").forEach(e=>mo.observe(e,{attributes:true,attributeFilter:["class"]}));
  // con una scheda aperta si scorre solo dentro la scheda, mai la pagina sotto
  document.addEventListener("touchmove",e=>{if(lockedY===null||!e.cancelable)return;
    const sc=e.target.closest&&e.target.closest(".sheet,textarea"); if(sc&&sc.scrollHeight>sc.clientHeight+1)return; e.preventDefault();},{passive:false});
})();

/* le schede si adattano alla parte di schermo visibile: con la tastiera aperta restano sopra di essa,
   senza uscire in alto o in basso (come nelle app Apple) */
(function(){const vv=window.visualViewport; if(!vv) return;
  let raf=0;
  const fit=()=>{raf=0; document.documentElement.style.setProperty("--vvh",vv.height+"px");
    document.querySelectorAll(".scrim").forEach(s=>{
      if(s.classList.contains("open")){s.style.top=vv.offsetTop+"px";s.style.height=vv.height+"px";s.style.bottom="auto";}
      else if(s.style.height){s.style.top="";s.style.height="";s.style.bottom="";}
    });};
  const req=()=>{if(!raf)raf=requestAnimationFrame(fit);};
  vv.addEventListener("resize",req); vv.addEventListener("scroll",req);
  const mo=new MutationObserver(req); document.querySelectorAll(".scrim").forEach(e=>mo.observe(e,{attributes:true,attributeFilter:["class"]}));
  fit();
})();

/* "Altri dettagli": aprendolo, la scheda scorre per mostrarlo, senza uscire dallo schermo */
(function(){const d=$("moreBox"); if(!d) return;
  d.addEventListener("toggle",()=>{if(!d.open) return; const sh=d.closest(".sheet"); if(!sh) return;
    const bar=sh.querySelector(".sheet-bar"), top=d.offsetTop-(bar?bar.offsetHeight:0)-8;
    setTimeout(()=>{try{sh.scrollTo({top:Math.max(0,top),behavior:reduce?"auto":"smooth"});}catch(e){sh.scrollTop=top;}},40);});
})();

/* app sulla Home di iPhone: dopo che si chiude la tastiera, iOS a volte lascia lo schermo più corto
   (barra in basso troppo alta e fascia nera sotto) fino a quando l'app non viene chiusa.
   Se succede, si fa rimisurare la pagina nascondendola e mostrandola per un istante. */
(function(){
  const standalone=navigator.standalone||(window.matchMedia&&matchMedia("(display-mode: standalone)").matches);
  if(!standalone) return;
  let maxH=innerHeight;
  addEventListener("resize",()=>{if(innerHeight>maxH)maxH=innerHeight;});
  addEventListener("orientationchange",()=>{maxH=0;setTimeout(()=>{maxH=innerHeight;},400);});
  document.addEventListener("focusout",()=>{setTimeout(()=>{
    const a=document.activeElement; if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;   // tastiera ancora aperta
    if(innerHeight>=maxH-4) return;
    const m=document.querySelector("main"), y=pageY();
    m.style.display="none"; void m.offsetHeight; m.style.display=""; pageTo(y);
  },140);});
})();

/* chiude la cosa aperta più in alto: con Esc sul computer e con il tasto Indietro su Android */
function closeTop(){
  const open=id=>$(id).classList.contains("open");
  if(open("infoScrim")){$("infoScrim").classList.remove("open");return true;}
  if(open("gaScrim")){$("gaScrim").classList.remove("open");return true;}
  if(!$("crop").hidden){closeCrop();return true;}
  if(open("pfScrim")){$("pfScrim").classList.remove("open");return true;}
  if(open("cfScrim")){$("cfScrim").classList.remove("open");return true;}
  if(open("edScrim")){closeForm();return true;}
  if($("srchWrap").classList.contains("open")){closeSearch();return true;}
  return false;
}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&closeTop())e.preventDefault();});
// fuori da Claude: il tasto Indietro (Android, gesto indietro) chiude schede e sottopagine invece di uscire dall'app
if(!window.claude&&window.history&&history.pushState){
  let guard=false;
  const layerOpen=()=>overlayOpen()||$("srchWrap").classList.contains("open");
  const arm=()=>{if(!guard&&layerOpen()){try{history.pushState({medusa:1},"");guard=true;}catch(e){}}};
  const mo=new MutationObserver(arm);
  document.querySelectorAll(".scrim,.alert-scrim,.info-scrim,#srchWrap").forEach(e=>mo.observe(e,{attributes:true,attributeFilter:["class"]}));
  window.addEventListener("popstate",()=>{ if(!guard) return; guard=false; if(closeTop()) arm(); else history.back(); });
}

/* funzionamento offline: registra il service worker (solo quando l'app è su un sito suo, in https) */
if("serviceWorker" in navigator && location.protocol==="https:" && !window.claude){
  window.addEventListener("load",()=>{navigator.serviceWorker.register("sw.js").catch(()=>{});});
}
