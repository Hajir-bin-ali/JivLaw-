import type { CommunityGuidelinesTranslation } from '../types';

export const communityGuidelinesSv: CommunityGuidelinesTranslation = {
  heroBadge: 'Internationella Standarder för Gemenskapssäkerhet',
  heroOfficialUpdate: 'Officiell JivLaw-policy',
  heroTitle: 'JivLaws Riktlinjer för Gemenskapen',
  heroDescription:
    'Dessa riktlinjer säkerställer att JivLaw förblir en trygg, inkluderande och kreativ plats som respekterar lagen och varje användares rättigheter. Alla regler tillämpas rättvist, transparent och konsekvent för alla kreatörer och tittare.',
  menuDesc: 'Regler för innehållssäkerhet, rapportering, moderering och sanktioner',
  searchPlaceholder: 'Sök policyämnen (t.ex. upphovsrätt, LIVE, överklagan, spam)...',
  searchAria: 'Sök i riktlinjer för gemenskapen',
  clearSearchAria: 'Rensa sökning',
  quickNavHeading: 'Snabbnavigering ({count} kategorier)',
  emptySearchTitle: 'Inga matchande ämnen hittades',
  emptySearchHint:
    'Prova ett annat sökord såsom «våld», «upphovsrätt», «rapport» eller «sanktioner».',
  showAllCategoriesBtn: 'Visa alla kategorier',
  sectionPrefix: 'AVSNITT',
  allowedExamplesTitle: 'Tillåtna exempel',
  prohibitedExamplesTitle: 'Förbjudna överträdelser',
  footerCommitment:
    'Genom att använda JivLaws tjänster samtycker alla användare till att upprätthålla god gemenskapsetik, respektera andra kreatörer och följa gällande lagar.',
  backToTopBtn: 'Tillbaka till toppen',
  defaultBackLabel: 'Tillbaka',
  backToProfileBtn: 'Tillbaka till Profil',
  backToSettingsBtn: 'Tillbaka till Inställningar',
  sections: [
    {
      id: 'allowed-vs-prohibited',
      number: '01',
      title: 'Tillåtet och förbjudet innehåll',
      subtitle: 'Grundläggande standarder för kreativitet, allmän säkerhet och gemenskapens integritet.',
      summary:
        'JivLaw uppmuntrar autentiskt, informativt, underhållande och respektfullt skapande. Publicerat innehåll får aldrig äventyra andras fysiska säkerhet, psykiska välbefinnande eller rättsliga trygghet.',
      details: [
        'Utbildningsinnehåll, konst, musik, humor, matlagning, vardagsvloggar, sport och produktrecensioner är välkomna så länge de följer gällande lag.',
        'Innehåll som uppmuntrar självskada, livsfarlig medicinsk desinformation eller olagliga varor tas bort.',
      ],
      allowedExamples: [
        'Kreativa guider, digital kompetens, dansframträdanden eller bevakning av lokala evenemang.',
        'Underhållning och säkra utmaningar som inte orsakar personskada eller skadegörelse.',
      ],
      prohibitedExamples: [
        'Farliga utmaningar (stryplekar, vårdslös körning eller eld i riskfyllda miljöer).',
        'Falska medicinska kurer som avråder från akut vård eller spridning av falska katastroflarm.',
      ],
    },
    {
      id: 'harassment-violence',
      number: '02',
      title: 'Trakasserier, mobbning, hot och våld',
      subtitle: 'Skydd av mänsklig värdighet och personlig säkerhet.',
      summary:
        'JivLaw förbjuder strikt alla former av mobbning, riktade trakasserier, hotelser, spridning av privata uppgifter (doxxing), utpressning och förhärligande av våld eller självskada.',
      details: [
        'Attackera inte upprepade gånger enskilda personer eller andra kreatörer via videor, kränkande Duet/Stitch, kommentarer eller direktmeddelanden.',
        'Att dela känsliga personuppgifter utan samtycke (hemadress, personnummer/ID, bankuppgifter eller privat telefonnummer) är en allvarlig överträdelse.',
        'Innehåll som skildrar grovt våld, djurplågeri eller uppmaning till självmord är strikt förbjudet.',
      ],
      allowedExamples: [
        'Konstruktiv kritik av offentliga verk, politik eller samhällsfrågor utan personangrepp eller hot.',
        'Informationskampanjer om psykisk hälsa och stöd till personer som utsatts för mobbning.',
      ],
      prohibitedExamples: [
        'Att hota någons fysiska säkerhet i kommentarer eller hetsa följare att angripa ett konto.',
        'Att läcka en annan användares hemadress eller privata telefonnummer utan tillstånd (doxxing).',
      ],
    },
    {
      id: 'sexual-content',
      number: '03',
      title: 'Pornografi och förbjudet sexuellt innehåll',
      subtitle: 'Hålla JivLaw tryggt och lämpligt för en bred publik.',
      summary:
        'Explicit pornografi, sexuella handlingar, fetischinnehåll, prostitutionstjänster och icke-samtyckande intimt material (inklusive AI-/deepfake-manipulation) är strikt förbjudet på JivLaw.',
      details: [
        'Explicit nakenhet och skildringar av sexuella handlingar är förbjudna i videor, profilbilder, omslag och LIVE-sändningar.',
        'Förbudet omfattar även uppmaningar till eller länkar till betalda sexuella tjänster och explicit innehåll från tredje part.',
        'Spridning av intima bilder eller videor utan samtycke leder till omedelbar permanent borttagning av kontot.',
      ],
      allowedExamples: [
        'Vetenskapligt och icke-explicit utbildningsmaterial om reproduktiv hälsa.',
        'Dokumentation av klassisk konst, vattensport eller lämpligt mode i offentligt sammanhang.',
      ],
      prohibitedExamples: [
        'Videor eller bilder med explicit nakenhet, sexuella scener eller explicit erotiskt ljud/text.',
        'Marknadsföring av eskorttjänster för vuxna i profiltext, beskrivningar eller Inbox.',
      ],
    },
    {
      id: 'child-safety',
      number: '04',
      title: 'Barnskydd och användarsäkerhet',
      subtitle: 'Nolltoleranspolicy för att skydda minderåriga.',
      summary:
        'JivLaw tillämpar strikt nolltolerans mot varje form av exploatering av barn, material med sexuella övergrepp mot barn (CSAE/CSAM), gromning eller innehåll som utsätter minderåriga för fara.',
      details: [
        'Allt material som sexualiserar minderåriga — bilder, animationer, text eller länkar — tas omedelbart bort och anmäls till rättsvårdande myndigheter.',
        'Det är strikt förbjudet att kontakta minderåriga för att locka, tvinga, utpressa eller begära privat material.',
        'Barn och ungdomar får inte förekomma i innehåll med fysisk fara, olagliga substanser eller kommersiell exploatering.',
      ],
      allowedExamples: [
        'Familjevänligt innehåll, lärandeaktiviteter och trygga ungdomstalanger inom konst eller musik under föräldrars tillsyn.',
        'Utbildning i digital säkerhet för föräldrar och tonåringar.',
      ],
      prohibitedExamples: [
        'Allt material om barnexploatering, sexualiserade kommentarer mot minderåriga eller gromningsförsök i Inbox.',
        'Inspelning av minderåriga som utför riskfyllda stunts för visningar eller gåvor.',
      ],
    },
    {
      id: 'hate-speech',
      number: '05',
      title: 'Hets mot folkgrupp och diskriminering',
      subtitle: 'Respekt för mångfald avseende etnicitet, religion, ras, kön och bakgrund.',
      summary:
        'Vi tolererar inte hatpropaganda som kränker människovärdet, sprider skadliga stereotyper eller uppviglar till våld mot individer eller grupper baserat på skyddade egenskaper.',
      details: [
        'Skyddade egenskaper omfattar etnicitet, ras, religion, tro, nationalitet, kön, fysisk eller psykisk funktionsnedsättning, ålder och medicinskt tillstånd.',
        'Glåpord, avhumanisering, förnekande av humanitära illdåd samt symboler för hat- eller extremistgrupper är förbjudna.',
      ],
      allowedExamples: [
        'Balanserade historiska diskussioner, interkulturell dialog eller fredlig utbildning om mänskliga rättigheter.',
        'Konstverk eller journalistik som dokumenterar arbete mot diskriminering utan att sprida hat.',
      ],
      prohibitedExamples: [
        'Att benämna etniska eller religiösa grupper med nedsättande skällsord eller likställa dem med samhällshot.',
        'Att uppvigla till utestängning, fördrivning eller våld mot personer med funktionsnedsättning eller minoriteter.',
      ],
    },
    {
      id: 'fraud-spam-illegal',
      number: '06',
      title: 'Bedrägeri, spam och olaglig verksamhet',
      subtitle: 'Skydd mot ekonomisk brottslighet, nätfiske (phishing) och plattformsmanipulation.',
      summary:
        'JivLaw förbjuder ekonomiska bedrägerier, phishing-länkar, olagligt spelande, handel med förbjudna varor, automatiserat spam och konstgjord manipulering av engagemang.',
      details: [
        'Affärer på Jivlo Market, aktivitet i Coin-plånboken och gåvor till kreatörer måste ske ärligt genom de officiella funktionerna.',
        'Användning av botar, automatiserade skript eller flera konton för att manipulera visningar, gilla-markeringar, kommentarer eller följare är förbjudet.',
        'Marknadsföring av olagligt nätkasino, narkotika, olagliga vapen eller hackingtjänster är strikt förbjuden.',
      ],
      allowedExamples: [
        'Marknadsföring av småföretag, digitala alster eller lagliga tjänster på Jivlo Market med ärliga priser och beskrivningar.',
        'Rimlig delning av din egen officiella portfölj eller butik utan mass-spam.',
      ],
      prohibitedExamples: [
        'Att skicka falska länkar med påståendet «Gratis JivLaw-mynt» för att stjäla inloggningsuppgifter.',
        'Att marknadsföra olagliga spelsajter, falska investeringssystem eller spamma kommentarer.',
      ],
    },
    {
      id: 'copyright-impersonation',
      number: '07',
      title: 'Upphovsrättsintrång och identitetsintrång',
      subtitle: 'Respekt för kreatörers originalverk och kontons äkthet.',
      summary:
        'Respektera andra kreatörers immateriella rättigheter och utge dig aldrig för att vara en annan person, offentlig figur, varumärke eller officiell JivLaw-representant.',
      details: [
        'Ladda endast upp videor, ljud och bilder som du själv skapat eller har tillstånd att använda (inklusive JivLaws officiella ljudkatalog och Duet/Stitch).',
        'Konton får inte använda vilseledande namn, foton eller biografier som utger sig för att vara officiella profiler för andra parter eller JivLaw.',
        'Parodi- eller fankonton måste tydligt ange sin status i biografin.',
      ],
      allowedExamples: [
        'Användning av Duet, Stitch eller officiellt JivLaw-ljud med angivande av originalkreatören.',
        'Fankonton tydligt märkta som «Fankonto» i profilens biografi.',
      ],
      prohibitedExamples: [
        'Att ladda ner en annan kreatörs video och ladda upp den som ditt eget verk utan hänvisning.',
        'Att använda namn som «Officiell JivLaw-admin» för att begära WhatsApp-OTP-koder eller lösenord.',
      ],
    },
    {
      id: 'live-and-interaction',
      number: '08',
      title: 'Regler för LIVE-sändningar och användarinteraktion',
      subtitle: 'Säkerhetsstandarder för realtidsinteraktion i LIVE, kommentarer och Inbox.',
      summary:
        'LIVE-sändningar, kommentarsfält och Inbox-meddelanden ska förbli välkomnande och trygga platser utan utnyttjande eller trakasserier.',
      details: [
        'LIVE-värdar ansvarar för att moderera sina sändningar, inklusive att tysta eller ta bort tittare som trakasserar eller spammar.',
        'Det är förbjudet att sända LIVE under bilkörning eller vid aktiviteter som utsätter dig eller andra för fara.',
        'Det är förbjudet att utlova falska vinster eller pressa tittare emotionellt att skicka Mynt/Gåvor.',
      ],
      allowedExamples: [
        'Frågestunder med kreatörer, akustisk musik, samtal i gemenskapen eller matlagning LIVE.',
        'Värdar som använder modereringsverktyg för att hålla LIVE-chatten trivsam.',
      ],
      prohibitedExamples: [
        'Att hålla vilseledande LIVE-sändningar som «Skicka gåvor för att delta i en falsk storvinstdragning».',
        'Att skicka upprepat spam eller trakasserier till Inbox hos användare som inte vill ha kontakt.',
      ],
    },
    {
      id: 'how-to-report',
      number: '09',
      title: 'Så rapporterar du videor, kommentarer och konton',
      subtitle: 'Snabba steg för att hålla JivLaw-gemenskapen trygg och pålitlig.',
      summary:
        'Varje användare kan konfidentiellt rapportera regelvidrigt innehåll eller beteende direkt i appen. Anmälarens identitet lämnas aldrig ut till den rapporterade parten.',
      details: [
        'Rapportera en video: Tryck på Dela / Fler alternativ i flödet eller spelaren, välj ikonen Rapportera (Flagga), välj överträdelseskategori och skicka.',
        'Rapportera en kommentar: Öppna kommentarsfältet på videon och välj Rapportera på kommentaren för granskning av moderering.',
        'Rapportera eller blockera ett konto: Öppna användarens profil och tryck på Rapportera eller Blockera för att omedelbart stoppa all interaktion.',
      ],
      allowedExamples: [
        'Att rapportera phishing-videor eller hatfulla kommentarer genom att välja rätt kategori.',
        'Att använda Blockera i Profil eller Inställningar för att genast stoppa meddelanden från störande konton.',
      ],
      prohibitedExamples: [
        'Att samordna falska massrapporteringar för att fälla konkurrerande kreatörers konton utan överträdelse.',
      ],
    },
    {
      id: 'moderation-and-appeals',
      number: '10',
      title: 'Modereringssystem, granskning och överklagande',
      subtitle: 'Transparent regeltillämpning med säkerhet i flera lager och mänsklig granskning.',
      summary:
        'JivLaw använder en säkerhetsarkitektur i tre lager som kombinerar automatiserad upptäckt för tidigt skydd, mänskliga moderatorer för kontextbedömning och policygranskning.',
      details: [
        'Automatiserade system flaggar misstänkt spam, phishing eller riskabelt innehåll för snabb kontroll, medan permanenta kontosanktioner alltid kräver policyverifiering och mänsklig granskning loggad i revisionsloggen.',
        'Varje rapport granskas objektivt utifrån bevis, utbildnings-/journalistisk kontext och kontohistorik.',
        'Rätt att överklaga: Om ditt innehåll tagits bort eller kontot begränsats och du anser att ett misstag skett kan du begära omprövning via Hjälpcentret.',
      ],
      allowedExamples: [
        'Att skicka in ett artigt överklagande som förklarar att videon innehåller säkerhetsutbildning eller saklig nyhetsrapportering.',
      ],
      prohibitedExamples: [
        'Att upprepade gånger skapa nya konton för att kringgå en pågående granskning eller sanktion.',
      ],
    },
    {
      id: 'enforcement-sanctions',
      number: '11',
      title: 'Varningar, funktionsbegränsningar, avstängning och kontoborttagning',
      subtitle: 'Rättvis, avvägd, proportionerlig och konsekvent regelefterlevnad.',
      summary:
        'Varje överträdelse hanteras rättvist och konsekvent utifrån allvarlighetsgrad och kontohistorik, från vägledning till permanent borttagning.',
      details: [
        'Nivå 1 — Officiell varning & borttagning av innehåll: Utfärdas vid en första lindrig överträdelse med meddelande om orsak.',
        'Nivå 2 — Tillfällig funktionsbegränsning: Tillfälliga gränser för videouppladdning, LIVE, kommentarer eller chatt (t.ex. 24 timmar till 7 dagar).',
        'Nivå 3 — Tillfällig kontoavstängning: Kontot inaktiveras tillfälligt om överträdelser fortsätter efter varningar.',
        'Nivå 4 — Permanent kontoborttagning: Tillämpas omedelbart vid grova överträdelser (CSAE, verkliga våldshot, organiserat bedrägeri) eller upprepade allvarliga brott.',
      ],
      allowedExamples: [
        'En användare som får en första varning anpassar sina kommande uppladdningar och fortsätter skapa normalt.',
      ],
      prohibitedExamples: [
        'Att ignorera flera officiella varningar och fortsätta med liknande spam, hatpropaganda eller bedrägerier.',
      ],
    },
  ],
};
