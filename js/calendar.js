/* ==========================================================================
   Medusa Tracker · js/calendar.js
   Calendario: griglia del mese, rinnovi del giorno (scorrevoli come in Home), cambio mese
   I file JS condividono le stesse variabili globali: vanno caricati
   nell'ordine indicato in index.html.
   ========================================================================== */
"use strict";

/* ================= calendario ================= */
// Disegna il calendario del mese mostrato (calY/calM) e l'elenco dei rinnovi sotto.
// calSel = giorno selezionato (0 = tutto il mese).
function renderCal(){
  if(calY==null){const t=today();calY=t.getFullYear();calM=t.getMonth();}
  const first=new Date(calY,calM,1), days=new Date(calY,calM+1,0).getDate(), t=today();
  $("calYear").textContent=calY; $("calMonth").textContent=first.toLocaleDateString(LOC(),{month:"long"});
  const isThisMonth=calY===t.getFullYear()&&calM===t.getMonth();
  $("todayBtn").style.visibility=(isThisMonth&&(!calSel||calSel===t.getDate()))?"hidden":"";
  // occ[giorno] = abbonamenti che si rinnovano quel giorno; tot = spesa del mese; left = ancora da pagare
  const occ={}; let tot=0,left=0;
  subs.filter(s=>s.active).forEach(s=>occurrencesInMonth(s,calY,calM).forEach(d=>{const k=d.getDate();(occ[k]=occ[k]||[]).push(s);const p=eurPrice(s);tot+=p;if(d>=t)left+=p;}));
  const trialOn={}; if(settings.trials) subs.filter(s=>s.active&&s.trialEnd).forEach(s=>{const d=parseD(s.trialEnd);if(d.getFullYear()===calY&&d.getMonth()===calM)(trialOn[d.getDate()]=trialOn[d.getDate()]||[]).push(s);});
  $("calTot").textContent=eur(tot); $("calLeft").textContent=eur(left);
  const past=new Date(calY,calM+1,0)<t, future=first>t;
  $("calLeftLbl").textContent=past?"Mese concluso":future?"Da pagare":"Ancora da pagare";
  const wd=lang()==="en"?["M","T","W","T","F","S","S"]:["L","M","M","G","V","S","D"];
  const weIdx=settings.weekStart===1?[5,6]:[0,6];
  $("calWd").replaceChildren(...wd.map((w,i)=>{const e=document.createElement("div");e.textContent=w;if(weIdx.includes(i))e.className="we";return e;}));
  // griglia dei giorni: caselle vuote prima del giorno 1, poi un pulsante per giorno con i pallini colorati
  const G=$("calGrid"); G.replaceChildren();
  const lead=(first.getDay()-settings.weekStart+7)%7;
  for(let i=0;i<lead;i++){const e=document.createElement("div");e.className="day out";G.appendChild(e);}
  if(calSel==null&&isThisMonth) calSel=t.getDate();
  for(let d=1;d<=days;d++){
    const b=document.createElement("button");b.type="button";b.className="day";
    const dow=new Date(calY,calM,d).getDay();
    if(dow===0||dow===6)b.classList.add("we");
    if(isThisMonth&&d===t.getDate())b.classList.add("today"); if(calSel===d)b.classList.add("sel");
    b.innerHTML='<span class="dn num"></span><span class="dots"></span>';b.firstChild.textContent=d;
    (occ[d]||[]).slice(0,3).forEach(s=>{const o=document.createElement("span");o.className="dot";o.style.background=s.color;b.lastChild.appendChild(o);});
    if(trialOn[d]){const o=document.createElement("span");o.className="dot";o.style.background="transparent";o.style.boxShadow="inset 0 0 0 1.5px #BF5AF2";b.lastChild.appendChild(o);}
    b.setAttribute("aria-label",d+(occ[d]?": "+occ[d].map(s=>s.name).join(", "):""));
    if(trialOn[d])b.setAttribute("aria-label",b.getAttribute("aria-label")+", fine prova");
    b.onclick=()=>{calSel=d;renderCal();};
    G.appendChild(b);
  }
  // elenco sotto il calendario: i rinnovi del giorno scelto, o di tutto il mese
  const L=$("calList"), items=[];
  if(calSel){
    const dd=new Date(calY,calM,calSel);
    $("calListTitle").textContent=dd.toLocaleDateString(LOC(),{weekday:"long",day:"numeric",month:"long"}).replace(/^./,c=>c.toUpperCase());
    (occ[calSel]||[]).forEach(s=>items.push([s,dd])); (trialOn[calSel]||[]).forEach(s=>items.push([s,dd,true]));
  } else {
    $("calListTitle").textContent="Rinnovi di "+first.toLocaleDateString(LOC(),{month:"long"});
    Object.keys(occ).map(Number).sort((a,b)=>a-b).forEach(k=>occ[k].forEach(s=>items.push([s,new Date(calY,calM,k)])));
  }
  if(!items.length){const e=document.createElement("div");e.className="ev";e.style.cursor="default";e.innerHTML='<span></span><span class="ev-sub">Nessun rinnovo</span><span></span>';L.replaceChildren(e);return;}
  L.replaceChildren(...items.map(([s,d,isTrial])=>{
    const b=document.createElement("button");b.type="button";b.className="ev"+(s.active?"":" off");
    b.innerHTML='<span class="ev-bar"></span><span><div class="ev-name"></div><div class="ev-sub"></div></span><span class="ev-price num"></span>';
    b.querySelector(".ev-bar").style.background=s.color;
    b.querySelector(".ev-name").textContent=s.name;
    const n=daysTo(d);
    b.querySelector(".ev-sub").textContent=(calSel?"Rinnovo":d.toLocaleDateString(LOC(),{weekday:"short",day:"numeric"}))+" · "+(n<0?"pagato":n===0?"oggi":CAD[s.cycle||"m"].toLowerCase());
    b.querySelector(".ev-price").textContent=eur(eurPrice(s));
    if(isTrial){b.querySelector(".ev-sub").textContent="Fine prova gratuita";b.querySelector(".ev-sub").classList.add("trial");b.querySelector(".ev-bar").style.background="#BF5AF2";b.querySelector(".ev-price").textContent="";}
    // come in Home: scorri a destra per attivare/disattivare, a sinistra per eliminare
    b.addEventListener("click",()=>{if(b.dataset.swiped){delete b.dataset.swiped;return;}openForm(s);});
    return isTrial?b:swipeWrap(b,s);}));
}
// Passa al mese precedente o successivo con una piccola animazione.
function shiftMonth(d){
  const G=$("calGrid");
  const go=()=>{calM+=d;if(calM<0){calM=11;calY--;}if(calM>11){calM=0;calY++;}const t=today();calSel=(calY===t.getFullYear()&&calM===t.getMonth())?t.getDate():1;renderCal();};
  if(reduce){go();return;}
  G.classList.add(d>0?"slide-l":"slide-r");
  setTimeout(()=>{go();G.classList.add("noanim");G.classList.remove("slide-l","slide-r");G.classList.add(d>0?"slide-r":"slide-l");
    G.offsetWidth;G.classList.remove("noanim");G.classList.remove("slide-l","slide-r");},200);
}
$("prevM").onclick=()=>shiftMonth(-1);
$("todayBtn").onclick=()=>{const t=today();calY=t.getFullYear();calM=t.getMonth();calSel=t.getDate();renderCal();};
$("nextM").onclick=()=>shiftMonth(1);
(function(){let x0=0,y0=0,act=false;const G=$("calGrid");
  G.addEventListener("pointerdown",e=>{x0=e.clientX;y0=e.clientY;act=true;});
  G.addEventListener("pointerup",e=>{if(!act)return;act=false;const dx=e.clientX-x0,dy=e.clientY-y0;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3){G.dataset.swiped="1";setTimeout(()=>delete G.dataset.swiped,300);shiftMonth(dx<0?1:-1);}});
  G.addEventListener("pointercancel",()=>{act=false;});
  G.addEventListener("click",e=>{if(G.dataset.swiped){e.stopPropagation();e.preventDefault();}},true);
})();
