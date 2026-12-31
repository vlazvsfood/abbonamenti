/* ==========================================================================
   Medusa Tracker · js/state.js
   Stato dell'app: abbonamenti, modalità di salvataggio, impostazioni dell'utente (salvate sul dispositivo)
   I file JS condividono le stesse variabili globali: vanno caricati
   nell'ordine indicato in index.html.
   ========================================================================== */
"use strict";

/* ================= stato ================= */
let subs=[], mode="local", col=null, editingId=null, totalMode="y", sortMode="next";
let settings={weekStart:1}; try{Object.assign(settings,JSON.parse(localStorage.getItem(LS_SET)||"{}"));}catch(e){}
settings.weekStart=1;
// funzioni tolte: restano spente anche per chi le aveva attivate
["lowMotion","privacy","budgetOn","shared","cancel","fx","trials","hist"].forEach(k=>delete settings[k]);
// sempre attive: statistiche per categoria, grafico della spesa, prossimi 30 giorni
settings.stats=true; settings.chart=true; settings.next30=true;
