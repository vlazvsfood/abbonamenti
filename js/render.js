/* ==========================================================================
   Medusa Tracker · js/render.js
   Disegno della Home (elenco, servizi suggeriti), grafico della spesa annua e prossimi 30 giorni
   I file JS condividono le stesse variabili globali: vanno caricati
   nell'ordine indicato in index.html.
   ========================================================================== */
"use strict";

/* ================= render ================= */
function yearEvents(){
  const y=today().getFullYear(), ev=[];
  subs.filter(x=>x.active).forEach(x=>{for(let m=0;m<12;m++)occurrencesInMonth(x,y,m).forEach(d=>ev.push([d,eurPrice(x)]));});
  return ev.sort((a,b)=>a[0]-b[0]);
}
// Grafico della spesa annua: di quanti mesi è spostato il periodo mostrato.
let chOff=0; // spostamento della finestra in mesi
// Disegna il grafico della spesa (12 mesi) con il punto di oggi.
function renderChart(){
  $("chartCard").hidden=settings.chart===false; if(settings.chart===false) return;
  const t=today(), sM=new Date(t.getFullYear(),t.getMonth()-8+chOff,1), eM=new Date(sM.getFullYear(),sM.getMonth()+12,1);
  const span=(eM-sM)||1, ev=[];
  subs.filter(x=>x.active).forEach(x=>{for(let k=0;k<12;k++){const m=new Date(sM.getFullYear(),sM.getMonth()+k,1);occurrencesInMonth(x,m.getFullYear(),m.getMonth()).forEach(d=>ev.push([d,eurPrice(x)]));}});
  ev.sort((a,b)=>a[0]-b[0]);
  const total=ev.reduce((a,e)=>a+e[1],0), tot1=total||1;
  const W=320,H=120,pad=8, X=d=>Math.max(0,Math.min(W,((d-sM)/span)*W)), Y=v=>H-pad-(v/tot1)*(H-pad*2-6);
  const tIn=t>=sM&&t<eM, cut=t<sM?sM:(t>=eM?eM:t);
  let cum=0, past="M0,"+Y(0), fut="";
  ev.forEach(([d,v])=>{const x=X(d).toFixed(1);
    if(d<=t){past+=" L"+x+","+Y(cum).toFixed(1);cum+=v;past+=" L"+x+","+Y(cum).toFixed(1);}
    else{if(!fut)fut="M"+X(cut).toFixed(1)+","+Y(cum).toFixed(1);const c0=cum;cum+=v;fut+=" L"+x+","+Y(c0).toFixed(1)+" L"+x+","+Y(cum).toFixed(1);} });
  const spent=ev.filter(e=>e[0]<=t).reduce((a,e)=>a+e[1],0);
  const cx_=X(cut).toFixed(1), cy_=Y(spent).toFixed(1);
  past+=" L"+cx_+","+cy_; if(fut)fut+=" L"+W+","+Y(cum).toFixed(1); else if(t<eM) fut="M"+cx_+","+cy_+" L"+W+","+cy_;
  const area=past+" L"+cx_+","+H+" L0,"+H+" Z";
  const g=isDark?"#3DDC97":"#1FAF6E", gl=isDark?"rgba(255,255,255,.05)":"rgba(0,0,0,.05)", yl=isDark?"rgba(255,255,255,.35)":"rgba(0,0,0,.3)";
  let grid="", yrs=[];
  for(let k=1;k<12;k++){const m=new Date(sM.getFullYear(),sM.getMonth()+k,1),x=X(m).toFixed(1);
    if(m.getMonth()===0){grid+='<line x1="'+x+'" y1="0" x2="'+x+'" y2="'+H+'" stroke="'+yl+'" stroke-width="1.2" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>';yrs.push([x,m.getFullYear()]);}
    else grid+='<line x1="'+x+'" y1="0" x2="'+x+'" y2="'+H+'" stroke="'+gl+'" stroke-width="1" vector-effect="non-scaling-stroke"/>';}
  const L=lang()==="en"?"JFMAMJJASOND":"GFMAMGLASOND";
  $("chAxis").replaceChildren(...Array.from({length:12},(_,k)=>{const m=new Date(sM.getFullYear(),sM.getMonth()+k,1),e=document.createElement("span");e.textContent=L[m.getMonth()];
    if(m.getMonth()===0&&k>0)e.className="ny"; if(tIn&&m.getFullYear()===t.getFullYear()&&m.getMonth()===t.getMonth())e.className=(e.className+" now").trim(); return e;}));
  $("chart").innerHTML=grid+'<defs><linearGradient id="chg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+g+'" stop-opacity=".42"/><stop offset="1" stop-color="'+g+'" stop-opacity="0"/></linearGradient></defs>'+
    (t>=sM?'<path d="'+area+'" fill="url(#chg)"/>':'')+
    (fut?'<path d="'+fut+'" fill="none" stroke="'+(isDark?"rgba(255,255,255,.32)":"rgba(0,0,0,.25)")+'" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>':'')+
    (t>=sM?'<path d="'+past+'" fill="none" stroke="'+g+'" stroke-width="2.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>':'');
  const wrap=$("chWrap"); wrap.querySelectorAll(".ch-yr").forEach(e=>e.remove());
  yrs.forEach(([x,yy])=>{const e=document.createElement("span");e.className="ch-yr";e.textContent=yy;e.style.left=(x/W*100)+"%";wrap.appendChild(e);});
  const dot=document.getElementById("chDot")||Object.assign(document.createElement("span"),{id:"chDot",className:"ch-dot"});
  wrap.appendChild(dot); dot.hidden=!tIn; dot.style.left=(X(t)/W*100)+"%"; dot.style.top=(Y(spent)/H*100)+"%"; dot.style.setProperty("--g",g);
  const last=new Date(eM.getFullYear(),eM.getMonth(),0), fmtM=d=>d.toLocaleDateString(LOC(),{month:"short",year:"numeric"}).replace(".","");
  $("chRange").textContent=fmtM(sM)+" – "+fmtM(last);
  const fullPast=t>=eM, fullFut=t<sM;
  $("chLbl").textContent=fullFut?"Da pagare":"Speso";
  $("chVal").textContent=eur(fullFut?total:spent); $("chVal").style.color=fullFut?"var(--ink)":g;
  $("chPl").textContent=fullPast?"Totale periodo":fullFut?"Totale periodo":"Totale periodo (previsto)";
  $("chProj").textContent=eur(total);
  $("chNow").hidden=chOff===0;
}
// Sposta il periodo del grafico avanti o indietro di un mese.
function shiftChart(d){
  const w=$("chWrap");
  if(reduce){chOff+=d;renderChart();return;}
  w.classList.add("sl",d>0?"out-l":"out-r");
  setTimeout(()=>{chOff+=d;renderChart();w.classList.remove("sl","out-l","out-r");w.classList.add(d>0?"out-r":"out-l");w.offsetWidth;w.classList.add("sl");w.classList.remove("out-l","out-r");setTimeout(()=>w.classList.remove("sl"),260);},200);
}
// Riquadro "Prossimi 30 giorni" in Home.
function renderNext30(){
  $("nextCard").hidden=!settings.next30; if(!settings.next30) return;
  const t=today(), end=new Date(t); end.setDate(end.getDate()+30); const items=[];
  subs.filter(x=>x.active).forEach(x=>{for(let k=0;k<2;k++){const m=new Date(t.getFullYear(),t.getMonth()+k,1);occurrencesInMonth(x,m.getFullYear(),m.getMonth()).forEach(d=>{if(d>=t&&d<end)items.push([d,x]);});}});
  items.sort((a,b)=>a[0]-b[0]);
  $("n30Val").textContent=eur(items.reduce((a,i)=>a+eurPrice(i[1]),0)); $("n30Cnt").textContent=items.length+(items.length===1?" rinnovo":" rinnovi");
  $("n30List").replaceChildren(...items.slice(0,6).map(([d,x])=>{const r=document.createElement("div");r.className="n30";r.innerHTML='<span class="n30-dot"></span><span class="n30-n"></span><span class="n30-d"></span><span class="num n30-p"></span>';
    r.firstChild.style.background=x.color;r.children[1].textContent=x.name;r.children[2].textContent=fmtDate(d);r.children[3].textContent=eur(eurPrice(x));return r;}));
}
// pulsanti dei servizi suggeriti (Netflix, Spotify…)
function fillChips(c){c.replaceChildren();
  // "Nuovo": abbonamento vuoto, come il + in alto a destra
  const nb=document.createElement("button");nb.type="button";nb.className="chip chip-new";
  nb.innerHTML='<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg></i><span>Nuovo</span>';
  nb.onclick=()=>openForm(); c.appendChild(nb);
  PRESETS.forEach(p=>{const b=document.createElement("button");b.type="button";b.className="chip";b.innerHTML='<i></i><span></span>';
    b.querySelector("i").innerHTML=svgIco(p[1]);glass(b.querySelector("i"),p[2]);b.querySelector("span").textContent=p[0];
    b.onclick=()=>openForm({name:p[0],icon:p[1],color:p[2],cat:p[3]});c.appendChild(b);});}
// Ridisegna tutta l'app dopo ogni modifica: Home, medusa, calendario, Dettaglio, grafico.
function render(){
  const act=subs.filter(s=>s.active), off=subs.filter(s=>!s.active);
  $("cntBadge").textContent=act.length; $("count").textContent=act.length; $("countLbl").textContent=act.length===1?"Attivo":"Attivi";
  const tm=act.reduce((a,s)=>a+monthly(s),0);
  $("total").textContent=eur(totalMode==="y"?tm*12:tm); $("totLbl").textContent=totalMode==="y"?"Totale annuale":"Totale mensile";
  $("sortLbl").textContent=sortMode==="next"?"Prossimo":sortMode==="cost"?"Costo":"Nome";
  const sorted=[...act].sort(sortMode==="next"?(a,b)=>(nextRenewal(a)||0)-(nextRenewal(b)||0):sortMode==="cost"?(a,b)=>annual(b)-annual(a):(a,b)=>a.name.localeCompare(b.name,"it"));
  const L=$("list");
  if(!subs.length){
    const e=document.createElement("div");e.className="empty";
    e.innerHTML='<strong>Aggiungi il primo abbonamento</strong><span>Tocca un servizio per partire: icona e colore li puoi cambiare.</span><div class="chips"></div>';
    fillChips(e.querySelector(".chips"));
    L.replaceChildren(e);
  } else if(!act.length){const e=document.createElement("div");e.className="empty";e.textContent="Nessun abbonamento attivo.";L.replaceChildren(e);}
  else L.replaceChildren(...sorted.map(s=>itemEl(s)));
  $("quickAdd").hidden=!subs.length; if(subs.length) fillChips($("quickChips"));
  $("offHead").hidden=!off.length; $("offList").replaceChildren(...off.map(s=>itemEl(s)));
  buildOrbs(); renderCal(); renderDet(); renderChart(); renderNext30();
}
