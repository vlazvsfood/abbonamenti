/* ==========================================================================
   Tracker abbonamenti Medusa · js/i18n.js
   Lingua italiano/inglese: dizionario e traduzione automatica dei testi
   I file JS condividono le stesse variabili globali: vanno caricati
   nell'ordine indicato in index.html.
   ========================================================================== */
"use strict";

/* ================= lingua: italiano / inglese ================= */
// l'interfaccia è scritta in italiano; in inglese i testi vengono tradotti al volo (anche quelli creati dopo)
const EN={
"Elenco":"List","Dettaglio":"Details","Calendario":"Calendar","Impostazioni":"Settings","Sezioni":"Sections",
"Attivo":"Active","Attivi":"Active","Disattivati":"Inactive","Disattivato":"Inactive","Prossimo":"Next","Costo":"Cost","Nome":"Name",
"Totale annuale":"Yearly total","Totale mensile":"Monthly total","Mensile":"Monthly","Annuale":"Yearly","Settimanale":"Weekly","Trimestrale":"Quarterly","Semestrale":"Every 6 months","Ogni 2 mesi":"Every 2 months",
"mensile":"monthly","annuale":"yearly","settimanale":"weekly","trimestrale":"quarterly","semestrale":"every 6 months","ogni 2 mesi":"every 2 months",
"al mese":"per month","all'anno":"per year","Oggi":"Today","Domani":"Tomorrow","oggi":"today","domani":"tomorrow","pagato":"paid","Pagato":"Paid",
"Nuovo":"New","Modifica":"Edit","Nuovo abbonamento":"New subscription","Annulla":"Cancel","Salva":"Save","Servizio":"Service","Icona":"Icon","Colore":"Color",
"Prezzo (€)":"Price (€)","Ogni":"Every","Cadenza":"Billing","Mese":"Month","2 mesi":"2 months","3 mesi":"3 months","6 mesi":"6 months","Anno":"Year","Settimana":"Week",
"Prossimo rinnovo":"Next renewal","Categoria":"Category","TV e film":"TV & movies","Sport":"Sports","Musica":"Music","Shopping":"Shopping","Cloud":"Cloud","Giochi":"Games","Lavoro":"Work","Altro":"Other",
"Pagamento":"Payment","Prova gratuita fino al":"Free trial until","Valuta":"Currency","Euro (€)":"Euro (€)","Dollaro ($)":"Dollar ($)","Sterlina (£)":"Pound (£)","Franco svizzero":"Swiss franc",
"Diviso tra":"Split between","Solo io":"Just me","2 persone":"2 people","3 persone":"3 people","4 persone":"4 people","5 persone":"5 people","6 persone":"6 people",
"Pagina di disdetta":"Cancellation page","Preavviso (giorni)":"Notice (days)","Apri pagina":"Open page","Storico prezzi":"Price history","Nessuna variazione di prezzo registrata.":"No price changes recorded.",
"Elimina abbonamento":"Delete subscription","Elimina":"Delete","Disattiva":"Pause","Attiva":"Resume","Scegli icona e colore":"Pick an icon and color",
"Scrivi il nome del servizio.":"Enter the service name.","Inserisci un prezzo valido, per esempio 9,99.":"Enter a valid price, for example 9.99.","Indica la data del prossimo rinnovo.":"Set the next renewal date.",
"Verrà rimosso da elenco, medusa e calendario.":"It will be removed from the list, the jellyfish and the calendar.","Se l'hai solo disdetto puoi disattivarlo e tenerlo nello storico.":"If you only cancelled it, you can pause it and keep it in your history.",
"Totale del mese":"Month total","Ancora da pagare":"Still to pay","Da pagare":"To pay","Mese concluso":"Month ended","Nessun rinnovo":"No renewals","Rinnovo":"Renewal","Fine prova gratuita":"Free trial ends",
"Prossimi 30 giorni":"Next 30 days","Per categoria":"By category","Speso":"Spent","Totale periodo":"Period total","Totale periodo (previsto)":"Period total (expected)",
"Scorri il grafico per cambiare periodo · stima basata sugli abbonamenti attivi oggi.":"Swipe the chart to change period · estimate based on today's active subscriptions.",
"Budget mensile":"Monthly budget","Nessun abbonamento attivo.":"No active subscriptions.","Nessun abbonamento attivo. Tocca + per aggiungerne uno.":"No active subscriptions. Tap + to add one.",
"Aspetto":"Appearance","Tema":"Theme","Auto":"Auto","Giorno":"Day","Notte":"Night","Lingua":"Language","Nascondi importi":"Hide amounts",
"Visualizzazione":"Display","Totali predefiniti":"Default totals","Ordina per":"Sort by",
"Budget":"Budget","Limite al mese":"Monthly limit","Ti avvisa con il colore quando la spesa mensile si avvicina o supera il limite.":"Turns orange or red when your monthly spending gets close to or goes over the limit.",
"Funzioni":"Features","Statistiche per categoria":"Category stats","Prove gratuite":"Free trials","Grafico spesa annua":"Spending chart","Quota condivisa":"Shared cost","Link e preavviso disdetta":"Cancellation link and notice","Valute estere":"Foreign currencies",
"1 € in dollari":"1 € in dollars","1 € in sterline":"1 € in pounds","1 € in franchi":"1 € in francs",
"Statistiche, budget e grafico compaiono nel Dettaglio; prossimi 30 giorni nell'Elenco. Prove gratuite, quota condivisa, valuta e disdetta aggiungono i rispettivi campi nella scheda dell'abbonamento. I cambi valuta li imposti tu: l'app non li aggiorna da sola.":"Stats, budget and the chart appear in Details; next 30 days in the List. Free trials, shared cost, currency and cancellation add their fields to each subscription. You set the exchange rates: the app doesn't update them.",
"Dati":"Data","Esporta in CSV":"Export to CSV","Esporta":"Export","Copia backup":"Copy backup","Copia":"Copy","Ripristina da backup":"Restore from backup","Incolla":"Paste","Ripristina":"Restore","Cancella tutti i dati":"Delete all data","Cancella":"Delete",
"Il tuo backup":"Your backup","Testo del backup":"Backup text","Backup copiato: incollalo in una nota per conservarlo.":"Backup copied: paste it into a note to keep it safe.","Copia automatica non riuscita: seleziona il testo e copialo.":"Couldn't copy automatically: select the text and copy it.",
"Il testo non sembra un backup valido di questa app.":"This text doesn't look like a valid backup from this app.","File CSV pronto.":"CSV file ready.","Esportazione annullata.":"Export cancelled.","Esportazione non riuscita: riprova.":"Export failed: try again.","Esportazione non disponibile qui: usa Copia backup.":"Export isn't available here: use Copy backup.",
"Cancellare tutti i dati?":"Delete all data?","Verranno eliminati tutti gli abbonamenti, attivi e disattivati.":"All subscriptions, active and paused, will be deleted.","Cancella tutto":"Delete all","Sei sicuro?":"Are you sure?","L'operazione non si può annullare. Se vuoi, prima copia un backup.":"This can't be undone. You may want to copy a backup first.","Sì, cancella tutto":"Yes, delete everything","Tutti i dati sono stati cancellati.":"All data has been deleted.",
"I dati restano in questo browser. Apri l'app dal link di Claude per salvarli nel tuo account.":"Your data stays in this browser. Open the app from its Claude link to save it to your account.",
"Accedi a Claude per sincronizzare i dati. Per ora restano in questo browser.":"Sign in to Claude to sync your data. For now it stays in this browser.",
"Sincronizzazione non disponibile: i dati restano in questo browser.":"Sync unavailable: your data stays in this browser.","Salvataggio non riuscito: controlla la connessione e riprova.":"Couldn't save: check your connection and try again.","Eliminazione non riuscita: riprova.":"Couldn't delete: try again.",
"Aggiungi abbonamento":"Add subscription","Mese precedente":"Previous month","Mese successivo":"Next month","Periodo precedente":"Previous period","Periodo successivo":"Next period","Vista":"View",
"Passa alla modalità giorno":"Switch to day mode","Passa alla modalità notte":"Switch to night mode","Passa da totale annuale a mensile":"Switch between yearly and monthly total",
"Visa, PayPal, addebito…":"Visa, PayPal, direct debit…","Ho capito":"Got it","Annulla":"Cancel","Salvato":"Saved","Abbonamento aggiunto":"Subscription added","Ripristinato":"Restored","Cerca":"Search","Cerca abbonamento":"Search subscriptions","Cancella ricerca":"Clear search","Nessun risultato":"No results","Nessun attivo per questa ricerca":"No active matches","tutti pagati":"all paid","Animazioni ridotte":"Reduce motion",
"Ferma il fondale marino e rallenta la medusa. Consuma meno batteria; tutte le informazioni restano visibili.":"Stops the seabed animation and slows the jellyfish down. Uses less battery; all information stays visible.","Home":"Home","Altri dettagli":"More details","Funzioni avanzate":"Advanced features","Come leggere la medusa":"How to read the jellyfish","Prezzo":"Price","All'anno":"Per year",
"Ogni tentacolo è un abbonamento attivo. Più è corto, più il rinnovo è vicino: da oggi fino a 30 giorni e oltre. Più è spesso, più l'abbonamento costa all'anno. Il corpo cresce con il numero di abbonamenti. Tocca l'icona in punta per vedere il riepilogo e, da lì, modificarlo.":"Each tentacle is an active subscription. The shorter it is, the sooner it renews: from today up to 30 days and beyond. The thicker it is, the more it costs per year. The body grows with the number of subscriptions. Tap the icon at the tip to see a summary and edit it from there.",
"Aggiungono campi in più nella scheda di ogni abbonamento, dentro Altri dettagli: quota divisa con altre persone, storico dei prezzi, link e preavviso di disdetta, valute diverse dall'euro. I cambi valuta li imposti tu: l'app non li aggiorna da sola.":"They add extra fields to each subscription, under More details: cost split with other people, price history, cancellation link and notice, currencies other than the euro. You set the exchange rates: the app doesn't update them.",
"Sfoca tutte le cifre dell'app: prezzi, totali, grafico e budget. Utile quando mostri il telefono a qualcuno. Gli importi restano salvati: spegni l'interruttore per rivederli.":"Blurs every amount in the app: prices, totals, chart and budget. Handy when you show your phone to someone. Nothing is lost: turn the switch off to see them again.",
"Imposti quanto vuoi spendere al mese in abbonamenti. Nel Dettaglio compare una barra verde finché sei sotto, arancione oltre l'85% e rossa se superi il limite. Se lo sfori, anche il totale diventa rosso.":"Set how much you want to spend on subscriptions each month. Details shows a bar that is green while you're under, orange above 85% and red when you go over. If you exceed it, the total turns red too.",
"Copia negli appunti tutti i tuoi abbonamenti sotto forma di testo: nome, prezzo, date, icona e colore. Incollalo in una nota per avere una copia di sicurezza, oppure usalo per trasferire i dati nell'altra app.":"Copies all your subscriptions to the clipboard as text: name, price, dates, icon and color. Paste it into a note to keep a safe copy, or use it to move your data to the other app.",
"Incolla il testo copiato con Copia backup e gli abbonamenti tornano nell'app. Serve per recuperare i dati cancellati per sbaglio o per spostarli dall'app con l'atomo a questa.":"Paste the text you copied with Copy backup and your subscriptions come back into the app. Use it to recover data deleted by mistake, or to move it here from the atom app.","Prova gratuita":"Free trial","Disattivati ":"Inactive"
};
const EN_RX=[
[/^Tra (\d+) giorni$/,"In $1 days"],[/^tra (\d+) giorni$/,"in $1 days"],[/^(\d+)g$/,"$1d"],
[/^(\d+) abbonamenti attivi$/,"$1 active subscriptions"],[/^1 abbonamento attivo$/,"1 active subscription"],
[/^(\d+) rinnovi$/,"$1 renewals"],[/^1 rinnovo$/,"1 renewal"],[/^(\d+) abbonamenti ripristinati\.$/,"$1 subscriptions restored."],
[/^finisce tra (\d+) giorni$/,"ends in $1 days"],[/^finisce oggi$/,"ends today"],[/^finisce domani$/,"ends tomorrow"],
[/^Disdici entro (.+)$/,"Cancel by $1"],[/^preavviso (\d+) gg$/,"$1 days notice"],
[/^Rinnovi di (.+)$/,"Renewals in $1"],[/^Nessun rinnovo a (.+)$/,"No renewals in $1"],
[/^Eliminare “(.+)”\?$/,"Delete “$1”?"],[/^fino al (.+)$/,"until $1"],[/^Prova fino al (.+)$/,"Trial until $1"],
[/^Hai superato il budget di (.+) al mese\.$/,"You're over budget by $1 a month."],[/^Ti restano (.+) al mese \((\d+)%\)\.$/,"$1 left this month ($2%)."],
[/^(.+) all'anno$/,"$1 per year"],[/^Dati: (.+)\.$/,m=>m],[/^Speso nel (\d+)$/,"Spent in $1"],
[/^(Attiva|Disattiva) (.+)$/,(m,a,b)=>(a==="Attiva"?"Resume ":"Pause ")+b],[/^Info su (.+)$/,(m,a)=>"About "+(EN[a]||a)],[/^Info sulla medusa$/,"About the jellyfish"],[/^“(.+)” eliminato$/,"“$1” deleted"],[/^(\d+) ancora da pagare \((.+)\)$/,"$1 still to pay ($2)"],[/^1 ancora da pagare \((.+)\)$/,"1 still to pay ($1)"],[/^(.+) \/ (mese|anno|settimana|2 mesi|3 mesi|6 mesi)$/,(m,a,b)=>a+" / "+({"mese":"month","anno":"year","settimana":"week","2 mesi":"2 months","3 mesi":"3 months","6 mesi":"6 months"})[b]],[/^(\d+) attive$/,"$1 on"],[/^(\d+) g$/,"$1 d"],[/^30\+ g$/,"30+ d"],[/^Icona (.+)$/,"Icon $1"],[/^Colore (.+)$/,"Color $1"]
];
const EN_DATA={"Dati: sincronizzati con il tuo account claude.":"Data: synced with your Claude account.","Dati: salvati su questo dispositivo.":"Data: saved on this device."};
function lang(){return settings.lang==="en"?"en":"it";}
function LOC(){return lang()==="en"?"en-GB":"it-IT";}
function trSeg(t){const k=t.trim(); if(!k) return t; let r=EN[k]||EN_DATA[k];
  if(r==null) for(const [rx,s] of EN_RX){ if(rx.test(k)){ r=typeof s==="function"?k.replace(rx,s):k.replace(rx,s); break; } }
  return r==null?t:t.replace(k,r);}
function trText(t){return t.indexOf(" · ")>=0?t.split(" · ").map(trSeg).join(" · "):trSeg(t);}
const TR_ATTR=["aria-label","placeholder"];
function trNode(n){
  if(n.nodeType===3){
    const p=n.parentNode; if(!p||p.nodeName==="SCRIPT"||p.nodeName==="STYLE"||(p.classList&&p.classList.contains("ms"))) return;
    if(n.__en!==n.nodeValue) n.__it=n.nodeValue;            // testo nuovo (italiano) scritto dall'app
    const want=lang()==="en"?trText(n.__it):n.__it;
    if(want!==n.nodeValue){n.__en=want;n.nodeValue=want;} else n.__en=want;
  } else if(n.nodeType===1){
    if(n.nodeName==="SCRIPT"||n.nodeName==="STYLE"||n.nodeName==="svg") return;
    n.__ita=n.__ita||{};
    for(const a of TR_ATTR){ if(!n.hasAttribute(a)) continue; const v=n.getAttribute(a);
      if(n.__ita[a+"_en"]!==v) n.__ita[a]=v; const want=lang()==="en"?trText(n.__ita[a]):n.__ita[a];
      n.__ita[a+"_en"]=want; if(want!==v) n.setAttribute(a,want);}
    for(const c of n.childNodes) trNode(c);
  }
}
let trBusy=false;
function applyLang(){trBusy=true;trNode(document.body);document.documentElement.lang=lang();document.title="Medusa Tracker Abbonamenti";trBusy=false;}
new MutationObserver(ms=>{ if(trBusy) return; trBusy=true;
  for(const m of ms){ if(m.type==="characterData") trNode(m.target); else if(m.type==="attributes") trNode(m.target); else m.addedNodes.forEach(trNode); }
  trBusy=false; }).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:TR_ATTR});


totalMode=settings.defView||"y"; sortMode=settings.sort||"next";
let calY, calM, calSel=null;
