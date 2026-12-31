/* ==========================================================================
   Medusa Tracker · js/theme.js
   Tema giorno/notte: automatico o scelto dall'utente
   I file JS condividono le stesse variabili globali: vanno caricati
   nell'ordine indicato in index.html.
   ========================================================================== */
"use strict";

/* ================= tema giorno/notte ================= */
let isDark=true;
// true se il telefono/computer è in modalità scura.
function hostDark(){const t=document.documentElement.getAttribute("data-theme");if(t==="dark")return true;if(t==="light")return false;return !!(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches);}
// Applica il tema (Auto, Giorno, Notte): colori, icona del pulsante in Home, colore della barra di sistema.
function applyTheme(rerender){
  const pref=settings.theme||"auto"; isDark=pref==="dark"||(pref==="auto"&&hostDark());
  document.documentElement.setAttribute("data-mode",isDark?"dark":"light");
  const m=document.querySelector('meta[name="theme-color"]'); if(m) m.setAttribute("content",isDark?"#08121A":"#EFE9D8");  // colore della fascia di sistema: uguale al fondo del fondale
  const mi=document.getElementById("modeIco"), mb=document.getElementById("modeBtn");
  if(mi){mi.textContent=isDark?"light_mode":"dark_mode";mb.setAttribute("aria-label",isDark?"Passa alla modalità giorno":"Passa alla modalità notte");}
  ["thAuto","thLight","thDark"].forEach((id,i)=>{const e=document.getElementById(id);if(e)e.setAttribute("aria-pressed",pref===["auto","light","dark"][i]);});
  if(rerender){render(); if(document.getElementById("edScrim").classList.contains("open")) syncPicker();}
}
// Cambia il tema, lo salva e lo applica.
function setTheme(p){settings.theme=p;try{localStorage.setItem(LS_SET,JSON.stringify(settings));}catch(e){}applyTheme(true);}
try{matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{if((settings.theme||"auto")==="auto")applyTheme(true);});}catch(e){}
try{new MutationObserver(()=>{if((settings.theme||"auto")==="auto"){const was=isDark;applyTheme(false);if(was!==isDark)applyTheme(true);}}).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});}catch(e){}
