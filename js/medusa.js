/* ==========================================================================
   Medusa Tracker · js/medusa.js
   La medusa vista dall'alto: corpo, tentacoli (lunghezza = giorni, spessore = costo), scheda rapida
   I file JS condividono le stesse variabili globali: vanno caricati
   nell'ordine indicato in index.html.
   ========================================================================== */
"use strict";

/* ================= medusa vista dall'alto ================= */
// corpo: cresce col numero di abbonamenti attivi
// tentacolo: uno per abbonamento; lunghezza = giorni al rinnovo (1..30+), spessore = spesa annua
let orbData=[];
// Ordine casuale dei tentacoli, scelto a ogni apertura (così la medusa cambia aspetto).
const SHUF={};
// Lunghezza del tentacolo: più il rinnovo è vicino, più è corto (da oggi a 30+ giorni).
function tipRadius(d,R){const c=Math.max(1,Math.min(30,d)),rMin=Math.max(R*0.48,TIP*1.4),rMax=W/2-TIP*0.62-4;return rMin+(rMax-rMin)*(c-1)/29;}
// Crea le icone in punta ai tentacoli (una per abbonamento attivo).
function buildOrbs(){
  hideQuick(); const box=$("orbs"); box.replaceChildren();
  const prevLen={}; orbData.forEach(o=>prevLen[o.id]=o.len);
  orbData=[];
  // ordine casuale, nuovo a ogni apertura dell'app ma stabile durante l'uso
  const act=subs.filter(s=>s.active).map(s=>{const nd=nextRenewal(s);if(SHUF[s.id]==null)SHUF[s.id]=Math.random();return {s,d:nd?Math.max(0,daysTo(nd)):31};})
    .sort((a,b)=>SHUF[a.s.id]-SHUF[b.s.id]);
  $("hint").hidden=act.length>0;
  const n=act.length, maxA=Math.max(1,...act.map(o=>annual(o.s)||0));
  act.forEach(({s,d},i)=>{
    const b=document.createElement("button");b.type="button";b.className="orb";glass(b,s.color);
    b.setAttribute("aria-label",s.name+": rinnovo "+(d===0?"oggi":d>30?"tra più di 30 giorni":"tra "+d+" giorni")+", "+eur(annual(s))+" all'anno");
    b.innerHTML=svgIco(s.icon)+'<span class="tip-d"></span>';b.lastChild.textContent=d===0?"oggi":d>30?"30+":d+"g";
    b.addEventListener("click",e=>{e.stopPropagation();showQuick(s,d,b);}); box.appendChild(b);
    orbData.push({id:s.id,el:b,color:s.color,d,w:Math.sqrt((annual(s)||0)/maxA),ang:-Math.PI/2+i*2*Math.PI/Math.max(n,1),seed:i*1.73+0.4,len:prevLen[s.id]||0});
  });
  layoutOrbs();
}
// Dimensioni correnti della zona medusa.
let W=0,cx=0,cy=0,dpr=1,TIP=32,bodyR=0,bodyT=0;
// Mostra il riepilogo dell'abbonamento toccato sulla medusa.
function showQuick(s,d,el){
  const q=$("qcard"), nd=nextRenewal(s); document.querySelectorAll(".orb.on").forEach(o=>o.classList.remove("on")); el.classList.add("on");
  q.innerHTML='<div class="qc-h"></div><div class="qc-r"><span>Prossimo rinnovo</span><b></b></div><div class="qc-r"><span>Prezzo</span><b class="num"></b></div><div class="qc-r"><span>All&#39;anno</span><b class="num"></b></div><button type="button" class="qc-edit">Modifica</button>';
  q.querySelector(".qc-edit").onclick=e=>{e.stopPropagation();hideQuick();openForm(s);};
  const h=q.firstChild; h.appendChild(icoEl(s)); const n=document.createElement("span"); n.className="qc-n"; n.textContent=s.name; h.appendChild(n);
  const bs=q.querySelectorAll("b"); bs[0].textContent=nd?(d===0?"oggi":fmtDate(nd)+" · "+(d>30?"30+ g":d+" g")):"—"; bs[1].textContent=eur(eurPrice(s))+" / "+(CYCLE[s.cycle]||CYCLE.m).l; bs[2].textContent=eur(annual(s));
  q.hidden=false;
  const wr=$("orbitWrap").getBoundingClientRect(), r=el.getBoundingClientRect(), qw=q.offsetWidth, qh=q.offsetHeight;
  // agganciata sotto la medusa: non copre mai i tentacoli
  q.style.left=Math.max(4,(wr.width-qw)/2)+"px"; q.style.top=(wr.height-6)+"px";
}
// Nasconde il riepilogo della medusa.
function hideQuick(){const q=$("qcard"); if(q) q.hidden=true; document.querySelectorAll(".orb.on").forEach(o=>o.classList.remove("on"));}
document.addEventListener("pointerdown",e=>{if(!e.target.closest("#orbitWrap"))hideQuick();},true);
let bx=0,by=0,vx=0,vy=0,dragging=false,wasDrag=false,dragX0=0,dragY0=0,bx0=0,by0=0,lastMoveT=0;
const cv=$("medusa"), mx=cv.getContext("2d");
// Adatta la tela della medusa alla larghezza dello schermo.
function sizeGlobe(){
  const r=$("orbitWrap").getBoundingClientRect(); if(!r.width) return; W=r.width; dpr=Math.min(window.devicePixelRatio||1,2.5);
  cv.width=W*dpr;cv.height=W*dpr;mx.setTransform(dpr,0,0,dpr,0,0);
  cx=cy=W/2; TIP=Math.round(Math.min(34,W*.085)); layoutOrbs();
}
// Calcola dove stanno le icone dei tentacoli a ogni fotogramma.
function layoutOrbs(){
  const n=orbData.length; bodyT=W*(0.27+0.10*Math.min(1,Math.sqrt(n/14))); if(!bodyR) bodyR=bodyT;
  orbData.forEach(o=>{o.size=Math.round(TIP*(0.86+0.18*o.w));o.el.style.width=o.el.style.height=o.size+"px";
    o.el.firstChild.style.width=o.el.firstChild.style.height=Math.round(o.size*0.5)+"px";});
}
// Colori della medusa per il tema attuale.
function themeJ(){
  return isDark?{bell0:"rgba(205,235,255,.16)",bell1:"rgba(120,170,255,.08)",bell2:"rgba(170,130,255,.30)",rim:"rgba(190,225,255,.65)",canal:"rgba(200,230,255,.13)",gonad:"rgba(246,160,255,.62)",glow:"rgba(110,190,255,.20)",ring:"rgba(200,220,255,.11)",lbl:"rgba(200,215,240,.45)",core:"rgba(255,255,255,.35)",blur:true}
               :{bell0:"rgba(255,255,255,.42)",bell1:"rgba(170,200,245,.16)",bell2:"rgba(150,120,230,.32)",rim:"rgba(90,110,200,.55)",canal:"rgba(80,100,170,.14)",gonad:"rgba(190,90,220,.50)",glow:"rgba(120,160,255,.16)",ring:"rgba(60,60,67,.12)",lbl:"rgba(60,60,67,.45)",core:"rgba(255,255,255,.55)",blur:false};
}
// Fa "respirare" il corpo della medusa (pulsazione lenta).
function stepBody(dt){
  if(!dragging){const k=38,c=8.5; vx+=(-k*bx-c*vx)*dt; vy+=(-k*by-c*vy)*dt; bx+=vx*dt; by+=vy*dt;}
  else if(performance.now()-lastMoveT>80){vx*=0.8;vy*=0.8;}
}
// Disegna la medusa: corpo trasparente, gonadi, canali e tentacoli che ondeggiano.
function drawMedusa(t,dt){
  if(!W) return; mx.clearRect(0,0,W,W);
  const C=themeJ(), still=reduce;
  bodyR+=(bodyT-bodyR)*Math.min(1,dt*2.5);
  const pulseP=still?0:Math.sin(t*2*Math.PI/2.8), pulse=1+0.05*pulseP;
  const ox=cx+bx, oy=cy+by, R=bodyR*pulse;
  // alone
  let g=mx.createRadialGradient(ox,oy,R*0.8,ox,oy,R*1.45); g.addColorStop(0,C.glow); g.addColorStop(1,"rgba(110,190,255,0)");
  mx.fillStyle=g; mx.beginPath(); mx.arc(ox,oy,R*1.45,0,6.2832); mx.fill();
  // tentacoli
  const N=16, wMin=Math.max(2.2,W*0.006), n=orbData.length;
  const startR=bodyR*0.16, wMax=Math.min(W*0.045, n?Math.max(wMin+1,(2*Math.PI*bodyR*0.45)/(n*1.4)):W*0.045);
  for(const o of orbData){
    o.len+=(tipRadius(o.d,bodyR)-startR-o.len)*Math.min(1,dt*2.2);
    const sway=still?0:0.07*Math.sin(t*0.45+o.seed), a=o.ang+sway, dxu=Math.cos(a), dyu=Math.sin(a), px=-dyu, py=dxu;
    const base=wMin+(wMax-wMin)*o.w, amp=still?0:(6+6*o.w)*(1+0.4*Math.max(0,-pulseP));
    const L=[],Rr=[],P=[];
    for(let j=0;j<=N;j++){
      const u=j/N, wave=amp*u*Math.sin(t*2.1-u*7.5+o.seed), lag=0.055*u*u;
      const x=ox+dxu*(startR+o.len*u)+px*wave-vx*lag, y=oy+dyu*(startR+o.len*u)+py*wave-vy*lag;
      P.push([x,y]);
    }
    for(let j=0;j<=N;j++){
      const p=P[j], q=P[Math.min(N,j+1)], r0=P[Math.max(0,j-1)], tx=q[0]-r0[0], ty=q[1]-r0[1], l=Math.hypot(tx,ty)||1, nx=-ty/l, ny=tx/l;
      const w=base*(0.55+0.45*Math.sin(Math.PI*Math.min(1,(j/N)*1.6)))*(1-0.8*(j/N))/2; L.push([p[0]+nx*w,p[1]+ny*w]); Rr.push([p[0]-nx*w,p[1]-ny*w]);
    }
    const tip=P[N];
    const lg=mx.createLinearGradient(P[0][0],P[0][1],tip[0],tip[1]); if(isDark){lg.addColorStop(0,"rgba(240,205,255,.85)"); lg.addColorStop(.5,"rgba(190,215,255,.6)"); lg.addColorStop(1,"rgba(150,230,255,.28)");}else{lg.addColorStop(0,"rgba(170,120,225,.75)"); lg.addColorStop(.5,"rgba(130,140,230,.55)"); lg.addColorStop(1,"rgba(100,160,230,.25)");}
    if(C.blur){mx.strokeStyle="rgba(190,215,255,.09)"; mx.lineWidth=base*1.6; mx.lineCap="round"; mx.lineJoin="round"; mx.beginPath(); mx.moveTo(P[0][0],P[0][1]); for(let j=1;j<=N;j++) mx.lineTo(P[j][0],P[j][1]); mx.stroke();}
    mx.save();
    mx.fillStyle=lg; mx.beginPath(); mx.moveTo(L[0][0],L[0][1]);
    for(let j=1;j<=N;j++) mx.lineTo(L[j][0],L[j][1]);
    for(let j=N;j>=0;j--) mx.lineTo(Rr[j][0],Rr[j][1]);
    mx.closePath(); mx.fill(); mx.restore();
    mx.strokeStyle=C.core; mx.lineWidth=Math.max(0.6,base*0.12); mx.beginPath(); mx.moveTo(P[0][0],P[0][1]); for(let j=1;j<N;j++) mx.lineTo(P[j][0],P[j][1]); mx.stroke();
    o.el.style.transform="translate("+(tip[0]-o.size/2).toFixed(1)+"px,"+(tip[1]-o.size/2).toFixed(1)+"px)";
  }
  // ===== campana realistica vista dall'alto =====
  const rot=still?0:t*0.04, dk=isDark, contr=still?0:Math.max(0,pulseP);
  mx.save(); mx.translate(ox,oy); mx.rotate(rot);
  // braccia orali sotto la campana (si intravedono in trasparenza)
  for(let k=0;k<4;k++){const th=k*Math.PI/2, L=R*0.62;
    mx.save(); mx.rotate(th);
    const og=mx.createLinearGradient(0,0,L,0); og.addColorStop(0,dk?"rgba(255,170,230,.38)":"rgba(220,110,200,.32)"); og.addColorStop(1,"rgba(255,170,230,0)");
    mx.fillStyle=og; mx.beginPath(); mx.moveTo(0,-R*0.035);
    for(let j=0;j<=20;j++){const u=j/20, w=R*(0.05+0.035*Math.sin(u*Math.PI))*(1-u*0.5), f=still?0:Math.sin(t*1.6+u*9+k)*R*0.012; mx.lineTo(u*L,-w+f+Math.sin(u*22+k)*R*0.008);}
    for(let j=20;j>=0;j--){const u=j/20, w=R*(0.05+0.035*Math.sin(u*Math.PI))*(1-u*0.5), f=still?0:Math.sin(t*1.6+u*9+k)*R*0.012; mx.lineTo(u*L,w+f-Math.sin(u*22+k)*R*0.008);}
    mx.closePath(); mx.fill(); mx.restore();}
  // frangia di tentacolini sul bordo: corti, fitti e ordinati
  const NF=120; mx.lineCap="round"; mx.lineWidth=0.9; mx.strokeStyle=dk?"rgba(160,235,255,.26)":"rgba(80,130,210,.24)";
  mx.beginPath();
  for(let i=0;i<NF;i++){const th=i/NF*6.2832, r0=R*0.99, len=R*(0.045+0.025*Math.sin(i*2.3)**2)*(1+0.25*contr), bend=(still?0:Math.sin(t*1.8+i*0.35))*0.025;
    mx.moveTo(Math.cos(th)*r0,Math.sin(th)*r0); mx.quadraticCurveTo(Math.cos(th+bend*0.4)*(r0+len*0.55),Math.sin(th+bend*0.4)*(r0+len*0.55),Math.cos(th+bend)*(r0+len),Math.sin(th+bend)*(r0+len));}
  mx.stroke();
  // forma della campana con bordo smerlato (più marcato quando si contrae)
  const bell=new Path2D();
  for(let i=0;i<=192;i++){const th=i/192*6.2832, rr=R*(1+(0.022+0.012*contr)*Math.sin(24*th+(still?0:t*0.7))); i?bell.lineTo(Math.cos(th)*rr,Math.sin(th)*rr):bell.moveTo(Math.cos(th)*rr,Math.sin(th)*rr);}
  bell.closePath();
  g=mx.createRadialGradient(-R*0.18,-R*0.22,R*0.04,0,0,R*1.02);
  if(dk){g.addColorStop(0,"rgba(190,250,255,.30)");g.addColorStop(.45,"rgba(90,200,255,.13)");g.addColorStop(.8,"rgba(140,110,255,.20)");g.addColorStop(1,"rgba(230,120,255,.42)");}
  else{g.addColorStop(0,"rgba(255,255,255,.55)");g.addColorStop(.45,"rgba(120,200,250,.20)");g.addColorStop(.8,"rgba(150,120,240,.24)");g.addColorStop(1,"rgba(200,90,230,.40)");}
  mx.fillStyle=g; mx.fill(bell);
  // anello interno (subumbrella) e canale circolare
  mx.strokeStyle=dk?"rgba(170,240,255,.22)":"rgba(80,120,200,.22)"; mx.lineWidth=R*0.012;
  mx.beginPath(); mx.arc(0,0,R*0.88,0,6.2832); mx.stroke();
  mx.lineWidth=1; mx.strokeStyle=dk?"rgba(170,240,255,.14)":"rgba(80,120,200,.16)"; mx.beginPath(); mx.arc(0,0,R*0.62,0,6.2832); mx.stroke();
  // canali radiali ramificati
  mx.strokeStyle=dk?"rgba(170,235,255,.20)":"rgba(70,110,190,.20)"; mx.lineWidth=1;
  for(let i=0;i<16;i++){const th=i/16*6.2832+0.098, c=Math.cos(th), s_=Math.sin(th);
    mx.beginPath(); mx.moveTo(c*R*0.28,s_*R*0.28); mx.lineTo(c*R*0.62,s_*R*0.62);
    for(const d of [-0.07,0,0.07]){const t2=th+d; mx.moveTo(c*R*0.62,s_*R*0.62); mx.quadraticCurveTo(Math.cos(th+d*0.5)*R*0.76,Math.sin(th+d*0.5)*R*0.76,Math.cos(t2)*R*0.88,Math.sin(t2)*R*0.88);}
    mx.stroke();}
  // impulsi bioluminescenti che corrono lungo i canali
  if(!still){mx.globalCompositeOperation=dk?"lighter":"source-over";
    for(let i=0;i<16;i++){const th=i/16*6.2832+0.098, u=((t*0.35+i*0.37)%1), rr=R*(0.28+0.6*u), a=Math.sin(u*Math.PI)*(dk?.8:.55);
      const sp=mx.createRadialGradient(Math.cos(th)*rr,Math.sin(th)*rr,0,Math.cos(th)*rr,Math.sin(th)*rr,R*0.03);
      sp.addColorStop(0,"rgba(180,255,255,"+a+")"); sp.addColorStop(1,"rgba(180,255,255,0)");
      mx.fillStyle=sp; mx.beginPath(); mx.arc(Math.cos(th)*rr,Math.sin(th)*rr,R*0.03,0,6.2832); mx.fill();}
    mx.globalCompositeOperation="source-over";}
  // quattro gonadi a ferro di cavallo, rosa acceso con alone
  for(let k=0;k<4;k++){const th=k*Math.PI/2+Math.PI/4, gx=Math.cos(th)*R*0.4, gy=Math.sin(th)*R*0.4, a0=th+0.55, a1=a0+Math.PI*1.55;
    mx.lineCap="round";
    mx.strokeStyle=dk?"rgba(255,90,200,.22)":"rgba(230,60,170,.18)"; mx.lineWidth=R*0.12; mx.beginPath(); mx.arc(gx,gy,R*0.17,a0,a1); mx.stroke();
    mx.strokeStyle=dk?"rgba(255,120,215,.85)":"rgba(220,50,160,.75)"; mx.lineWidth=R*0.045; mx.beginPath(); mx.arc(gx,gy,R*0.17,a0,a1); mx.stroke();
    mx.strokeStyle=dk?"rgba(255,220,245,.75)":"rgba(255,230,250,.85)"; mx.lineWidth=R*0.012; mx.beginPath(); mx.arc(gx,gy,R*0.17,a0+0.1,a1-0.1); mx.stroke();
    // granuli lungo la gonade
    mx.fillStyle=dk?"rgba(255,210,240,.7)":"rgba(255,255,255,.8)";
    for(let q=0;q<9;q++){const aa=a0+0.2+(a1-a0-0.4)*q/8, rr2=R*0.17+((q%2)?R*0.022:-R*0.022); mx.beginPath(); mx.arc(gx+Math.cos(aa)*rr2,gy+Math.sin(aa)*rr2,R*0.008,0,6.2832); mx.fill();}}
  // bocca centrale a croce
  mx.strokeStyle=dk?"rgba(255,190,235,.55)":"rgba(200,80,170,.5)"; mx.lineWidth=R*0.018;
  for(let k=0;k<4;k++){const th=k*Math.PI/2; mx.beginPath(); mx.moveTo(0,0); mx.lineTo(Math.cos(th)*R*0.09,Math.sin(th)*R*0.09); mx.stroke();}
  // ropali: 8 puntini luminosi sul bordo
  for(let k=0;k<8;k++){const th=k*Math.PI/4+Math.PI/8, x=Math.cos(th)*R*0.985, y=Math.sin(th)*R*0.985;
    const rg=mx.createRadialGradient(x,y,0,x,y,R*0.035); rg.addColorStop(0,dk?"rgba(255,245,180,.95)":"rgba(255,200,80,.9)"); rg.addColorStop(1,"rgba(255,230,150,0)");
    mx.fillStyle=rg; mx.beginPath(); mx.arc(x,y,R*0.035,0,6.2832); mx.fill();}
  // bordo luminoso (effetto fresnel) e riflesso della luce
  mx.lineWidth=1.6; mx.strokeStyle=dk?"rgba(170,245,255,.75)":"rgba(80,110,210,.6)"; mx.stroke(bell);
  mx.restore();
  const hl=mx.createRadialGradient(ox-R*0.35,oy-R*0.42,0,ox-R*0.35,oy-R*0.42,R*0.55);
  hl.addColorStop(0,dk?"rgba(255,255,255,.16)":"rgba(255,255,255,.45)"); hl.addColorStop(1,"rgba(255,255,255,0)");
  mx.fillStyle=hl; mx.beginPath(); mx.arc(ox-R*0.35,oy-R*0.42,R*0.55,0,6.2832); mx.fill();
}
// la medusa resta ferma al centro: niente trascinamento
