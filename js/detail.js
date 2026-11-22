/* ==========================================================================
   Tracker abbonamenti Medusa · js/detail.js
   Scheda Dettaglio: righe compatte, ricerca, riepilogo del mese, budget, statistiche
   I file JS condividono le stesse variabili globali: vanno caricati
   nell'ordine indicato in index.html.
   ========================================================================== */
"use strict";

/* ================= dettaglio ================= */
let detMode=settings.defView||"m";
const CAD={m:"Mensile",b:"Ogni 2 mesi",q:"Trimestrale",s:"Semestrale",y:"Annuale",w:"Settimanale"};
function drowEl(s){
  const r=document.createElement("div");r.className="drow"+(s.active?"":" off");r.setAttribute("role","button");r.tabIndex=0;
  r.setAttribute("aria-label",s.name+", "+CAD[s.cycle||"m"]);
  const ic=document.createElement("div");ic.className="dico";glass(ic,s.color);ic.innerHTML=svgIco(s.icon);
  const mid=document.createElement("div");const nm=document.createElement("div");nm.className="d-name";nm.textContent=s.name;
  const cd=document.createElement("div");cd.className="d-cad";const extra=[];if(s.cycle!==(detMode==="m"?"m":"y")||(settings.fx&&s.cur&&s.cur!=="EUR"))extra.push(origPrice(s));if(settings.shared&&Number(s.people)>1)extra.push("1/"+s.people);
  if(settings.hist&&s.history&&s.history.length){const d=(Number(s.price)||0)-s.history[s.history.length-1].p;if(Math.abs(d)>0.004)extra.push((d>0?"↑ +":"↓ ")+eur(Math.abs(d)).replace("-",""));}
  cd.textContent=CAD[s.cycle||"m"]+(extra.length?" · "+extra.join(" · "):"");
  if(settings.trials&&s.trialEnd&&parseD(s.trialEnd)>=today()){cd.textContent="Prova fino al "+fmtDate(parseD(s.trialEnd));cd.classList.add("trial");}mid.append(nm,cd);
  const pr=document.createElement("div");pr.className="d-price num";pr.textContent=eur(detMode==="m"?monthly(s):annual(s));
  const sm=document.createElement("small");sm.textContent=detMode==="m"?"al mese":"all'anno";pr.appendChild(sm);
  const tg=document.createElement("button");tg.type="button";tg.className="tg";tg.setAttribute("role","switch");tg.setAttribute("aria-checked",s.active);tg.setAttribute("aria-label",(s.active?"Disattiva ":"Attiva ")+s.name);
  tg.addEventListener("pointerdown",e=>e.stopPropagation());
  tg.onclick=e=>{e.stopPropagation();tg.setAttribute("aria-checked",!s.active);setTimeout(()=>save(Object.assign({},s,{active:!s.active,updated:Date.now()})),180);};
  r.append(ic,mid,pr,tg);
  const open=()=>{if(r.dataset.swiped){delete r.dataset.swiped;return;}openForm(s);};
  r.addEventListener("click",open);r.addEventListener("keydown",e=>{if(e.key==="Enter")open();});
  return swipeWrap(r,s,true);
}
let srchQ="";
function matchQ(s){if(!srchQ)return true;const q=srchQ.toLowerCase();return [s.name,s.cat,s.pay,CAD[s.cycle||"m"]].some(v=>v&&String(v).toLowerCase().includes(q));}
function renderMonthSum(){
  const t=today(), y=t.getFullYear(), m=t.getMonth(); let tot=0,n=0,left=0,nl=0;
  subs.filter(x=>x.active).forEach(x=>occurrencesInMonth(x,y,m).forEach(d=>{const p=eurPrice(x);tot+=p;n++;if(d>=t){left+=p;nl++;}}));
  const mn=new Date(y,m,1).toLocaleDateString(LOC(),{month:"long"}); $("msMonth").textContent=mn.charAt(0).toUpperCase()+mn.slice(1);
  $("msTot").textContent=eur(tot); $("msBar").style.width=(tot?((tot-left)/tot*100):0).toFixed(1)+"%";
  $("msSub").textContent=(n===1?"1 rinnovo":n+" rinnovi")+" · "+(nl?(nl===1?"1 ancora da pagare":nl+" ancora da pagare")+" ("+eur(left)+")":"tutti pagati");
}
function renderDet(){
  renderMonthSum();
  const allAct=subs.filter(s=>s.active), allOff=subs.filter(s=>!s.active);
  const act=allAct.filter(matchQ).sort((a,b)=>annual(b)-annual(a)), off=allOff.filter(matchQ).sort((a,b)=>a.name.localeCompare(b.name));
  $("detM").setAttribute("aria-pressed",detMode==="m");$("detY").setAttribute("aria-pressed",detMode==="y");
  const L=$("detList");
  if(!act.length){const e=document.createElement("div");e.className="drow";e.style.cursor="default";e.innerHTML='<span></span><span class="d-cad"></span>';e.lastChild.textContent=srchQ?(off.length?"Nessun attivo per questa ricerca":"Nessun risultato"):"Nessun abbonamento attivo. Tocca + per aggiungerne uno.";L.replaceChildren(e);}
  else L.replaceChildren(...act.map(drowEl));
  $("detOff").hidden=$("detOffLbl").hidden=!off.length; $("detOff").replaceChildren(...off.map(drowEl));
  const tm=allAct.reduce((a,s)=>a+monthly(s),0);
  $("detTotLbl").textContent=detMode==="m"?"Totale mensile":"Totale annuale";
  $("detTot").textContent=eur(detMode==="m"?tm:tm*12);
  $("detCount").textContent=allAct.length+(allAct.length===1?" abbonamento attivo":" abbonamenti attivi");
  // budget
  const bOn=settings.budgetOn&&settings.budget>0; $("bgCard").hidden=!bOn;
  if(bOn){const pc=tm/settings.budget;$("bgTxt").textContent=eur(tm)+" / "+eur(settings.budget);
    const bar=$("bgBar");bar.style.width=Math.min(100,pc*100).toFixed(1)+"%";bar.style.background=pc>1?"var(--red)":pc>0.85?"#FF9F0A":"#34C759";
    $("bgSub").textContent=pc>1?"Hai superato il budget di "+eur(tm-settings.budget)+" al mese.":"Ti restano "+eur(settings.budget-tm)+" al mese ("+Math.round((1-pc)*100)+"%).";
    $("bgSub").classList.toggle("over",!!(pc>1));}
  $("detTot").classList.toggle("over",!!(bOn&&tm>settings.budget&&detMode==="m"));
  // statistiche per categoria
  $("statCard").hidden=!settings.stats||!act.length;
  if(settings.stats&&act.length){const by={};act.forEach(x=>{const c=x.cat||"Altro";by[c]=(by[c]||0)+monthly(x);});
    const tot=tm||1, f=detMode==="m"?1:12;
    $("statRows").replaceChildren(...Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([c,v])=>{const r=document.createElement("div");r.className="st-row";
      r.innerHTML='<span><span class="cn"></span><span class="pc"></span></span><span class="num cv"></span><div class="bar"><span></span></div>';
      r.querySelector(".cn").textContent=c;r.querySelector(".pc").textContent=Math.round(v/tot*100)+"%";r.querySelector(".cv").textContent=eur(v*f);
      r.querySelector(".bar span").style.width=(v/tot*100).toFixed(1)+"%";return r;}));}
}
