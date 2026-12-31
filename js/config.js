/* ==========================================================================
   Medusa Tracker · js/config.js
   Costanti: icone, colori, servizi suggeriti, cadenze, chiavi di salvataggio, piccole utility ($, eur)
   I file JS condividono le stesse variabili globali: vanno caricati
   nell'ordine indicato in index.html.
   ========================================================================== */
"use strict";

/* ================= costanti ================= */
const ICONS=Object.keys(ICON_SVG);
// Nomi di icone delle prime versioni, convertiti nei nomi attuali quando si leggono dati vecchi.
const OLD_ICON={live_tv:"tv",movie:"film",smart_display:"play",sports_soccer:"soccer",sports_basketball:"soccer",sports_motorsports:"car",music_note:"music",podcasts:"headphones",shopping_cart:"bag",local_shipping:"cube",sports_esports:"game",menu_book:"book",newspaper:"news",fitness_center:"fitness",phone_iphone:"phone",directions_car:"car",school:"book",favorite:"heart",pets:"heart",restaurant:"bag",local_cafe:"bag",photo_camera:"play",code:"work",auto_awesome:"play",star:"play",lock:"cloud",public:"wifi",savings:"work",more_horiz:"play"};
// Restituisce il disegno SVG di un'icona dato il suo nome (se non esiste usa "play").
function svgIco(k){return '<svg viewBox="0 0 512 512" fill="currentColor" aria-hidden="true">'+(ICON_SVG[k]||ICON_SVG.play)+"</svg>";}
// Colori selezionabili per un abbonamento (palette di sistema Apple).
const COLORS=["#FF453A","#FF9F0A","#FFD60A","#30D158","#63E6BE","#40C8E0","#0A84FF","#5E5CE6","#BF5AF2","#FF7AB6","#AC8E68","#8E8E93","#F2F2F7"];
// Converte un colore "#RRGGBB" in "rgba(r,g,b,a)" con la trasparenza indicata.
function rgba(h,a){const n=parseInt(h.slice(1),16);return "rgba("+(n>>16&255)+","+(n>>8&255)+","+(n&255)+","+a+")";}
// Colora un'icona come "vetro": scura e luminosa di notte, piena e brillante di giorno.
function glass(el,c,big){
  if(isDark){el.style.color=c;el.style.borderColor=rgba(c,.5);el.style.background="linear-gradient(160deg,"+rgba(c,.30)+","+rgba(c,.10)+"),#0A0E18";el.style.boxShadow="0 0 "+(big?22:14)+"px "+rgba(c,.30)+",inset 0 1px 0 rgba(255,255,255,.14)";return;}
  const lightC=["#FFD60A","#F2F2F7","#63E6BE"].includes(c);
  el.style.color=lightC?"#1C1C1E":"#FFFFFF";el.style.borderColor=c==="#F2F2F7"?"rgba(0,0,0,.12)":"rgba(0,0,0,.04)";
  el.style.background="linear-gradient(160deg,rgba(255,255,255,.30),rgba(255,255,255,0) 60%),"+c;el.style.boxShadow="0 2px "+(big?12:8)+"px "+rgba(c==="#F2F2F7"?"#8E8E93":c,.32);
}
// colore di ogni categoria (statistiche nel Dettaglio)
const CAT_COLOR={"TV e film":"#FF453A","Sport":"#FFD60A","Musica":"#30D158","Shopping":"#40C8E0","Cloud":"#0A84FF","Giochi":"#BF5AF2","Lavoro":"#FF9F0A","Altro":"#8E8E93"};
// Servizi suggeriti in Home: [nome, icona, colore, categoria].
const PRESETS=[["Sky","tv","#0A84FF","TV e film"],["DAZN","soccer","#FFD60A","Sport"],["Spotify","music","#30D158","Musica"],["Amazon Prime","cube","#40C8E0","Shopping"],["Netflix","film","#FF453A","TV e film"],["Disney+","play","#5E5CE6","TV e film"],["NOW","tv","#63E6BE","TV e film"],["YouTube Premium","play","#FF453A","TV e film"],["Apple TV","tv","#8E8E93","TV e film"],["HBO Max","film","#BF5AF2","TV e film"],["PlayStation Plus","game","#FF9F0A","Giochi"]];
// Cadenze di rinnovo: quante unità di tempo dura ogni periodo.
const CYCLE={m:{l:"mese",mo:1},b:{l:"2 mesi",mo:2},q:{l:"3 mesi",mo:3},s:{l:"6 mesi",mo:6},y:{l:"anno",mo:12},w:{l:"settimana",d:7}};
// scorrimento della pagina
const pageY=()=>window.scrollY||document.documentElement.scrollTop||0;
function pageTo(y,smooth){try{window.scrollTo({top:y,behavior:smooth?"smooth":"auto"});}catch(e){window.scrollTo(0,y);}}
const LS_KEY="abbonamenti.v1", LS_SET="abbonamenti.settings";
// account Medusa (Supabase): indirizzo del progetto e chiave pubblica.
// La chiave "publishable" può stare nel codice: i dati sono protetti dalle regole del database.
const SB_URL="https://opfpvjgwmoijnaknvxhc.supabase.co", SB_KEY="sb_publishable_3_aDsSj3VobHt8X2BdgY0g_RB7hBUzZ";
// true se il telefono chiede meno animazioni (Accessibilità → Movimento ridotto).
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
// Vecchia impostazione "animazioni ridotte" (tolta): resta sempre false.
const lowM=()=>!!settings.lowMotion;
const $=id=>document.getElementById(id);
// legge un importo scritto a mano: "9,99", "9.99", "1.299,00", "12 €"
function parseMoney(v){let s=String(v==null?"":v).replace(/\s|€|\$|£|chf/gi,"");
  if(!s) return NaN;
  if(s.includes(",")&&s.includes(".")) s=s.lastIndexOf(",")>s.lastIndexOf(".")?s.replace(/\./g,"").replace(",","."):s.replace(/,/g,"");
  else if(s.includes(",")) s=s.replace(",",".");
  else if(/^\d{1,3}(\.\d{3})+$/.test(s)) s=s.replace(/\./g,"");
  const n=Number(s); return Number.isFinite(n)?n:NaN;}
// Formatta un numero come importo in euro secondo la lingua scelta (es. 9,99 €).
const eur=n=>(Math.round(n*100)/100).toLocaleString(LOC(),{style:"currency",currency:"EUR"});
