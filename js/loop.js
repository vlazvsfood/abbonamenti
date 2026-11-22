/* ==========================================================================
   Tracker abbonamenti Medusa · js/loop.js
   Ciclo di animazione: medusa e fondale a ogni fotogramma
   I file JS condividono le stesse variabili globali: vanno caricati
   nell'ordine indicato in index.html.
   ========================================================================== */
"use strict";

/* ================= loop ================= */
let prev=performance.now(), frame=0;
function loop(t){
  const dt=Math.min(.05,(t-prev)/1000); prev=t; frame++;
  if(!document.hidden){
    const lm=lowM();
    if(!$("v-planet").hidden&&(!lm||frame%2===0)){ stepBody(dt); drawMedusa(t/1000*(lm?0.35:1),lm?dt*2:dt); }
    if(!lm||frame%30===0) drawStars(t);
  }
  requestAnimationFrame(loop);
}
