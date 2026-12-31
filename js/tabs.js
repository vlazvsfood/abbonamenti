/* ==========================================================================
   Medusa Tracker · js/tabs.js
   Barra in basso e selettori a pillola (scorrevoli e trascinabili), passaggio animato tra le pagine,
   swipe a destra/sinistra per cambiare pagina
   I file JS condividono le stesse variabili globali: vanno caricati
   nell'ordine indicato in index.html.
   ========================================================================== */
"use strict";

/* ================= tab ================= */
/* ===== cursori scorrevoli e trascinabili (barra e controlli segmentati) ===== */
const thumbs=[];
// Pillola scorrevole per la barra in basso e i selettori (Auto/Giorno/Notte…): si può anche trascinare.
function makeSlider(box,thumb,btnSel,selAttr,inset,liquid){
  const btns=()=>[...box.querySelectorAll(btnSel)];
  const st={x:null,w:0};
  function geom(b){return {x:b.offsetLeft+inset,w:b.offsetWidth-inset*2};}
  function setPos(x,w,sx){thumb.style.width=w+"px";thumb.style.transform="translateX("+x+"px)"+(sx?" scaleX("+sx+")":"");st.x=x;st.w=w;}
  function place(anim){
    const b=btns().find(x=>x.getAttribute(selAttr)==="true"); if(!b||!b.offsetWidth) return;
    const g=geom(b), from=st.x;
    if(!anim||from==null||reduce){thumb.classList.add("drag");setPos(g.x,g.w);thumb.offsetWidth;thumb.classList.remove("drag");return;}
    if(from===g.x){setPos(g.x,g.w);return;}
    if(liquid&&thumb.animate){
      thumb.classList.add("drag");
      const mid=(from+g.x)/2;
      const an=thumb.animate([{transform:"translateX("+from+"px)",width:st.w+"px"},{transform:"translateX("+mid+"px) scale(1.08,.94)",width:(st.w+g.w)/2+"px",offset:.45},{transform:"translateX("+g.x+"px) scale(.98,1.02)",width:g.w+"px",offset:.78},{transform:"translateX("+g.x+"px)",width:g.w+"px"}],{duration:560,easing:"cubic-bezier(.3,.9,.4,1)"});
      setPos(g.x,g.w); an.onfinish=()=>thumb.classList.remove("drag");
    } else setPos(g.x,g.w);
  }
  // trascinamento
  let down=false,moved=false,x0=0,start=0,suppress=false;
  box.addEventListener("pointerdown",e=>{if(e.button)return;down=true;moved=false;x0=e.clientX;start=st.x||0;});
  box.addEventListener("pointermove",e=>{if(!down)return;const dx=e.clientX-x0;
    if(!moved){if(Math.abs(dx)<7)return;moved=true;thumb.classList.add("drag");try{box.setPointerCapture(e.pointerId);}catch(_){}
      // il cursore parte dal pulsante toccato se non era quello selezionato
    }
    const bs=btns(), lo=geom(bs[0]).x, hi=geom(bs[bs.length-1]).x;
    let x=start+dx; if(x<lo)x=lo-(lo-x)*0.2; if(x>hi)x=hi+(x-hi)*0.2;
    const near=bs.reduce((a,b)=>Math.abs(geom(b).x-x)<Math.abs(geom(a).x-x)?b:a,bs[0]);
    setPos(x,geom(near).w,liquid?1.12:1);
    bs.forEach(b=>b.classList.toggle("hover",b===near));});
  const up=()=>{if(!down)return;down=false;if(!moved)return;suppress=true;setTimeout(()=>suppress=false,0);
    thumb.classList.remove("drag");const bs=btns();bs.forEach(b=>b.classList.remove("hover"));
    const near=bs.reduce((a,b)=>Math.abs(geom(b).x-st.x)<Math.abs(geom(a).x-st.x)?b:a,bs[0]);
    if(near.getAttribute(selAttr)!=="true") near.click(); else place(false);};
  box.addEventListener("pointerup",up);box.addEventListener("pointercancel",up);
  box.addEventListener("click",e=>{if(suppress){e.stopPropagation();e.preventDefault();}},true);
  new MutationObserver(()=>place(true)).observe(box,{subtree:true,attributes:true,attributeFilter:[selAttr]});
  thumbs.push(place); requestAnimationFrame(()=>place(false));
}
// Rimette ogni pillola sotto il pulsante selezionato.
function placeAllThumbs(){thumbs.forEach(f=>f(false));}
document.querySelectorAll(".seg").forEach(seg=>{const t=document.createElement("span");t.className="seg-thumb";t.setAttribute("aria-hidden","true");seg.prepend(t);makeSlider(seg,t,"button","aria-pressed",0,true);});
makeSlider($("tabbar"),$("tabInd"),".tab","aria-selected",3,true);
$("tabInd").style.height="46px";
window.addEventListener("resize",()=>requestAnimationFrame(placeAllThumbs));
/* cambio sezione morbido, come su iOS: toccando la barra le sezioni si dissolvono l'una nell'altra,
   con lo swipe scivolano di lato. La vecchia resta sopra per un attimo (fissa, non cliccabile): nessuno "scatto". */
const VIEW_ORDER=["v-planet","v-det","v-cal","v-set"];
// Passaggio tra pagine: la pagina che sta uscendo e la sua animazione.
let leaving=null, nextSlide=false;
// Termina subito il passaggio in corso e nasconde la pagina vecchia.
function finishLeaving(){if(!leaving)return;const {el,an}=leaving;leaving=null;try{an.cancel();}catch(e){}
  el.hidden=true;el.style.cssText="";el.removeAttribute("aria-hidden");}
// Mostra un'altra pagina con l'animazione "a spinta" (dir: 1 avanti, -1 indietro).
function switchView(id,dir){
  finishLeaving();
  const cur=[...document.querySelectorAll(".view")].find(v=>!v.hidden), next=$(id);
  if(!next||cur===next) return;
  if(dir==null) dir=VIEW_ORDER.indexOf(id)>VIEW_ORDER.indexOf(cur&&cur.id)?1:-1;
  const show=()=>{next.hidden=false;pageTo(0);if(id==="v-planet")sizeGlobe();hideQuick();placeAllThumbs();};
  if(!cur||reduce||!next.animate){if(cur)cur.hidden=true;show();return;}
  if(cur.getAnimations) cur.getAnimations().forEach(a=>{try{a.finish();}catch(e){}});   // tocchi rapidi: chiude il passaggio precedente
  const r=cur.getBoundingClientRect();
  cur.style.cssText="position:fixed;left:"+r.left+"px;top:"+r.top+"px;width:"+r.width+"px;margin:0;pointer-events:none;z-index:0";
  cur.setAttribute("aria-hidden","true");
  show();
  // passaggio "a spinta", come nelle app Apple: la nuova pagina entra intera dal lato del tocco,
  // la vecchia arretra di un terzo e si scurisce; stessa curva e stessa durata per tutte e due
  const W=Math.max(320,r.width), ease="cubic-bezier(.32,.72,0,1)", D=480;
  next.style.position="relative"; next.style.zIndex="1"; next.style.willChange="transform"; cur.style.willChange="transform,opacity";
  const an=cur.animate([{transform:"translateX(0)",opacity:1},{transform:"translateX("+(dir>0?-W*0.3:W*0.3)+"px)",opacity:0}],{duration:D,easing:ease,fill:"forwards"});
  leaving={el:cur,an}; an.onfinish=()=>{if(leaving&&leaving.el===cur)finishLeaving();};
  const inA=next.animate([{transform:"translateX("+(dir>0?W:-W)+"px)",opacity:1},{transform:"translateX(0)",opacity:1}],{duration:D,easing:ease});
  inA.onfinish=inA.oncancel=()=>{next.style.position="";next.style.zIndex="";next.style.willChange="";};
}
document.querySelectorAll(".tab").forEach(t=>t.addEventListener("click",()=>{
  $("tabbar").classList.remove("mini");
  const target=t.dataset.v;
  if(t.getAttribute("aria-selected")==="true"){ if(pageY()>0) pageTo(0,!reduce); return; }
  document.querySelectorAll(".tab").forEach(x=>x.setAttribute("aria-selected",x===t));
  nextSlide=false;
  switchView(target);
}));
/* swipe orizzontale tra le 4 schede */
(function(){
  const NO=".info-float,.qcard,.orbit-wrap,.sw,.grid,.seg,.chart-wrap,.tabbar,input,select,textarea,.scrim,.alert-scrim,.info-scrim";
  let x0=0,y0=0,t0=0,ok=false;
  function go(dir){const tabs=[...document.querySelectorAll(".tab")],i=tabs.findIndex(t=>t.getAttribute("aria-selected")==="true"),j=i+dir;
    if(j<0||j>=tabs.length)return; nextSlide=true; tabs[j].click();}
  function start(x,y,target){const edge=x<28||x>innerWidth-28;ok=(edge||!target.closest(NO))&&!document.querySelector(".scrim.open,.alert-scrim.open,.info-scrim.open");x0=x;y0=y;t0=Date.now();}
  function end(x,y){if(!ok)return;ok=false;const dx=x-x0,dy=y-y0;if(Date.now()-t0<700&&Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.6)go(dx<0?1:-1);}
  const m=document.querySelector("main");
  m.addEventListener("touchstart",e=>{const t=e.touches[0];start(t.clientX,t.clientY,e.target);},{passive:true});
  m.addEventListener("touchend",e=>{const t=e.changedTouches[0];end(t.clientX,t.clientY);},{passive:true});
  m.addEventListener("mousedown",e=>start(e.clientX,e.clientY,e.target));
  m.addEventListener("mouseup",e=>end(e.clientX,e.clientY));
})();
(function(){let lastY=pageY(),acc=0;const tb=$("tabbar");
  window.addEventListener("scroll",()=>{const y=pageY(),d=y-lastY;lastY=y;
    
    acc=(Math.sign(d)===Math.sign(acc))?acc+d:d;
    if(acc>14&&y>60)tb.classList.add("mini"); else if(acc<-14||y<30)tb.classList.remove("mini");},{passive:true});
  tb.addEventListener("click",()=>tb.classList.remove("mini"));
})();
$("totBtn").onclick=()=>{totalMode=totalMode==="y"?"m":"y";render();};
$("sortBtn").onclick=()=>{sortMode=sortMode==="next"?"cost":sortMode==="cost"?"name":"next";settings.sort=sortMode;saveSet();render();};
