/* ==========================================================================
   Medusa Tracker · js/seabed.js
   Fondale marino animato: caustiche, raggi di luce, neve marina, bokeh
   I file JS condividono le stesse variabili globali: vanno caricati
   nell'ordine indicato in index.html.
   ========================================================================== */
"use strict";

/* ================= fondale marino realistico (versione fluida) ================= */
// livelli statici pre-renderizzati una volta; per frame solo caustiche, raggi, bokeh e neve marina
const sc=$("stars"), sx=sc.getContext("2d"); let VW=0,VH=0,BD=1, snow=[], bokeh=[], rays=[];
// Immagine pronta di un raggio di luce (disegnata una volta sola per velocità).
let raySprite=null, bokSprite=null, statLayer=null, statDark=null, caus=null, cctx=null, cImg=null;
const CW=96, CH=72;
// Prepara le immagini riutilizzate a ogni fotogramma (raggi, particelle).
function makeSprites(){
  raySprite=document.createElement("canvas"); raySprite.width=64; raySprite.height=512; const r=raySprite.getContext("2d");
  let g=r.createLinearGradient(0,0,64,0); g.addColorStop(0,"rgba(255,255,255,0)"); g.addColorStop(.5,"rgba(255,255,255,1)"); g.addColorStop(1,"rgba(255,255,255,0)");
  r.fillStyle=g; r.fillRect(0,0,64,512); r.globalCompositeOperation="destination-in";
  g=r.createLinearGradient(0,0,0,512); g.addColorStop(0,"rgba(0,0,0,1)"); g.addColorStop(.55,"rgba(0,0,0,.35)"); g.addColorStop(1,"rgba(0,0,0,0)");
  r.fillStyle=g; r.fillRect(0,0,64,512);
  bokSprite=document.createElement("canvas"); bokSprite.width=bokSprite.height=64; const b=bokSprite.getContext("2d");
  g=b.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,"rgba(255,255,255,1)"); g.addColorStop(.6,"rgba(255,255,255,.45)"); g.addColorStop(1,"rgba(255,255,255,0)");
  b.fillStyle=g; b.fillRect(0,0,64,64);
  caus=document.createElement("canvas"); caus.width=CW; caus.height=CH; cctx=caus.getContext("2d"); cImg=cctx.createImageData(CW,CH);
}
// Disegna una volta sola le parti ferme del fondale.
function buildStatic(){
  const dk=isDark; statDark=dk;
  statLayer=document.createElement("canvas"); statLayer.width=Math.round(VW*BD); statLayer.height=Math.round(VH*BD);
  const c=statLayer.getContext("2d"); c.setTransform(BD,0,0,BD,0,0);
  let g=c.createLinearGradient(0,VH*.55,0,VH);
  if(dk){g.addColorStop(0,"rgba(2,10,20,0)");g.addColorStop(.6,"rgba(3,14,24,.55)");g.addColorStop(1,"rgba(6,20,28,.92)");}
  else{g.addColorStop(0,"rgba(230,222,196,0)");g.addColorStop(.65,"rgba(222,210,178,.45)");g.addColorStop(1,"rgba(205,190,152,.85)");}
  c.fillStyle=g; c.fillRect(0,VH*.55,VW,VH*.45);
  [[.08,.97,.22],[.3,1.0,.3],[.62,.98,.26],[.9,1.0,.24]].forEach(([fx,fy,fr])=>{const x=fx*VW,y=fy*VH,r=fr*VW;
    const rg=c.createRadialGradient(x,y,0,x,y,r); rg.addColorStop(0,dk?"rgba(1,8,14,.55)":"rgba(150,135,100,.32)"); rg.addColorStop(1,"rgba(0,0,0,0)");
    c.fillStyle=rg; c.beginPath(); c.ellipse(x,y,r,r*.55,0,0,6.2832); c.fill();});
  // grana
  const gc=document.createElement("canvas"); gc.width=gc.height=160; const gx=gc.getContext("2d"), id=gx.createImageData(160,160);
  for(let i=0;i<id.data.length;i+=4){const v=Math.random()*255;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=14;}
  gx.putImageData(id,0,0); c.fillStyle=c.createPattern(gc,"repeat"); c.fillRect(0,0,VW,VH);
}
// Adatta la tela del fondale allo schermo.
function sizeStars(){
  BD=Math.min(window.devicePixelRatio||1,1.5); VW=innerWidth; VH=innerHeight; sc.width=Math.round(VW*BD); sc.height=Math.round(VH*BD); sx.setTransform(BD,0,0,BD,0,0);
  makeSprites(); buildStatic();
  snow=Array.from({length:Math.round(VW*VH/5000)},()=>({x:Math.random()*VW,y:Math.random()*VH,r:Math.random()*1.3+.4,s:.2+Math.random()*.8,p:Math.random()*6.28,a:.15+Math.random()*.45}));
  bokeh=Array.from({length:9},()=>({x:Math.random()*VW,y:Math.random()*VH*.8,r:10+Math.random()*28,s:.1+Math.random()*.3,p:Math.random()*6.28,a:.03+Math.random()*.06}));
  rays=Array.from({length:6},(_,i)=>({x:VW*(i/5)*1.1-VW*.05,w:VW*(.10+Math.random()*.14),a:.35+Math.random()*.5,p:Math.random()*6.28,sk:.18+Math.random()*.12}));
}
// Aggiorna i riflessi d'acqua che si muovono sul fondale.
function updateCaustics(t){
  const D=cImg.data, dk=isDark, cr=dk?175:255, cg=dk?228:255, k=dk?120:170, s1=Math.sin, t1=t*.55,t2=t*.28,t3=t*.45,t4=t*.22,t5=t*.37;
  for(let y=0;y<CH;y++){const yy=y/CH, v=yy*7, fade=Math.pow(1-yy,1.6)*k, sv=s1(v*.8+t1)*1.5;
    for(let x=0;x<CW;x++){const u=x/CW*9;
      const n=(s1(u+sv+t2)+s1(v*1.15+s1(u*.7-t3)*1.3-t4)+s1((u+v)*.62+s1(u*.5+t5)*1.1))/3;
      const m=1-Math.abs(n)*2.4, val=m>0?m*m*m:0, i=(y*CW+x)*4;
      D[i]=cr;D[i+1]=cg;D[i+2]=255;D[i+3]=val*fade;}}
  cctx.putImageData(cImg,0,0);
}
let causT=0;
// Disegna il fondale a ogni fotogramma (riflessi, raggi, particelle che galleggiano).
function drawStars(t){
  const ts=t/1000, dk=isDark; if(statDark!==dk) buildStatic();
  sx.setTransform(BD,0,0,BD,0,0); sx.clearRect(0,0,VW,VH);
  // caustiche: ricalcolate a ogni frame a bassa risoluzione, ingrandite con interpolazione
  const still=reduce||lowM();
  if(!still||!causT){updateCaustics(ts);causT=1;}
  sx.imageSmoothingEnabled=true; sx.globalAlpha=dk?.55:.6; sx.drawImage(caus,0,0,VW,VH*.62); sx.globalAlpha=1;
  // raggi di luce
  sx.globalCompositeOperation=dk?"lighter":"source-over";
  for(const r of rays){const sway=still?0:Math.sin(ts*.12+r.p)*VW*.03, a=r.a*(still?1:.75+.25*Math.sin(ts*.3+r.p*2));
    sx.globalAlpha=(dk?.07:.22)*a; sx.setTransform(BD,0,BD*r.sk,BD,BD*(r.x+sway),0); sx.drawImage(raySprite,0,0,r.w,VH*.95);}
  sx.setTransform(BD,0,0,BD,0,0); sx.globalCompositeOperation="source-over"; sx.globalAlpha=1;
  // foschia, sagome del fondo e grana (pre-renderizzati)
  sx.drawImage(statLayer,0,0,VW,VH);
  // bokeh
  for(const b of bokeh){const x=b.x+(still?0:Math.sin(ts*b.s+b.p)*20), y=b.y+(still?0:Math.cos(ts*b.s*.8+b.p)*14);
    sx.globalAlpha=dk?b.a*1.6:b.a*3; sx.drawImage(bokSprite,x-b.r,y-b.r,b.r*2,b.r*2);}
  // neve marina
  const H=VH+10; sx.fillStyle=dk?"#D6ECFF":"#FFFFFF";
  for(const s of snow){const y=still?s.y:((s.y+t*.008*s.s)%H+H)%H, x=s.x+(still?0:Math.sin(t/2000*s.s+s.p)*8);
    sx.globalAlpha=s.a*(dk?1:.9)*(1-.5*(y/VH)); sx.fillRect(x-s.r*.5,y-s.r*.5,s.r,s.r);}
  sx.globalAlpha=1;
}
