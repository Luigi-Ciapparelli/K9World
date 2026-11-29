# PortaleCinofilo · verifica grafica del 29 novembre 2026

Riferimento: *PortaleCinofilo: analisi grafica e di usabilità*, 27 novembre, 38 pagine; la prima revisione utilizzava anche il precedente PDF di 18 schermate. Il confronto parte dalla versione Git precedente a questa modifica (`1cce3b2`), non dal sito del 25 novembre descritto nell’analisi. Alcune correzioni, in particolare le schede dei cani e il contrasto all’accesso, erano già presenti. Manteniamo distinti i risultati di prova, lo stato del deploy e l’indicizzazione esterna.

| Priorità del PDF | Intervento o riscontro |
|---|---|
| 1 · Ricerca | Il primo accesso invita a scegliere la zona. Caricamento, errore e assenza di risultati hanno esiti distinti. Cambia zona, rimozione dei filtri, località da tastiera e link condivisibile. Si ordina solo con almeno due risultati. Con i suggerimenti aperti, un solo clic apre le attività con bestiame o cani da caccia e conserva la città inserita. |
| 2 · Cani | Ricontrollati schede italiane, foto verticale, nome lungo, sagoma centrata e «Peso non indicato». Il peso facoltativo si salva come valore assente. Il campo razza dell’iscrizione e della scheda cane permette di scorrere le opzioni con le frecce e scegliere con Invio. Escape chiude prima i suggerimenti, poi il modulo. L’eliminazione della scheda chiede conferma. |
| 3 · Tema | Due temi espliciti e Auto sotto Aspetto; verificati accesso, ricerca e le schermate di lavoro negli stati descritti sotto. |
| 4 · Studio e approvazione | Azione coerente con i requisiti, collegamento alle verifiche e alle qualifiche. In attesa è possibile provare una giornata con dati inventati. La demo si azzera alla chiusura; l’agenda personale con salvataggio mantiene l’approvazione esistente. |
| 5–6 · Orientamento | Menu, titoli, stati e azioni principali leggibili. Etichetta e segno della voce attiva; navigazione pubblica compatta su desktop e distinta dalle aree di lavoro. «Visita il portale» apre la home anche da autenticati. |
| 7 · Cliente | Menu in cinque voci, su una riga a 375 px; con un nuovo account resta subito disponibile la ricerca. Con appuntamenti o lezioni disponibili hanno la precedenza i dati utili. |
| 8 · Servizi | Un solo modulo: nome, categoria, durata in unità comprensibili, prezzo totale, colore e disponibilità. Errori in pagina e nuovo tentativo con lo stesso identificativo. Dopo la chiusura il focus torna al servizio modificato. |
| 9–10 · Primo schermo | Scorciatoie per pensioni e servizi espositivi; menu Impara per lezioni, esercizi, test e razze. Sulla pagina di ricerca località separata da Usa la mia posizione. Controllo mobile di primo campo, aiuto e azioni del calendario. Lo stato vuoto delle richieste indica il passo mancante, un filtro senza risultati offre il ripristino. La sospensione delle richieste richiede conferma e le collaborazioni usano l’ora italiana. |
| 11 · Iscrizione | Telefono facoltativo per entrambe le iscrizioni. Prima della conferma si rivedono i recapiti; informativa accessibile e termini non preselezionati. Conferme email e ricevute legali invariate. |
| 12 · Anteprima profilo | Nello Studio è disponibile una vista privata dei dati salvati e dei servizi attivi. Non pubblica il profilo né cambia i permessi. |
| 13 · Scoperta | Ricerca per città in home, catalogo razze, collegamenti a esercizi, lezioni e test. I due ingressi per chi ha o non ha un cane restano distinti. |
| 14 · Professionisti | Esempio di giornata e condizioni in vigore prima dei prezzi proposti. Oggi gratuito, nessuna carta né periodo a scadenza attivo. Listino futuro invariato. |
| 15 · Visibilità | Sitemap separata per i profili visibili nella proiezione pubblica. Pagine locali solo per comuni identificabili con offerta pubblica. Profilo ritirato o comune senza offerta: 404. Dati indisponibili: 503, mai un finto zero. La presenza su Google dipende dal motore. |
| 16 · Progressi | Le letture, le attività e la verifica hanno contatori distinti. Le risposte a «Fermati un momento» si possono modificare, esportare nel quaderno e trasferire con il backup JSON di Impara. I dati del test e le note restano sul dispositivo. Il salvataggio facoltativo su account resta aperto. |
| 17 · Rifiniture | Chi siamo, contatti e collegamenti reali, spiegazione delle classifiche, 15 refusi del catalogo corretti mantenendo i 364 identificativi. Icone installabili, schede per le condivisioni e reindirizzamenti permanenti definiti nella configurazione del sito. |

## Prove ripetibili

- `npm run typecheck` e `npm run build` con le due variabili pubbliche di prova. Il prerender genera 429 pagine pubbliche, 425 URL canonici statici e nessuna richiesta al database.
- `test_seo_build.mjs` e `test_public_directory.mjs`: scheda, comune con offerta, comune ambiguo o senza profili, ritiro, sitemap e campi pubblici. Il secondo test va eseguito dopo la build.
- `visual_orientation_evidence.mjs`: 16 stati × 2 larghezze (375 × 812 e 1440 × 900) × 2 temi. La versione precedente e quella aggiornata usano la stessa ora e gli stessi dati dimostrativi. Include cliente nuovo o con prenotazioni, cane con/senza foto e peso, professionista con zona mancante, in verifica o abilitato, agenda con impegni e rubrica popolata. Test di tastiera, di copertura dei comandi e di contrasto sul DOM.
- `test_discovery_orientation_ui.mjs`, `test_account_visual_journey.mjs`, `test_studio_tools_visual.mjs`, `test_studio_service_editor.mjs`, `test_professional_signup_ui.mjs`: azioni, non solo schermate; nessuna registrazione, prenotazione, notifica o variazione di prezzo reale.

Il percorso completo di `test_pilot_booking_flow_ui.mjs` attraversa ingresso, scelta del professionista, richiesta con note, conversazione con nuovo tentativo, accettazione e calendario. Le API della prova sono simulate.

## Punti che richiedono un intervento separato

- La rubrica mostra clienti e cani delle prenotazioni autorizzate. Aggiunta manuale e importazione da file richiedono un archivio professionale privato con regole di condivisione esplicite.
- Le foto e le illustrazioni specifiche di ogni razza richiedono immagini identificabili e diritti di utilizzo verificati. La reperibilità del gestore, i tempi di verifica, gli aspetti fiscali e la revisione legale richiedono informazioni confermate dal titolare.
- Consegna email, assegnazione reale di un pacchetto e indicizzazione dei profili richiedono riscontri sul servizio pubblicato.

I file PNG di confronto conservano l’intera prima schermata; alcuni casi hanno ulteriori catture di finestre e azioni. I risultati con dati dimostrativi non attestano consegna di email, indicizzazione o tempi di risposta dei fornitori. Le nuove pagine non includono nominativi di fantasia in produzione. Non sono state aggiunte fotografie di persone o razze di provenienza non verificata.
