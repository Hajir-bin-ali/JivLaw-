import type { CommunityGuidelinesTranslation } from '../types';

export const communityGuidelinesIt: CommunityGuidelinesTranslation = {
  heroBadge: 'Standard Internazionali di Sicurezza della Community',
  heroOfficialUpdate: 'Regolamento Ufficiale JivLaw',
  heroTitle: 'Linee Guida della Community JivLaw',
  heroDescription:
    'Queste linee guida mantengono JivLaw uno spazio sicuro, inclusivo e creativo, nel pieno rispetto della legge e dei diritti di ogni utente. Tutte le regole vengono applicate in modo equo, trasparente e coerente per tutti i creator e gli spettatori.',
  menuDesc: 'Regole di sicurezza dei contenuti, segnalazioni, moderazione e sanzioni della community',
  searchPlaceholder: 'Cerca argomenti del regolamento (es. copyright, dirette LIVE, ricorsi, spam)...',
  searchAria: 'Cerca tra gli argomenti delle Linee Guida della Community',
  clearSearchAria: 'Cancella ricerca',
  quickNavHeading: 'Navigazione Rapida ({count} Categorie)',
  emptySearchTitle: 'Nessun argomento corrispondente trovato',
  emptySearchHint:
    'Prova un’altra parola chiave come "violenza", "copyright", "segnalazione" o "sanzioni".',
  showAllCategoriesBtn: 'Mostra Tutte le Categorie',
  sectionPrefix: 'SEZIONE',
  allowedExamplesTitle: 'Esempi Consentiti',
  prohibitedExamplesTitle: 'Violazioni Vietate',
  footerCommitment:
    'Utilizzando i servizi JivLaw, tutti gli utenti accettano di rispettare l’etica della community, i colleghi creator e le leggi vigenti.',
  backToTopBtn: 'Torna in Cima',
  defaultBackLabel: 'Indietro',
  backToProfileBtn: 'Torna al Profilo',
  backToSettingsBtn: 'Torna alle Impostazioni',
  sections: [
    {
      id: 'allowed-vs-prohibited',
      number: '01',
      title: 'Contenuti Consentiti e Vietati',
      subtitle: 'Standard fondamentali per la creatività, la sicurezza pubblica e l’integrità della community JivLaw.',
      summary:
        'JivLaw incoraggia un’espressione creativa autentica, informativa, divertente e rispettosa. I contenuti pubblicati non devono mai mettere a rischio la sicurezza fisica, il benessere psicologico o la tutela legale degli altri.',
      details: [
        'Contenuti educativi, arte, musica, comicità, video di cucina, vlog quotidiani, sport e recensioni di prodotti sono i benvenuti purché rispettino le leggi applicabili.',
        'I contenuti che promuovono autolesionismo, disinformazione medica o d’emergenza pericolosa per la vita, oppure beni illegali verranno rimossi.',
      ],
      allowedExamples: [
        'Tutorial creativi, educazione digitale, esibizioni di danza o copertura di eventi locali della community.',
        'Intrattenimento e sfide sicure che non causano infortuni né danni a proprietà pubbliche o private.',
      ],
      prohibitedExamples: [
        'Sfide pericolose (giochi di soffocamento, guida spericolata o uso improprio del fuoco in aree a rischio).',
        'False cure mediche che scoraggiano il ricorso alle cure d’emergenza o diffusione di falsi allarmi su calamità.',
      ],
    },
    {
      id: 'harassment-violence',
      number: '02',
      title: 'Molestie, Bullismo, Minacce e Violenza',
      subtitle: 'Tutela della dignità umana e della sicurezza personale.',
      summary:
        'JivLaw vieta severamente qualsiasi forma di bullismo, molestie mirate, intimidazioni, doxxing, estorsione ed esaltazione della violenza o dell’autolesionismo.',
      details: [
        'Non attaccare ripetutamente singole persone o altri creator tramite video, Duetti/Stitch offensivi, commenti o messaggi privati.',
        'Condividere dati personali sensibili senza consenso (indirizzi di casa, documenti d’identità, coordinate bancarie o numeri di telefono privati) costituisce una violazione grave.',
        'È severamente vietato qualsiasi contenuto che mostri violenza estrema, maltrattamento di animali o istigazione al suicidio.',
      ],
      allowedExamples: [
        'Critiche costruttive rivolte a opere pubbliche, politiche o temi sociali senza attacchi personali né minacce.',
        'Campagne di sensibilizzazione sulla salute mentale e supporto al recupero per vittime di bullismo.',
      ],
      prohibitedExamples: [
        'Minacciare l’incolumità fisica di qualcuno nei commenti o incitare i follower a molestare un account (brigading).',
        'Diffondere l’indirizzo di casa o il numero privato di un altro utente senza autorizzazione (doxxing).',
      ],
    },
    {
      id: 'sexual-content',
      number: '03',
      title: 'Pornografia e Contenuti Sessuali Vietati',
      subtitle: 'Mantenere JivLaw sicuro e adatto a un pubblico generale.',
      summary:
        'Sono severamente vietati su JivLaw la pornografia esplicita, atti sessuali, contenuti feticisti, servizi di prostituzione e materiale intimo non consensuale (incluse falsificazioni AI/deepfake).',
      details: [
        'La nudità esplicita e la rappresentazione di atti sessuali sono vietate in video, foto profilo, copertine e dirette LIVE.',
        'Il divieto include sollecitazioni o link verso servizi sessuali a pagamento e contenuti espliciti di terze parti.',
        'La diffusione di immagini o video intimi senza consenso comporta la rimozione immediata e permanente dell’account.',
      ],
      allowedExamples: [
        'Materiali scientifici e non espliciti di educazione alla salute riproduttiva.',
        'Documentazione di arte classica, sport acquatici o contenuti di moda appropriati in un contesto pubblico.',
      ],
      prohibitedExamples: [
        'Video o immagini di nudità esplicita, scene sessuali o audio e testi erotici espliciti.',
        'Promozione di servizi di escort per adulti nella bio del profilo, nelle didascalie o nei messaggi privati (Posta).',
      ],
    },
    {
      id: 'child-safety',
      number: '04',
      title: 'Protezione dei Minori e Sicurezza degli Utenti',
      subtitle: 'Politica di tolleranza zero a tutela dei minorenni.',
      summary:
        'JivLaw applica una rigorosa politica di tolleranza zero contro qualsiasi forma di sfruttamento minorile, materiale pedopornografico (CSAE/CSAM), adescamento (grooming) o contenuti che mettano in pericolo i minori.',
      details: [
        'Qualsiasi materiale che sessualizzi i minori — incluse immagini, animazioni, testi o link — viene immediatamente rimosso e segnalato alle autorità competenti.',
        'È severamente vietato contattare minori per adescarli, costringerli, estorcerli o richiedere contenuti privati.',
        'Bambini e adolescenti non devono apparire in contenuti che mostrino pericoli fisici, uso di sostanze illegali o sfruttamento commerciale.',
      ],
      allowedExamples: [
        'Contenuti adatti alle famiglie, attività educative ed esibizioni artistiche o musicali sicure di giovani sotto supervisione genitoriale.',
        'Educazione alla sicurezza digitale per genitori e adolescenti per prevenire i reati informatici.',
      ],
      prohibitedExamples: [
        'Qualsiasi materiale di sfruttamento minorile, commenti sessualizzati verso minori o tentativi di adescamento nella Posta.',
        'Filmare minori mentre eseguono acrobazie ad alto rischio per ottenere visualizzazioni o regali.',
      ],
    },
    {
      id: 'hate-speech',
      number: '05',
      title: 'Incitamento all’Odio e Discriminazione',
      subtitle: 'Rispetto per la diversità di etnia, religione, origine, genere e condizione personale.',
      summary:
        'Non tolleriamo discorsi d’odio che ledano la dignità umana, promuovano stereotipi dannosi o incitino alla violenza contro individui o gruppi in base a caratteristiche protette.',
      details: [
        'Le caratteristiche protette includono etnia, origine, religione, credo, nazionalità, genere, disabilità fisica o mentale, età e condizioni mediche.',
        'Sono vietati insulti discriminatori, disumanizzazione, negazione di atrocità umanitarie e simboli di gruppi d’odio o estremisti.',
      ],
      allowedExamples: [
        'Approfondimenti storici equilibrati, dialogo interculturale o educazione pacifica ai diritti umani.',
        'Opere artistiche o giornalistiche che documentano l’impegno contro le discriminazioni senza promuovere odio.',
      ],
      prohibitedExamples: [
        'Indicare gruppi etnici o religiosi con epiteti dispregiativi o descriverli come una minaccia per la società.',
        'Incitare all’esclusione, all’espulsione o alla violenza contro persone con disabilità o comunità minoritarie.',
      ],
    },
    {
      id: 'fraud-spam-illegal',
      number: '06',
      title: 'Frodi, Spam e Attività Illegali',
      subtitle: 'Protezione degli utenti da reati finanziari, phishing e manipolazione della piattaforma.',
      summary:
        'JivLaw vieta truffe finanziarie, link di phishing, gioco d’azzardo illegale, commercio di beni proibiti, spam automatizzato e manipolazione artificiale delle interazioni.',
      details: [
        'Le transazioni su Jivlo Market, il portafoglio Monete e i regali ai creator devono svolgersi onestamente tramite le funzioni ufficiali.',
        'È vietato usare bot, script automatizzati o account multipli per alterare visualizzazioni, Mi piace, commenti o follower.',
        'È severamente vietato promuovere siti di gioco d’azzardo illegali, stupefacenti, armi illegali o servizi di hacking.',
      ],
      allowedExamples: [
        'Promuovere piccole imprese, creazioni digitali o servizi legali su Jivlo Market con prezzi e descrizioni onesti.',
        'Condividere in modo ragionevole il proprio portfolio o negozio ufficiale senza inviare spam di massa.',
      ],
      prohibitedExamples: [
        'Inviare link falsi che promettono "Monete JivLaw Gratis" per rubare le credenziali di accesso degli utenti.',
        'Promuovere siti di scommesse illegali, truffe di raddoppio istantaneo o inondare ripetutamente i commenti.',
      ],
    },
    {
      id: 'copyright-impersonation',
      number: '07',
      title: 'Violazione del Copyright e Furto d’Identità',
      subtitle: 'Rispetto per le opere originali dei creator e autenticità degli account.',
      summary:
        'Rispetta i diritti di proprietà intellettuale degli altri creator e non spacciarti mai per un’altra persona, personaggio pubblico, marchio o membro ufficiale dello staff JivLaw.',
      details: [
        'Carica solo video, audio e immagini che hai realizzato personalmente o per i quali hai autorizzazione (incluso il catalogo audio ufficiale di JivLaw e le funzioni Duetto/Stitch).',
        'Gli account non possono usare nomi, foto o biografie ingannevoli che simulino profili ufficiali di terzi o rappresentanti JivLaw.',
        'Gli account parodia o fan club devono indicare chiaramente la propria natura nella bio per non trarre in inganno gli utenti.',
      ],
      allowedExamples: [
        'Usare Duetto, Stitch o audio ufficiali JivLaw citando il creator originale.',
        'Community di fan chiaramente etichettate come "Fan Account" nella bio del profilo.',
      ],
      prohibitedExamples: [
        'Scaricare il video di un altro creator e ricaricarlo come opera propria rimuovendo i crediti.',
        'Usare nomi come "Admin Ufficiale JivLaw" per chiedere agli utenti codici OTP WhatsApp o password.',
      ],
    },
    {
      id: 'live-and-interaction',
      number: '08',
      title: 'Regole per Dirette LIVE e Interazioni',
      subtitle: 'Standard di sicurezza per le interazioni in tempo reale tramite LIVE, Commenti e Posta.',
      summary:
        'Le dirette LIVE, le sezioni commenti e i messaggi della Posta devono restare luoghi accoglienti e sicuri, privi di sfruttamento o molestie.',
      details: [
        'Gli host LIVE sono responsabili della moderazione delle proprie trasmissioni, inclusa la disattivazione o la rimozione degli spettatori che molestano o fanno spam.',
        'È vietato trasmettere in diretta mentre si guida o si compiono attività che mettono in pericolo sé stessi o gli altri.',
        'È vietato promettere premi falsi o fare pressione emotiva o ingannevole sugli spettatori per ottenere Monete o Regali.',
      ],
      allowedExamples: [
        'Sessioni di domande e risposte dei creator, esibizioni musicali acustiche, chiacchierate con la community o dimostrazioni di cucina dal vivo.',
        'Host che utilizzano gli strumenti di moderazione degli spettatori per mantenere serena la chat LIVE.',
      ],
      prohibitedExamples: [
        'Avviare una diretta ingannevole del tipo "Invia regali per partecipare a una finta estrazione a premi".',
        'Inviare spam ripetuto o molestie nella Posta di utenti che rifiutano di interagire.',
      ],
    },
    {
      id: 'how-to-report',
      number: '09',
      title: 'Come Segnalare Video, Commenti e Account',
      subtitle: 'Passaggi rapidi per contribuire a mantenere la community JivLaw sicura e affidabile.',
      summary:
        'Ogni utente può segnalare in modo riservato contenuti o comportamenti contrari alle regole direttamente dall’app. L’identità di chi segnala non viene mai rivelata alla persona segnalata.',
      details: [
        'Segnalare un Video: nel Feed o nel lettore video, tocca il pulsante Condividi / Altre opzioni, seleziona l’icona Segnala (Bandiera), scegli il motivo della violazione e invia.',
        'Segnalare un Commento: apri il pannello commenti del video e tocca Segnala sul commento inappropriato per inviarlo alla coda di revisione.',
        'Segnalare o Bloccare un Account: apri il Profilo dell’utente, poi tocca Segnala per inviare una segnalazione oppure Blocca per interrompere subito ogni interazione.',
      ],
      allowedExamples: [
        'Segnalare video truffa di phishing o commenti d’odio scegliendo la categoria di violazione corrispondente.',
        'Usare Blocca nel Profilo o nelle Impostazioni per fermare immediatamente messaggi o contatti da account molesti.',
      ],
      prohibitedExamples: [
        'Coordinare false segnalazioni di massa per far chiudere l’account di creator concorrenti in assenza di violazioni.',
      ],
    },
    {
      id: 'moderation-and-appeals',
      number: '10',
      title: 'Sistema di Moderazione, Revisione delle Segnalazioni e Ricorsi',
      subtitle: 'Applicazione trasparente supportata da sicurezza multilivello e revisione umana.',
      summary:
        'JivLaw adotta un’architettura di sicurezza a tre livelli che combina rilevamento automatico preventivo, moderatori umani per la valutazione del contesto e controlli di conformità.',
      details: [
        'I sistemi automatici individuano potenziali spam, phishing o contenuti a rischio per un controllo rapido, mentre le sanzioni permanenti sugli account richiedono sempre la verifica del regolamento e una revisione umana registrata nei log di controllo.',
        'Ogni segnalazione viene esaminata in modo obiettivo in base alle prove, al contesto educativo o giornalistico e allo storico dell’account.',
        'Diritto di Ricorso: se un tuo contenuto viene rimosso o il tuo account limitato per errore, puoi richiedere una revisione (ricorso) dal Centro Assistenza spiegando il contesto.',
      ],
      allowedExamples: [
        'Inviare un ricorso cortese spiegando che il video ha finalità educative sulla sicurezza o di informazione giornalistica.',
      ],
      prohibitedExamples: [
        'Creare ripetutamente nuovi account per aggirare una revisione o una sanzione in corso (elusione del blocco).',
      ],
    },
    {
      id: 'enforcement-sanctions',
      number: '11',
      title: 'Avvisi, Limitazioni delle Funzioni, Sospensioni e Rimozione Account',
      subtitle: 'Sanzioni eque, proporzionate, misurate e coerenti.',
      summary:
        'Ogni violazione viene gestita in modo equo e coerente in base alla gravità e allo storico delle infrazioni dell’account, passando dal richiamo educativo fino alla chiusura permanente.',
      details: [
        'Livello 1 — Avviso Ufficiale e Rimozione del Contenuto: applicato alla prima infrazione lieve; il contenuto viene nascosto o rimosso con una notifica esplicativa.',
        'Livello 2 — Limitazione Temporanea delle Funzioni: restrizione temporanea per caricamento video, dirette LIVE, commenti o chat (es. da 24 ore a 7 giorni).',
        'Livello 3 — Sospensione Temporanea dell’Account: l’account viene disattivato temporaneamente se le violazioni proseguono dopo gli avvisi.',
        'Livello 4 — Rimozione Permanente dell’Account: applicata immediatamente in caso di violazioni gravi (CSAE, minacce di violenza reale, frodi organizzate) o recidive gravi.',
      ],
      allowedExamples: [
        'Un utente che riceve un primo avviso adegua i contenuti futuri e continua a pubblicare regolarmente.',
      ],
      prohibitedExamples: [
        'Ignorare più avvisi ufficiali e ripetere il caricamento di spam, discorsi d’odio o truffe.',
      ],
    },
  ],
};
