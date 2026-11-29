import { useState } from 'react';
import { RouteLink } from '../components/RouteLink';
import {
  Cookie,
  FileText,
  ListOrdered,
  Mail,
  Scale,
  ShieldCheck,
} from 'lucide-react';

import { BrowserDataControls } from '../components/BrowserDataControls';
import { PrivacyRequestGuide } from '../components/PrivacyRequestGuide';
import { LEGAL_NOTICE_DATE, LEGAL_NOTICE_VERSION, PRIVACY_CONTACT } from '../lib/legalNotices';

const CONTACT_EMAIL = PRIVACY_CONTACT;

export function PrivacyPage() {
  return (
    <LegalLayout
      title="Informativa privacy"
      subtitle="Come PortaleCinofilo tratta i dati personali."
      icon={<ShieldCheck className="w-7 h-7" />}
    >
      <VersionStamp updated={LEGAL_NOTICE_DATE} version={LEGAL_NOTICE_VERSION} />

      <p className="mb-8 text-[#3F4943]">
        Sei un professionista e vuoi sapere come gestiamo i tuoi recapiti?{' '}
        <a className="font-semibold underline" href="#contatti-professionali">
          Leggi la sezione su contatti e inviti.
        </a>
      </p>

      <Section title="1. Titolare del trattamento">
        <p>
          Il titolare del trattamento è <strong>Luigi Ciapparelli</strong>,
          che gestisce PortaleCinofilo come persona fisica.
        </p>
        <p className="mt-2">
          Contatto privacy e legale:{' '}
          <a className="font-semibold underline" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
        </p>
      </Section>

      <Section title="2. Dati trattati">
        <p>In base alle funzioni utilizzate, PortaleCinofilo può trattare:</p>
        <ul>
          <li>dati account e contatto, come nome, email, telefono e ruolo;</li>
          <li>informazioni del profilo proprietario e dei cani associati;</li>
          <li>
            informazioni professionali, servizi, prezzi indicativi, esperienza, qualifiche,
            risultati, fonti e stato delle verifiche;
          </li>
          <li>richieste inviate, stati operativi e comunicazioni legate al servizio;</li>
          <li>foto, note e altri contenuti caricati volontariamente;</li>
          <li>dati tecnici, log e informazioni necessarie a sicurezza e funzionamento.</li>
          <li>recapiti professionali, provenienza, richieste e autorizzazioni agli inviti, come descritto nella sezione 9.</li>
          <li>la dichiarazione di accettazione dei termini trasmessa alla registrazione e le versioni dei testi mostrate; non è un consenso a comunicazioni promozionali.</li>
        </ul>
      </Section>

      <p className="mb-8">Appunti di Impara, risposte al test di scelta, preferenze e sessione di accesso possono essere conservati nel browser, con finalità diverse. Consulta l’<a className="font-semibold underline" href="/cookies">inventario dei dati locali e i comandi di cancellazione</a>. La cancellazione locale non elimina i dati conservati online.</p>

      <Section title="3. Finalità e basi giuridiche">
        <p>I dati vengono trattati, a seconda dei casi, per:</p>
        <ul>
          <li>
            fornire account, ricerca, profili, richieste e altre funzioni richieste dall'utente,
            sulla base dell'esecuzione del servizio;
          </li>
          <li>
            proteggere la piattaforma, prevenire abusi e mantenere affidabili profili e verifiche,
            sulla base del legittimo interesse del titolare;
          </li>
          <li>adempiere a eventuali obblighi di legge;</li>
          <li>
            rispondere alle richieste dei professionisti e gestire gli inviti autorizzati,
            con le finalità e le basi distinte descritte nella sezione 9.
          </li>
        </ul>
      </Section>

      <Section title="4. Visibilità e condivisione">
        <p>
          I profili dei proprietari e i dati dei cani non diventano pubblici automaticamente.
          I professionisti ricevono le informazioni rese disponibili nell'ambito di una richiesta
          o relazione autorizzata e nella misura necessaria alla relativa attività.
        </p>
        <p className="mt-3">
          I profili professionali approvati possono invece mostrare informazioni destinate alla
          pubblicazione, come nome, zona, servizi, bio, prezzi indicativi, esperienza, qualifiche,
          risultati, fonti e stati di verifica.
        </p>
        <p className="mt-3">
          La documentazione privata usata per verificare qualifiche o risultati non viene resa
          pubblica per impostazione predefinita.
        </p>
        <p className="mt-3">
          Per le lezioni presso un centro, gli istruttori collegati possono consultare l'agenda
          delle lezioni assegnate. Se il centro li autorizza espressamente, possono leggere
          la conversazione di quelle prenotazioni, inclusi i messaggi precedenti, e rispondere
          con il proprio nome. La revoca interrompe l'accesso; le risposte già inviate restano
          nella conversazione del cliente e del centro con il nome dell'autore al momento dell'invio.
          Questo permesso non apre le note private dell'archivio o i recapiti del profilo.
        </p>
        <p className="mt-3">
          Le note del lavoro svolto, se abilitate dal centro e autorizzate dalla relazione con il cane, sono attribuite all’istruttore e conservate negli archivi del centro e dell’autore. Gli altri istruttori non accedono a questi appunti. La condivisione di una revisione richiede anche il consenso del suo autore; il ritiro interrompe le nuove letture, senza richiamare copie già scaricate.
        </p>
      </Section>

      <Section title="5. Fornitori tecnici">
        <p>
          PortaleCinofilo utilizza fornitori tecnici per hosting, database, autenticazione,
          sicurezza e distribuzione dell'applicazione. Nella configurazione attuale rientrano
          Vercel per il sito, Supabase per dati e autenticazione e Resend per le email
          di servizio, incluse conferma account e recupero password. I fornitori trattano i dati nella misura necessaria
          all'erogazione dei rispettivi servizi.
        </p>
        <p className="mt-3">
          Per il registro privato dei contatti professionali e gli inviti utilizziamo anche Google:
          Fogli Google, Apps Script e il servizio di posta. Il registro non è un elenco pubblico
          di iscritti e non viene pubblicato sul sito.
        </p>
        <p className="mt-3">
          Qualora un fornitore comporti trasferimenti di dati fuori dallo Spazio Economico Europeo,
          tali trasferimenti devono avvenire secondo uno dei meccanismi previsti dalla normativa
          applicabile. L'informativa viene aggiornata quando cambiano fornitori o trattamenti rilevanti.
        </p>
        <p className="mt-3">
          Google dichiara l'utilizzo di infrastrutture internazionali e descrive le garanzie
          applicabili nelle sue{' '}
          <a className="font-semibold underline" href="https://policies.google.com/privacy/frameworks?hl=it">
            norme sul trasferimento dei dati
          </a>
          . Puoi chiedere al titolare informazioni sui fornitori, sui trasferimenti e sulle
          garanzie applicabili al trattamento che ti riguarda.
        </p>
      </Section>

      <Section title="6. Conservazione">
        <p>
          I dati vengono conservati per il tempo necessario a fornire il servizio e, successivamente,
          per il periodo ragionevolmente necessario a sicurezza, gestione di contestazioni, tutela
          dei diritti e obblighi di legge. Quando i dati non sono più necessari vengono cancellati
          o anonimizzati secondo le procedure applicabili.
        </p>
        <p className="mt-3">
          In particolare, la chiusura di una relazione con il cane non elimina automaticamente
          le sessioni, le note e le revisioni già presenti nell’archivio del professionista.
          Anche la cancellazione dell’account può lasciare riferimenti storici e contenuti
          nell’archivio. Questo non attribuisce un diritto a conservarli senza limiti:
          necessità, base giuridica, durata e diritti delle persone devono essere valutati
          anche per queste copie. Puoi chiedere una verifica e la cancellazione dei dati
          nei casi previsti dalla normativa attraverso il percorso qui sotto.
        </p>
        <p className="mt-3">
          Per valutare la conservazione distinguiamo i dati necessari a un servizio ancora
          in corso, quelli richiesti da obblighi di legge e quelli indispensabili a una
          contestazione concreta. Una generica utilità futura non giustifica di per sé
          la conservazione. La rimozione dalla pagina pubblica o lo scollegamento del nome
          dall’account non equivalgono automaticamente alla cancellazione o all’anonimizzazione.
        </p>
      </Section>

      <Section title="7. Diritti">
        <p>
          Nei casi previsti dalla normativa puoi chiedere accesso, rettifica, cancellazione,
          limitazione, portabilità o opporti al trattamento. Quando il trattamento è basato sul
          consenso, puoi revocarlo per il futuro.
        </p>
        <p className="mt-3">
          Le richieste possono essere inviate a{' '}
          <a className="font-semibold underline" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
          . Resta inoltre possibile proporre reclamo al Garante per la protezione dei dati personali.
        </p>
      </Section>

      <PrivacyRequestGuide />

      <Section title="8. Ranking e decisioni automatizzate">
        <p>
          PortaleCinofilo utilizza criteri automatizzati per ordinare e filtrare risultati di ricerca.
          Il ranking non costituisce una decisione automatizzata destinata a produrre effetti giuridici
          sull'utente ai sensi dell'articolo 22 GDPR. I principali criteri del ranking sono descritti
          nella pagina “Come funziona il ranking”.
        </p>
      </Section>

      <Section id="contatti-professionali" title="9. Contatti professionali e inviti">
        <p>
          Questa sezione riguarda anche addestratori, pensioni, centri cinofili e loro referenti
          che non hanno un account PortaleCinofilo. La presenza di un'attività nel registro
          interno non crea un profilo pubblico e non comporta l'iscrizione al portale.
        </p>

        <h3 className="mt-5 font-bold text-[#18211C]">Dati e provenienza</h3>
        <p className="mt-2">
          Possiamo registrare nome del referente o dell'attività, categoria, zona, recapiti
          professionali, sito e fonte del dato. Le informazioni possono essere fornite
          direttamente dall'interessato oppure provenire dai registri professionali ENCI o CSEN
          e dai siti pubblici delle attività. Nel registro conserviamo anche, quando presenti,
          data e prova della richiesta o del consenso, messaggi inviati, risposte ed eventuale
          opposizione. Puoi chiedere la fonte specifica dei tuoi dati al contatto indicato sotto.
        </p>
        <p className="mt-3">
          La disponibilità pubblica di un recapito non costituisce consenso alle email promozionali.
          I dati reperiti nelle fonti pubbliche sono distinti dai contatti autorizzati all'invio:
          la loro raccolta e conservazione richiedono una finalità e una base giuridica proprie,
          oltre al rispetto degli obblighi di informazione. Questa informativa non attribuisce
          automaticamente tali requisiti a un elenco di indirizzi.
        </p>

        <h3 className="mt-5 font-bold text-[#18211C]">Perché trattiamo i dati</h3>
        <ul>
          <li>
            <strong>Rispondere a una richiesta:</strong> usiamo i dati necessari a fornire
            le informazioni o l'assistenza richieste e alle misure precontrattuali richieste
            dall'interessato (art. 6, par. 1, lett. b GDPR). Per un referente che agisce per
            un'organizzazione, la gestione del contatto si basa sull'interesse legittimo a
            rispondere alla sua richiesta professionale (lett. f), senza iscriverlo a campagne.
          </li>
          <li>
            <strong>Inviare presentazioni e inviti promozionali:</strong> sulla base di un
            consenso preventivo, specifico e documentato (art. 6, par. 1, lett. a GDPR e
            art. 130 del Codice privacy). Una richiesta di ricevere una presentazione autorizza
            la risposta pertinente, non una newsletter o successivi invii estranei alla richiesta.
          </li>
          <li>
            <strong>Gestire prove ed esclusioni:</strong> conserviamo le informazioni minime
            per dimostrare le autorizzazioni e rispettare revoche e opposizioni, in adempimento
            degli obblighi applicabili (lett. c); la prevenzione di duplicati e la tutela in
            caso di contestazioni si basano sul legittimo interesse del titolare (lett. f).
          </li>
        </ul>
        <p className="mt-3">
          Il consenso agli inviti è facoltativo: rifiutarlo o revocarlo non impedisce di usare
          le funzioni del portale disponibili senza comunicazioni promozionali.
        </p>

        <h3 className="mt-5 font-bold text-[#18211C]">Modalità e conservazione</h3>
        <p className="mt-2">
          Gli inviti sono preparati per categoria di attività e controllati prima dell'invio.
          Questo flusso non usa pixel per sapere se apri la mail, né attribuisce punteggi personali
          o prende decisioni con effetti giuridici su di te. Il registro serve a evitare doppioni,
          gestire le risposte e rispettare le tue scelte.
        </p>
        <p className="mt-3">
          I dati delle richieste sono conservati per gestire il confronto e il suo seguito
          richiesto; concluso questo scopo, restano solo quelli necessari per obblighi o
          contestazioni concrete. I dati per gli inviti sono utilizzati finché il consenso
          e la finalità restano validi, e cessano di essere utilizzati per invii in caso di
          revoca o opposizione. L'inserimento in una lista di ricerca non giustifica una
          conservazione indefinita: i dati privi di una necessità e di una base documentabili
          devono essere rimossi. Nessun profilo pubblico viene creato da queste liste.
        </p>
        <p className="mt-3">
          Dopo una richiesta di non essere contattato, può rimanere un registro minimo
          dell'indirizzo e dell'opposizione per impedirne la reimportazione e rispettare la tua
          scelta finché viene gestito il canale di invito. Eventuali prove conservate per una
          contestazione sono limitate a quanto necessario e separate dall'uso promozionale.
        </p>

        <h3 className="mt-5 font-bold text-[#18211C]">Come interrompere i contatti</h3>
        <p className="mt-2">
          Puoi rispondere alla mail ricevuta chiedendo di non essere più contattato oppure scrivere
          a{' '}
          <a className="font-semibold underline" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
          . Non servono un account, una motivazione o un pagamento. Puoi inoltre esercitare
          i diritti descritti nella sezione 7, compresa l'opposizione al marketing in qualsiasi
          momento e al trattamento fondato sul legittimo interesse nei casi previsti dal GDPR.
        </p>
      </Section>

      <Section title="10. Aggiornamenti">
        <p>
          Questa informativa può essere aggiornata quando cambiano funzioni, fornitori o modalità di
          trattamento. La data di revisione riportata nella pagina consente di identificare la versione
          applicabile.
        </p>
      </Section>
    </LegalLayout>
  );
}

export function CookiePage() {
  const storageRows = [
    ['Accesso all’account', 'Memoria locale · chiave di sessione sb-<progetto>-auth-token e relative chiavi di rinnovo', 'Sessione e rinnovo dell’accesso richiesto. Non è un cookie pubblicitario.', 'Fino all’uscita, alla rimozione di una sessione non più valida o alla cancellazione dal browser. La validità dell’accesso è controllata dal servizio di autenticazione.'],
    ['Recupero password', 'Session storage · pc-password-recovery-v1', 'Riprende la schermata di recupero dopo un ricaricamento. Da solo non autorizza un cambio password.', 'Valido al massimo 30 minuti, o meno se scade prima la sessione; rimosso al termine del flusso. Il browser lo elimina alla chiusura della sessione della scheda.'],
    ['Aspetto del sito', 'Local storage · pawconnect-theme', 'Ricorda la scelta Chiaro, Scuro o Auto quando la imposti.', 'Senza scadenza automatica, fino alla modifica o alla cancellazione.'],
    ['Percorso Impara', 'Local storage · portalecinofilo-impara-v3; eventuale versione precedente pawconnect-impara-stage1-v2', 'Conserva nel browser appunti, letture, esercizi e quiz del percorso utilizzato. Non è sincronizzato con un account.', 'Senza scadenza automatica, fino all’azzeramento o alla cancellazione. Il comando qui sotto rimuove anche la versione precedente.'],
    ['Scelta del cane', 'Local storage · pawconnect-before-dog-v1', 'Ricorda le risposte quando compili il test. Il risultato viene calcolato sul dispositivo; le risposte non sono inviate al professionista dalla ricerca.', 'Senza scadenza automatica, fino a Ricomincia o alla cancellazione. Il comando qui sotto rimuove anche le bozze delle versioni precedenti.'],
    ['Guida professionista', 'Memoria locale · prefisso pc-pro-explored-v1, seguito dall’identificativo dell’account', 'Ricorda gli strumenti che hai segnato come esplorati, distinti per account.', 'Senza scadenza automatica, fino alla cancellazione.'],
    ['Navigazione e modalità offline', 'Cache Storage · portalecinofilo-*; eventuali cache precedenti k9world-*', 'Il service worker conserva file pubblici del sito e la pagina offline. Non salva risposte delle API, messaggi o documenti privati.', 'Fino all’aggiornamento della cache, alla sua rimozione da parte del browser o alla cancellazione manuale. Le risorse possono essere scaricate nuovamente durante l’uso.'],
  ];
  return (
    <LegalLayout title="Cookie e dati locali" subtitle="Cosa viene salvato nel tuo browser e come gestirlo." icon={<Cookie className="w-7 h-7" />}>
      <VersionStamp updated="21 ottobre 2026" />
      <Section title="1. Funzioni del sito, senza tracciamento pubblicitario">
        <p>La configurazione applicativa attuale non integra Google Analytics, Meta Pixel, TikTok Pixel, retargeting o profilazione pubblicitaria. Utilizza memoria locale per accesso, sicurezza e funzioni che scegli di usare, come il tema, il test di scelta e il percorso Impara. Il codice dell’applicazione non imposta cookie tramite JavaScript.</p>
        <p className="mt-3">Local storage, session storage e cache non sono cookie, ma sono comunque tecnologie che conservano informazioni sul dispositivo. Qui trovi finalità e durata: chiamare uno strumento «tecnico» non autorizza a usarlo per pubblicità o finalità diverse.</p>
        <p className="mt-3">Per gli strumenti strettamente necessari alle funzioni richieste è prevista un’informativa senza consenso preventivo. La navigazione non vale come consenso a tracciamenti futuri: prima di introdurli serviranno una valutazione e, quando richiesto, una scelta libera e revocabile che li blocchi fino all’accettazione.</p>
        <p className="mt-3"><a className="font-semibold underline" href="#gestisci-dati-locali">Gestisci i dati salvati su questo dispositivo</a></p>
      </Section>
      <Section title="2. Inventario e durata">
        <p>I nomi riportati servono a riconoscere le voci nelle impostazioni del browser. Alcune chiavi usano ancora i nomi storici pawconnect e k9world. L’asterisco indica un insieme di cache con lo stesso prefisso. Le preferenze non sono condivise automaticamente fra dispositivi o browser.</p>
        <div className="mt-4 overflow-x-auto" role="region" aria-label="Inventario dei dati locali" tabIndex={0}>
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <caption className="sr-only">Funzione, tecnologia, finalità e durata della memoria del browser</caption>
            <thead><tr>{['Funzione', 'Tecnologia e nome', 'Finalità', 'Durata'].map(label => <th key={label} scope="col" className="border-b border-stone-300 p-3 align-top">{label}</th>)}</tr></thead>
            <tbody>{storageRows.map(([name, technology, purpose, duration]) => <tr key={name}><th scope="row" className="border-b border-stone-200 p-3 align-top">{name}</th>{[technology, purpose, duration].map(text => <td key={text} className="max-w-xs break-words border-b border-stone-200 p-3 align-top">{text}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </Section>
      <Section title="3. Connessioni e servizi esterni">
        <p>Il browser si collega a Vercel per ricevere il sito e a Supabase per le funzioni che richiedono dati o autenticazione. Queste richieste comportano dati tecnici come l’indirizzo IP; l’assenza di pixel pubblicitari non significa assenza di trattamenti di dati.</p>
        <p className="mt-3">Le immagini predefinite sono distribuite dal portale. Le immagini caricate dagli utenti possono provenire dallo storage del servizio; eventuali foto precedentemente salvate come URL esterni contattano il relativo sito quando vengono visualizzate. I collegamenti a social e fonti aprono il sito esterno solo quando li selezioni: non sono feed social incorporati.</p>
        <p className="mt-3">I fornitori possono gestire log e misure di sicurezza della propria infrastruttura. Per titolare, fornitori e diritti consulta l’<a className="font-semibold underline" href="/privacy">informativa privacy</a>. Puoi segnalare dubbi a <a className="font-semibold underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
      </Section>
      <section id="gestisci-dati-locali" aria-labelledby="local-data-heading" className="mb-8 scroll-mt-24">
        <h2 id="local-data-heading" className="mb-3 text-xl font-bold text-stone-900">4. Gestisci i dati locali</h2>
        <BrowserDataControls />
        <noscript><p>Per usare questi comandi attiva JavaScript, oppure cancella i dati del sito dalle impostazioni del browser.</p></noscript>
      </section>
      <Section title="5. Se il browser blocca il salvataggio">
        <p>Puoi continuare a consultare i contenuti. Tema e test funzionano anche senza memoria persistente, ma le scelte potrebbero andare perse alla chiusura. L’accesso potrebbe richiedere un nuovo login; Impara permette di esportare un backup o scaricare il quaderno.</p>
      </Section>
    </LegalLayout>
  );
}

export function TermsPage() {
  return (
    <LegalLayout
      title="Termini di utilizzo"
      subtitle="Regole essenziali per proprietari e visitatori di PortaleCinofilo."
      icon={<FileText className="w-7 h-7" />}
    >
      <VersionStamp updated={LEGAL_NOTICE_DATE} version={LEGAL_NOTICE_VERSION} />

      <Section title="1. Natura del servizio">
        <p>
          PortaleCinofilo è una piattaforma digitale dedicata alla cultura cinofila, alla conoscenza,
          alla ricerca di professionisti e alla continuità della relazione tra persona, cane e
          professionista.
        </p>
        <p className="mt-3">
          Salvo indicazione espressa contraria, PortaleCinofilo non presta direttamente il servizio
          cinofilo offerto dal professionista e non diventa parte del rapporto professionale tra
          utente e professionista.
        </p>
      </Section>

      <Section title="2. Account e informazioni fornite">
        <p>
          La registrazione richiede l’accettazione di questi termini; l’informativa privacy descrive
          separatamente il trattamento dei dati. L’accettazione non autorizza invii promozionali.
          L'utente deve fornire informazioni accurate e mantenere sicure le proprie credenziali.
          Le informazioni relative al cane, incluse esigenze, comportamento e condizioni rilevanti
          per il servizio richiesto, devono essere comunicate in modo veritiero e responsabile.
        </p>
      </Section>

      <Section title="3. Richieste, accordi e pagamenti">
        <p>
          Le funzioni di richiesta o prenotazione servono principalmente a mettere in
          contatto proprietario e professionista e a gestirne lo stato operativo. PortaleCinofilo
          non incassa attualmente pagamenti per la prestazione professionale.
        </p>
        <p className="mt-3">
          Prezzo definitivo, condizioni della prestazione, eventuali pagamenti, cancellazioni e altri
          accordi commerciali restano tra proprietario e professionista salvo diversa indicazione
          esplicita futura della piattaforma.
        </p>
      </Section>

      <Section title="4. Profili e verifiche">
        <p>
          PortaleCinofilo distingue tra profilo approvato, professionista verificato, qualifica
          verificata e risultato verificato. Una verifica indica esclusivamente che una specifica
          informazione ha superato il processo previsto dalla piattaforma sulla base delle evidenze
          disponibili.
        </p>
        <p className="mt-3">
          La verifica non garantisce il risultato futuro di una prestazione e non sostituisce la
          valutazione individuale del professionista da parte dell'utente.
        </p>
      </Section>

      <Section title="5. Albo d'Oro PortaleCinofilo">
        <p>
          L'Albo d'Oro è una classificazione editoriale interna basata sui criteri dichiarati da
          PortaleCinofilo e sulle informazioni verificate disponibili. Non costituisce titolo
          professionale, certificazione pubblica, qualifica ENCI o FCI né riconoscimento rilasciato
          da un'autorità esterna.
        </p>
      </Section>

      <Section title="6. Recensioni e contenuti">
        <p>
          Recensioni e contributi devono riferirsi a esperienze reali e rispettare persone e legge.
          PortaleCinofilo può moderare o rimuovere contenuti falsi, manipolati, abusivi, illeciti,
          discriminatori o non pertinenti.
        </p>
        <p className="mt-3">
          Chi carica testi, foto o altri contenuti dichiara di avere il diritto di utilizzarli e
          concede alla piattaforma le autorizzazioni necessarie a mostrarli nell'ambito del servizio.
        </p>
      </Section>

      <Section title="7. Contenuti educativi">
        <p>
          I contenuti di Impara, Prima del cane e delle altre aree informative hanno finalità
          generali di educazione e informazione. Non sostituiscono una valutazione veterinaria,
          comportamentale o professionale individuale quando questa sia necessaria.
        </p>
      </Section>

      <Section title="8. Aggiornamenti e disponibilità">
        <p>
          Le funzioni e i processi di PortaleCinofilo possono evolvere. Correzioni, manutenzione
          o esigenze di sicurezza possono rendere temporaneamente indisponibili parti del servizio.
        </p>
      </Section>

      <Section title="9. Segnalazioni">
        <p>
          Per assistenza, contestazioni o segnalazioni puoi scrivere a{' '}
          <a className="font-semibold underline" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </Section>
    </LegalLayout>
  );
}

export function ProfessionalTermsPage() {
  return (
    <LegalLayout
      title="Termini per i professionisti"
      subtitle="Trasparenza su pubblicazione, verifiche, ranking e rapporto con PortaleCinofilo."
      icon={<Scale className="w-7 h-7" />}
    >
      <VersionStamp updated={LEGAL_NOTICE_DATE} version={LEGAL_NOTICE_VERSION} />

      <Section title="1. Candidatura e pubblicazione">
        <p>
          La candidatura non comporta automaticamente la pubblicazione. PortaleCinofilo può verificare
          coerenza, identità, informazioni professionali e requisiti ritenuti necessari prima di
          approvare un profilo.
        </p>
      </Section>

      <Section title="2. Veridicità delle informazioni">
        <p>
          Il professionista è responsabile della veridicità e dell'aggiornamento di nome, servizi,
          prezzi indicativi, esperienza, qualifiche, risultati, fotografie, fonti e documentazione
          caricata e dichiara di avere il diritto di utilizzarli.
        </p>
        <p className="mt-3">
          Informazioni false, documenti manipolati, appropriazione dell'identità altrui o risultati
          non veritieri possono comportare rimozione del dato, perdita dello stato verificato,
          sospensione o esclusione dalla piattaforma.
        </p>
      </Section>

      <Section title="3. Significato delle verifiche">
        <ul>
          <li><strong>Profilo approvato:</strong> il profilo può essere pubblicato nella piattaforma.</li>
          <li><strong>Professionista verificato:</strong> il processo previsto per il profilo è stato completato.</li>
          <li><strong>Qualifica verificata:</strong> la verifica riguarda esclusivamente la specifica qualifica.</li>
          <li><strong>Risultato verificato:</strong> la verifica riguarda esclusivamente lo specifico risultato.</li>
        </ul>
        <p className="mt-3">
          Le verifiche possono essere corrette, revocate o riesaminate quando emergono nuovi elementi,
          errori o variazioni della fonte.
        </p>
      </Section>

      <Section title="4. Ranking">
        <p>
          I principali criteri del ranking sono descritti nella pagina “Come funziona il ranking”.
          In particolare, corrispondenza con il servizio cercato, area geografica, esperienza,
          informazioni verificate e, per determinate ricerche sportive o di addestramento, merito
          sportivo verificato possono incidere sulla posizione.
        </p>
        <p className="mt-3 font-semibold">
          L'acquisto di un eventuale piano PortaleCinofilo Pro non consente di acquistare una posizione
          migliore nel ranking meritocratico.
        </p>
      </Section>

      <Section title="5. Accesso ai dati del cliente e del cane">
        <p>
          Il professionista può utilizzare i dati resi disponibili tramite PortaleCinofilo soltanto
          per gestire la richiesta o relazione autorizzata e nel rispetto della normativa applicabile.
          Non acquisisce diritti generali sul database, sui dati di altri utenti o su informazioni
          non necessarie alla relazione. La conservazione di un archivio non attribuisce un diritto
          illimitato sui dati personali: il professionista deve valutare necessità e durata,
          rispettare i diritti delle persone e collaborare alla gestione delle richieste che
          riguardano i dati trattati attraverso il portale. La fine di una relazione impedisce
          i nuovi accessi non autorizzati, ma non cancella automaticamente i contributi già archiviati.
        </p>
      </Section>

      <Section title="6. Restrizioni, sospensione e cessazione">
        <p>
          In caso di restrizione o sospensione PortaleCinofilo comunica, salvo impedimenti legali o
          motivi di sicurezza, le ragioni principali della decisione. Nei casi gravi, urgenti,
          fraudolenti, illeciti o di ripetuta violazione delle regole possono essere adottate misure
          immediate nei limiti consentiti dalla normativa applicabile.
        </p>
      </Section>

      <Section title="7. Modifiche dei termini">
        <p>
          Le modifiche sostanziali dei presenti termini vengono comunicate ai professionisti con un
          preavviso normalmente non inferiore a 15 giorni, salvo i casi in cui la legge consenta o
          richieda un'applicazione più rapida.
        </p>
      </Section>

      <Section title="8. Contestazioni e contatti">
        <p>
          Un professionista può chiedere chiarimenti, contestare una verifica o segnalare un problema
          scrivendo a{' '}
          <a className="font-semibold underline" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
          . Le contestazioni vengono attualmente gestite manualmente.
        </p>
      </Section>
    </LegalLayout>
  );
}

export function RankingPage() {
  return (
    <LegalLayout
      title="Come funziona il ranking"
      subtitle="I principali criteri con cui PortaleCinofilo ordina i risultati."
      icon={<ListOrdered className="w-7 h-7" />}
    >
      <VersionStamp />

      <Section title="Come si legge un risultato">
        <p><strong>Un esempio.</strong> Cerchi aiuto per il tuo cucciolo a Rimini. Due addestratori offrono il servizio nella zona: quando la distanza è disponibile, l’elenco iniziale mostra prima chi è più vicino. Una medaglia nella disciplina sportiva non fa salire l’altro profilo nella ricerca per il cucciolo.</p>
        <dl className="pc-glossario"><dt>IGP</dt><dd>Disciplina sportiva che comprende piste, obbedienza e difesa.</dd><dt>Badge</dt><dd>Segno accanto a una specifica qualifica o a un risultato. Leggi cosa è stato controllato e quale fonte lo documenta.</dd><dt>Albo d’Oro PortaleCinofilo</dt><dd>Nei termini indica i riconoscimenti sportivi previsti dal portale. Non è un registro professionale ufficiale e non determina l’ordine dei risultati.</dd></dl>
      </Section>
      <Section title="1. Obiettivo">
        <p>
          Il ranking prova a mostrare risultati pertinenti alla ricerca dell'utente senza trasformare
          la competenza professionale in uno spazio pubblicitario acquistabile.
        </p>
      </Section>

      <Section title="2. Ricerca per la vita quotidiana">
        <p>La ricerca normale mostra i professionisti approvati che offrono il servizio cercato e coprono la zona indicata. Per l’addestramento vengono inclusi quelli che hanno attivato la visibilità nella gestione del cane.</p>
        <p className="mt-3">L’ordine iniziale segue la distanza, quando disponibile, poi il nome. È possibile ordinare anche per esperienza o prezzo. L’ordinamento scelto dall’utente viene rispettato. Le valutazioni riguardano le singole prestazioni svolte: non formano un punteggio generale del professionista o del centro e non determinano l’ordine della ricerca.</p>
      </Section>

      <Section title="3. Sport cinofili">
        <p>Sport cinofili è una sezione distinta. Mostra chi ha scelto di offrire un percorso sportivo, con un servizio di addestramento attivo, nella disciplina e nella zona cercate. Le discipline offerte sono dichiarate dal professionista: non costituiscono una qualifica o un risultato verificato.</p>
        <p className="mt-3">I risultati IGP non attribuiscono precedenza nelle altre discipline o nella ricerca quotidiana. In questa versione gli elenchi Sport seguono gli stessi ordinamenti pratici della ricerca normale. I badge eventualmente presenti nel profilo descrivono il risultato indicato e non modificano questo ordine.</p>
      </Section>

      <Section title="4. Zona e distanza">
        <p>Indicando una zona si vedono i professionisti che la coprono. Per cercare anche altrove si può cambiare o cancellare la città. Non vengono aggiunti automaticamente risultati fuori zona in base ai titoli sportivi. Le distanze pubbliche sono approssimate per proteggere la posizione esatta del professionista.</p>
      </Section>

      <Section title="5. La posizione non è in vendita">
        <p className="font-semibold">
          Pagare PortaleCinofilo non permette di comprare merito, verifiche o una posizione migliore
          nel ranking meritocratico.
        </p>
        <p className="mt-3">
          Eventuali futuri servizi a pagamento potranno offrire strumenti professionali aggiuntivi,
          ma non altereranno la sostanza dei criteri di competenza e merito dichiarati in questa pagina.
        </p>
      </Section>

      <Section title="6. Limiti">
        <p>
          Il ranking è uno strumento di orientamento e non garantisce che il primo risultato sia il
          professionista migliore in assoluto per ogni cane o situazione. L'utente deve valutare il
          profilo completo, il contesto e il confronto diretto con il professionista.
        </p>
      </Section>
    </LegalLayout>
  );
}

export function AboutPage() {
  return <LegalLayout title="Chi siamo" subtitle="Per conoscere il cane e trovare chi può aiutarti nella vita di tutti i giorni." icon={<ShieldCheck aria-hidden className="w-7 h-7"/>}>
    <Section title="Un progetto di Luigi Ciapparelli"><p>Quando ho iniziato a lavorare con il mio cane, la domanda più difficile era semplice: da dove comincio? Ho creato PortaleCinofilo per dare alle famiglie un punto di partenza, anche prima di scegliere un cane.</p></Section>
    <Section title="Dalla lettura al campo"><p>Puoi <RouteLink to="/impara">leggere una lezione gratuita</RouteLink>, provare un esercizio e <RouteLink to="/search?type=trainer">cercare chi lavora nella tua zona</RouteLink>. Per i professionisti c’è uno Studio dove organizzare appuntamenti e seguire il lavoro a casa. La rete sta prendendo forma a partire dalla Romagna.</p></Section>
    <Section title="Chi entra nella ricerca"><p>Creare un account non pubblica un’attività. Prima della pubblicazione il portale esamina la candidatura. Un servizio dichiarato, un attestato in verifica e una qualifica verificata sono informazioni diverse. La verifica riguarda il dato indicato: non è una garanzia sul risultato della lezione.</p><p className="mt-3"><RouteLink to="/ranking">Come leggere verifiche e risultati</RouteLink></p></Section>
    <Section title="Parliamone"><p>Per una domanda sul progetto o per segnalare un’informazione da correggere puoi <RouteLink to="/contact">contattare Luigi</RouteLink>. Per i dati personali trovi il titolare e i canali dedicati nell’<RouteLink to="/privacy">informativa privacy</RouteLink>.</p></Section>
  </LegalLayout>;
}

function ContactComposer() {
  const topics=['Informazioni sul portale','Candidatura professionista','Aiuto con l’account','Segnala un problema','Privacy e dati'];
  const [topic,setTopic]=useState(topics[0]),[message,setMessage]=useState('');
  const url='mailto:'+CONTACT_EMAIL+'?subject='+encodeURIComponent('PortaleCinofilo · '+topic)+(message.trim()?'&body='+encodeURIComponent(message.trim()):'');
  return <section className="pc-contatti" aria-labelledby="scrivi-titolo"><div><h2 id="scrivi-titolo">Scrivi a PortaleCinofilo</h2><p>Scegli l’argomento e prepara il messaggio. Si aprirà la tua app di posta: potrai rileggerlo e inviarlo da lì.</p></div>
    <label htmlFor="contatto-tema">Di cosa hai bisogno?</label><select id="contatto-tema" value={topic} onChange={e=>setTopic(e.target.value)}>{topics.map(t=><option key={t}>{t}</option>)}</select>
    <label htmlFor="contatto-testo">Il tuo messaggio <small>(facoltativo)</small></label><textarea id="contatto-testo" rows={3} maxLength={900} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Come possiamo aiutarti?"/>
    <a className="pc-contact-send" href={url}>Apri la tua email</a>
  </section>;
}

export function ContactPage() {
  return <LegalLayout title="Contatti" subtitle="Domande sul progetto, aiuto con il profilo e segnalazioni." icon={<Mail className="w-7 h-7" />}>
    <div className="pc-contact-grid"><ContactComposer/><div>
      <InfoCard title="Contatti diretti"><p>Puoi usare anche il tuo programma di posta o telefonare.</p>
      <a className="pc-direct-contact" href={'mailto:'+CONTACT_EMAIL}>{CONTACT_EMAIL}</a>
      <a className="pc-direct-contact" href="tel:+393534077841">+39 353 407 7841</a></InfoCard>
      <InfoCard title="Per la tua attività"><p>Scopri come <RouteLink to="/become-pro">usare il gestionale per professionisti</RouteLink> o <RouteLink to="/signup?role=professional">iscrivere la tua attività</RouteLink>.</p></InfoCard>
      <InfoCard title="Privacy e segnalazioni"><p>Per chiedere una rettifica o esercitare i tuoi diritti, consulta la <a href="/privacy#richieste-privacy">guida alle richieste privacy</a>.</p></InfoCard>
    </div></div>
  </LegalLayout>;
}

function LegalLayout({
  title,
  subtitle,
  icon,
  children,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main className="pc-info-page min-h-screen bg-[#F5F1E7]">
      <section className="bg-[#18211C] text-white">
        <div className="pc-info-intro max-w-5xl mx-auto px-6 py-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#235B40]/30 text-[#E4EEE7] border border-[#E4EEE7]/15 mb-6">
            {icon}
          </div>
          <p className="uppercase tracking-[0.22em] text-xs font-semibold text-[#D5A33A] mb-3">
            PortaleCinofilo
          </p>
          <h1 className="text-4xl md:text-5xl font-bold">{title}</h1>
          <p className="text-[#D7DED8] mt-3 text-lg">{subtitle}</p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 py-10">
        <div className="bg-[#FFFEFA] border border-[#D8D5CC] rounded-3xl p-6 md:p-8 shadow-sm">
          {children}
        </div>
      </section>
    </main>
  );
}

function VersionStamp({ updated = '30 settembre 2026', version }: { updated?: string; version?: string }) {
  return (
    <div className="mb-8 rounded-2xl border border-stone-200 bg-stone-50 p-4 flex gap-3 text-stone-700">
      <FileText className="w-5 h-5 mt-0.5 shrink-0" />
      <div>
        <div className="font-bold">Informazioni sul servizio</div>
        <p className="text-sm mt-1">
          Ultimo aggiornamento: {updated}.{version ? ` Versione ${version}.` : ''}{' '}
          Per informazioni o per esercitare i tuoi diritti scrivi a{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="break-all font-semibold underline">{CONTACT_EMAIL}</a>.
        </p>
      </div>
    </div>
  );
}

function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mb-7 last:mb-0 scroll-mt-28">
      <h2 className="text-xl font-bold text-[#18211C] mb-2">{title}</h2>
      <div className="prose max-w-none text-[#3F4943] prose-ul:my-2 prose-li:my-1 prose-strong:text-[#18211C]">
        {children}
      </div>
    </section>
  );
}

function InfoCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-[#D8D5CC] bg-[#FFFEFA] p-5">
      <h2 className="font-bold text-[#18211C] mb-2">{title}</h2>
      {children}
    </div>
  );
}
