/* ==========================================================================
   Medusa Tracker · js/dates.js
   Date e soldi: prossimo rinnovo, ricorrenze nel mese, costo mensile/annuo
   I file JS condividono le stesse variabili globali: vanno caricati
   nell'ordine indicato in index.html.
   ========================================================================== */
"use strict";

/* ================= date ================= */
function today(){const d=new Date();d.setHours(0,0,0,0);return d;}
// Trasforma una data "AAAA-MM-GG" in un oggetto Date (a mezzanotte, ora locale).
function parseD(s){const [y,m,d]=String(s).split("-").map(Number);return new Date(y,(m||1)-1,d||1);}
// Trasforma un oggetto Date in testo "AAAA-MM-GG" (il formato salvato nei dati).
function iso(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
// Sposta una data avanti (o indietro) di n periodi della cadenza indicata.
function addCycles(start,c,i){
  const k=CYCLE[c]||CYCLE.m; const n=new Date(start);
  if(k.d){n.setDate(n.getDate()+k.d*i);return n;}
  const day=start.getDate(); n.setDate(1); n.setMonth(n.getMonth()+k.mo*i);
  const last=new Date(n.getFullYear(),n.getMonth()+1,0).getDate(); n.setDate(Math.min(day,last)); return n;
}
// Durata media di un periodo in giorni (serve per i calcoli di costo).
function cycleDays(c){const k=CYCLE[c]||CYCLE.m;return k.d||k.mo*30.44;}
// Prossima data di rinnovo a partire da oggi, calcolata dalla data inserita e dalla cadenza.
function nextRenewal(s){
  if(!s.next) return null; const st=parseD(s.next), t=today();
  if(st>=t) return st;
  let i=Math.max(0,Math.floor((t-st)/86400000/cycleDays(s.cycle))-2), d=addCycles(st,s.cycle,i), g=0;
  while(d<t&&g<50){i++;d=addCycles(st,s.cycle,i);g++;} return d;
}
// Giorni del mese in cui l'abbonamento si rinnova (per il calendario).
function occurrencesInMonth(s,y,m){
  if(!s.next) return []; const st=parseD(s.next), first=new Date(y,m,1), last=new Date(y,m+1,0);
  const approx=Math.floor((first-st)/86400000/cycleDays(s.cycle)); const out=[];
  for(let i=approx-2;i<=approx+40;i++){const d=addCycles(st,s.cycle,i); if(d>last)break; if(d>=first)out.push(d);}
  return out;
}
// Quanti giorni mancano da oggi alla data indicata (negativo se è passata).
function daysTo(d){return Math.round((d-today())/86400000);}
// Valute conosciute (la funzione valute estere è stata tolta: resta per i dati vecchi).
const CUR={EUR:"€",USD:"$",GBP:"£",CHF:"CHF"};
// Prezzo di un rinnovo in euro.
function eurPrice(s){let p=Number(s.price)||0;
  if(settings.fx&&s.cur&&s.cur!=="EUR"){const r=Number((settings.rates||{})[s.cur]);if(r>0)p=p/r;}
  if(settings.shared&&Number(s.people)>1)p=p/Number(s.people);
  return p;}
// Prezzo nella valuta originale, già formattato.
function origPrice(s){const c=settings.fx&&s.cur&&s.cur!=="EUR"?s.cur:"EUR";return (Number(s.price)||0).toLocaleString(LOC(),{style:"currency",currency:c});}
// Costo medio al mese di un abbonamento.
function monthly(s){const k=CYCLE[s.cycle]||CYCLE.m,p=eurPrice(s);return k.d?p*365/12/k.d:p/k.mo;}
// Costo all'anno di un abbonamento.
function annual(s){return monthly(s)*12;}
// Testo breve per "tra quanto": Oggi, Domani, Tra 5 giorni…
function whenTxt(n){return n===0?"Oggi":n===1?"Domani":"Tra "+n+" giorni";}
// Data in formato leggibile, es. "3 gen 2027".
function fmtDate(d){const o={day:"numeric",month:"short"};if(d.getFullYear()!==today().getFullYear())o.year="numeric";return d.toLocaleDateString(LOC(),o).replace(".","");}
// Mette in ordine un abbonamento letto dai dati: valori mancanti, tipi giusti, icone vecchie.
function norm(s){const o=Object.assign({icon:"play",color:"#8E8E93",cat:"Altro",pay:"",cycle:"m",active:true},s);if(o.color==="#1C1C1E")o.color="#8E8E93";if(!ICON_SVG[o.icon])o.icon=OLD_ICON[o.icon]||"play";return o;}
