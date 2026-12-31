/* ==========================================================================
   Medusa Tracker · js/i18n.js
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
"Nuovo":"New","Sposta e ridimensiona":"Move and scale","Scegli":"Choose","Zoom":"Zoom","Modifica":"Edit","Nuovo abbonamento":"New subscription","Annulla":"Cancel","Salva":"Save","Servizio":"Service","Icona":"Icon","Colore":"Color",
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
"Cancellare tutti i dati?":"Delete all data?","Verranno eliminati tutti gli abbonamenti, attivi e disattivati.":"All subscriptions, active and paused, will be deleted.","Cancella tutto":"Delete all","Sei sicuro?":"Are you sure?","L'operazione non si può annullare.":"This can\'t be undone.","Sì, cancella tutto":"Yes, delete everything","Tutti i dati sono stati cancellati.":"All data has been deleted.",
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
"Copia negli appunti tutti i tuoi abbonamenti sotto forma di testo: nome, prezzo, date, icona e colore. Incollalo in una nota per avere una copia di sicurezza, oppure usalo per spostare i dati su un altro telefono o browser.":"Copies all your subscriptions to the clipboard as text: name, price, dates, icon and color. Paste it into a note to keep a safe copy, or use it to move your data to another phone or browser.",
"Incolla il testo copiato con Copia backup e gli abbonamenti tornano nell'app. Serve per recuperare i dati cancellati per sbaglio o per spostarli da un altro telefono o browser.":"Paste the text you copied with Copy backup and your subscriptions come back into the app. Use it to recover data deleted by mistake, or to move it from another phone or browser.","Prova gratuita":"Free trial","Disattivati ":"Inactive"
};
// Frasi con numeri o nomi dentro (es. "Tra 5 giorni"): regola → traduzione.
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
// Frasi della nota sui dati in fondo alle Impostazioni.
const EN_DATA={"Dati: sincronizzati con il tuo account claude.":"Data: synced with your Claude account.","Dati: salvati su questo dispositivo.":"Data: saved on this device."};
/* testi dell'account */
Object.assign(EN,{"Accedi per ritrovare i tuoi abbonamenti su ogni dispositivo.":"Sign in to find your subscriptions on every device.","Accedi":"Sign in",
"Crea il tuo account: bastano email e password.":"Create your account: just an email and a password.","Crea account":"Create account",
"Scrivi la tua email: ti mandiamo un link per scegliere una nuova password.":"Enter your email and we'll send you a link to choose a new password.","Invia link":"Send link",
"Scegli la nuova password per il tuo account.":"Choose a new password for your account.","Salva password":"Save password","Nuova password":"New password",
"Almeno 8 caratteri.":"At least 8 characters.","Password dimenticata?":"Forgot password?","Non hai un account?":"Don't have an account?","Hai già un account?":"Already have an account?",
"Registrati":"Sign up","Torna all'accesso":"Back to sign in","Controlla la posta":"Check your email","Mostra password":"Show password","Nascondi password":"Hide password",
"Serve la connessione a internet per accedere la prima volta.":"You need an internet connection to sign in the first time.","Serve la connessione a internet.":"You need an internet connection.",
"Serve la connessione a internet":"You need an internet connection","Scrivi un'email valida.":"Enter a valid email.","La password deve avere almeno 8 caratteri.":"The password must be at least 8 characters.",
"Scrivi la password.":"Enter your password.","Email o password non corretti.":"Wrong email or password.","Prima conferma l'email: apri il link che ti abbiamo mandato.":"Confirm your email first: open the link we sent you.",
"Esiste già un account con questa email.":"An account with this email already exists.","La nuova password deve essere diversa da quella vecchia.":"The new password must be different from the old one.",
"Troppi tentativi: riprova tra qualche minuto.":"Too many attempts: try again in a few minutes.","Questa email non sembra valida.":"This email doesn't look valid.",
"Nessuna connessione a internet.":"No internet connection.","Qualcosa non ha funzionato. Riprova.":"Something went wrong. Please try again.",
"Il link è scaduto: richiedine uno nuovo.":"The link has expired: request a new one.","Il link non è valido o è già stato usato.":"The link is invalid or has already been used.",
"Password aggiornata":"Password updated","Account":"Account","Esci dall'account":"Sign out","Esci":"Sign out","Elimina account":"Delete account",
"Sincronizzato":"Synced","Sincronizzazione…":"Syncing…","Offline":"Offline","le modifiche partiranno con la rete":"changes will be sent when you're back online",
"Sincronizzazione non riuscita":"Sync failed","riprova più tardi":"try again later","Uscire dall'account?":"Sign out?",
"Alcune modifiche non sono ancora arrivate al tuo account perché manca la connessione: uscendo ora andranno perse.":"Some changes haven't reached your account yet because you're offline: if you sign out now they'll be lost.",
"I tuoi abbonamenti restano salvati nel tuo account e li ritrovi quando accedi di nuovo.":"Your subscriptions stay saved in your account and will be there when you sign in again.",
"Eliminare l'account?":"Delete your account?","Verranno cancellati per sempre il tuo account e tutti i tuoi abbonamenti, su ogni dispositivo. Non si può annullare.":"Your account and all your subscriptions will be permanently deleted on every device. This can't be undone.",
"Eliminazione non riuscita: riprova":"Deletion failed: try again","Account eliminato.":"Account deleted.","Aggiungere i dati di questo dispositivo?":"Add this device's data?","Aggiungi":"Add",
"Su questo dispositivo c'è 1 abbonamento salvato prima dell'accesso. Vuoi aggiungerlo al tuo account?":"This device has 1 subscription saved before signing in. Add it to your account?",
"1 abbonamento aggiunto":"1 subscription added","Non specificato":"Not set","Carta di credito":"Credit card","Carta di debito":"Debit card","Carta prepagata":"Prepaid card","Addebito bancario":"Direct debit","Bonifico":"Bank transfer","Credito telefonico":"Phone credit","Contanti":"Cash","Aggiungi un servizio":"Add a service","Nuovo":"New","Profilo":"Profile","Scegli foto":"Choose photo","Rimuovi foto":"Remove photo","Nome":"Name","Come vuoi essere chiamato":"What should we call you","Profilo aggiornato":"Profile updated","Modifica profilo":"Edit profile","Questa immagine non si può usare: prova con un'altra foto.":"This image can't be used: try another photo.","Per salvare nome e foto nell'account riesegui schema.sql in Supabase":"To save name and photo to your account, run schema.sql again in Supabase","In Supabase è spento l'accesso con email: riattiva il provider “Email” (lascia spenta solo “Confirm email”).":"Email sign-in is turned off in Supabase: turn the “Email” provider back on (leave only “Confirm email” off)."});
EN_RX.push([/^Ti abbiamo mandato un'email a (.+)\. Apri il link per confermare l'account, poi torna qui e accedi\.$/,"We sent an email to $1. Open the link to confirm your account, then come back here and sign in."],
 [/^Se esiste un account con (.+), riceverai un link per scegliere una nuova password\.$/,"If an account exists for $1, you'll get a link to choose a new password."],
 [/^Su questo dispositivo ci sono (\d+) abbonamenti salvati prima dell'accesso\. Vuoi aggiungerli al tuo account\?$/,"This device has $1 subscriptions saved before signing in. Add them to your account?"],
 [/^(\d+) abbonamenti aggiunti$/,"$1 subscriptions added"]);
EN_DATA["Dati: sincronizzati con il tuo account."]="Data: synced with your account.";
// Lingua scelta: "it" o "en".
function lang(){return settings.lang==="en"?"en":"it";}
// Codice regionale per date e importi (it-IT o en-GB).
function LOC(){return lang()==="en"?"en-GB":"it-IT";}
// Traduce un pezzo di testo (frase esatta o regola con numeri).
function trSeg(t){const k=t.trim(); if(!k) return t; let r=EN[k]||EN_DATA[k];
  if(r==null) for(const [rx,s] of EN_RX){ if(rx.test(k)){ r=typeof s==="function"?k.replace(rx,s):k.replace(rx,s); break; } }
  return r==null?t:t.replace(k,r);}
// Traduce un testo, anche se è fatto di più parti separate da " · ".
function trText(t){return t.indexOf(" · ")>=0?t.split(" · ").map(trSeg).join(" · "):trSeg(t);}
// Attributi tradotti oltre al testo (etichette per accessibilità, segnaposto…).
const TR_ATTR=["aria-label","placeholder"];
// Traduce un elemento e tutto quello che contiene, ricordando il testo italiano originale.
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
// true mentre la traduzione è in corso (evita di tradurre due volte).
let trBusy=false;
// Applica la lingua scelta a tutta la pagina.
function applyLang(){trBusy=true;trNode(document.body);document.documentElement.lang=lang();document.title="Medusa Tracker";trBusy=false;}
new MutationObserver(ms=>{ if(trBusy) return; trBusy=true;
  for(const m of ms){ if(m.type==="characterData") trNode(m.target); else if(m.type==="attributes") trNode(m.target); else m.addedNodes.forEach(trNode); }
  trBusy=false; }).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:TR_ATTR});


totalMode=settings.defView||"m"; sortMode=settings.sort||"next";
let calY, calM, calSel=null;
