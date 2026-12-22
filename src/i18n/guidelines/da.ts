import type { CommunityGuidelinesTranslation } from '../types';

export const communityGuidelinesDa: CommunityGuidelinesTranslation = {
  heroBadge: 'Internationale Standarder for Fællesskabssikkerhed',
  heroOfficialUpdate: 'Officiel JivLaw-politik',
  heroTitle: 'Retningslinjer for JivLaw-fællesskabet',
  heroDescription:
    'Disse retningslinjer sikrer, at JivLaw forbliver et trygt, inkluderende og kreativt sted, der respekterer loven og alle brugeres rettigheder. Alle regler håndhæves retfærdigt, gennemsigtigt og konsekvent for alle skabere og seere.',
  menuDesc: 'Regler for indholdssikkerhed, rapportering, moderation og sanktioner',
  searchPlaceholder: 'Søg i politikemner (f.eks. ophavsret, LIVE, appel, spam)...',
  searchAria: 'Søg i retningslinjer for fællesskabet',
  clearSearchAria: 'Ryd søgning',
  quickNavHeading: 'Hurtig navigation ({count} kategorier)',
  emptySearchTitle: 'Ingen matchende emner fundet',
  emptySearchHint:
    'Prøv et andet søgeord som «vold», «ophavsret», «rapport» eller «sanktioner».',
  showAllCategoriesBtn: 'Vis alle kategorier',
  sectionPrefix: 'AFSNIT',
  allowedExamplesTitle: 'Tilladte eksempler',
  prohibitedExamplesTitle: 'Forbudte overtrædelser',
  footerCommitment:
    'Ved at bruge JivLaws tjenester accepterer alle brugere at overholde fællesskabets etik, respektere andre skabere og følge gældende lovgivning.',
  backToTopBtn: 'Tilbage til toppen',
  defaultBackLabel: 'Tilbage',
  backToProfileBtn: 'Tilbage til Profil',
  backToSettingsBtn: 'Tilbage til Indstillinger',
  sections: [
    {
      id: 'allowed-vs-prohibited',
      number: '01',
      title: 'Tilladt og forbudt indhold',
      subtitle: 'Grundlæggende standarder for kreativitet, offentlig sikkerhed og fællesskabets integritet.',
      summary:
        'JivLaw opmuntrer til autentisk, informativ, underholdende og respektfuld kreativitet. Offentliggjort indhold må aldrig bringe andres fysiske sikkerhed, psykiske trivsel eller juridiske sikkerhed i fare.',
      details: [
        'Undervisningsindhold, kunst, musik, komedie, madvideoer, daglige vlogs, sport og produktanmeldelser er velkomne, så længe de overholder loven.',
        'Indhold, der fremmer selvskade, livsfarlig medicinsk misinformation eller ulovlige varer, vil blive fjernet.',
      ],
      allowedExamples: [
        'Kreative vejledninger, digital dannelse, danseoptrædener eller dækning af lokale begivenheder.',
        'Underholdning og sikre udfordringer, der ikke medfører skade på personer eller offentlig ejendom.',
      ],
      prohibitedExamples: [
        'Farlige udfordringer (kvælningslege, hensynsløs kørsel eller leg med ild i risikoområder).',
        'Falske medicinske kure, der fraråder akut behandling, eller falske katastrofevarsler.',
      ],
    },
    {
      id: 'harassment-violence',
      number: '02',
      title: 'Chikane, mobning, trusler og vold',
      subtitle: 'Beskyttelse af menneskelig værdighed og personlig sikkerhed.',
      summary:
        'JivLaw forbyder strengt enhver form for mobning, målrettet chikane, trusler, deling af private oplysninger (doxxing), afpresning og forherligelse af vold eller selvskade.',
      details: [
        'Angrib ikke gentagne gange enkeltpersoner eller andre skabere via videoer, krænkende Duet/Stitch, kommentarer eller direkte beskeder.',
        'Deling af følsomme personoplysninger uden samtykke (hjemadresse, CPR/ID-nummer, bankoplysninger eller privat telefonnummer) er en alvorlig overtrædelse.',
        'Indhold med ekstrem vold, dyremishandling eller opfordring til selvmord er strengt forbudt.',
      ],
      allowedExamples: [
        'Konstruktiv kritik af offentlige værker, politikker eller samfundsspørgsmål uden personlige angreb eller trusler.',
        'Oplysningskampagner om mental sundhed og støtte til ofre for mobning.',
      ],
      prohibitedExamples: [
        'At true nogens fysiske sikkerhed i kommentarer eller opfordre følgere til koordineret chikane mod en konto.',
        'At lække en anden brugers hjemadresse eller private telefonnummer uden tilladelse (doxxing).',
      ],
    },
    {
      id: 'sexual-content',
      number: '03',
      title: 'Pornografi og forbudt seksuelt indhold',
      subtitle: 'At holde JivLaw trygt og passende for et bredt publikum.',
      summary:
        'Eksplicit pornografi, seksuelle handlinger, fetichindhold, prostitutionstjenester og ikke-samtykkende intimt materiale (herunder AI/deepfake-manipulation) er strengt forbudt på JivLaw.',
      details: [
        'Eksplicit nøgenhed og fremstilling af seksuelle handlinger er forbudt i videoer, profilbilleder, omslag og LIVE-udsendelser.',
        'Forbuddet omfatter også opfordringer til eller links til betalte seksuelle tjenester og eksplicit tredjepartsindhold.',
        'Spredning af intime billeder eller videoer uden samtykke medfører øjeblikkelig permanent sletning af kontoen.',
      ],
      allowedExamples: [
        'Videnskabeligt og ikke-eksplicit undervisningsmateriale om reproduktiv sundhed.',
        'Dokumentation af klassisk kunst, vandsport eller passende modeindhold i offentlig sammenhæng.',
      ],
      prohibitedExamples: [
        'Videoer eller billeder med eksplicit nøgenhed, seksuelle scener eller eksplicit erotisk lyd/tekst.',
        'Markedsføring af eskorttjenester for voksne i profiltekster, beskrivelser eller Inbox.',
      ],
    },
    {
      id: 'child-safety',
      number: '04',
      title: 'Beskyttelse af børn og brugersikkerhed',
      subtitle: 'Nultolerancepolitik for at beskytte mindreårige.',
      summary:
        'JivLaw håndhæver en streng nultolerancepolitik mod enhver form for udnyttelse af børn, materiale om seksuelt misbrug af børn (CSAE/CSAM), grooming eller indhold, der bringer mindreårige i fare.',
      details: [
        'Ethvert materiale, der seksualiserer mindreårige — billeder, animationer, tekst eller links — fjernes straks og anmeldes til de retshåndhævende myndigheder.',
        'Det er strengt forbudt at kontakte mindreårige for at lokke, tvinge, afpresse eller bede om privat materiale.',
        'Børn og unge må ikke medvirke i indhold med fysisk fare, ulovlige stoffer eller kommerciel udnyttelse.',
      ],
      allowedExamples: [
        'Familievenligt indhold, læringsaktiviteter og trygge ungdomstalenter inden for kunst eller musik under forældreopsyn.',
        'Undervisning i digital sikkerhed for forældre og unge.',
      ],
      prohibitedExamples: [
        'Ethvert materiale om udnyttelse af børn, seksualiserede bemærkninger mod mindreårige eller grooming-forsøg i Inbox.',
        'Optagelse af mindreårige, der udfører risikable stunts for visninger eller gaver.',
      ],
    },
    {
      id: 'hate-speech',
      number: '05',
      title: 'Hadefuld tale og diskrimination',
      subtitle: 'Respekt for mangfoldighed i etnicitet, religion, race, køn og baggrund.',
      summary:
        'Vi tolererer ikke hadefuld tale, der nedgør menneskelig værdighed, fremmer skadelige stereotyper eller opildner til vold mod personer eller grupper på grund af beskyttede kendetegn.',
      details: [
        'Beskyttede kendetegn omfatter etnicitet, race, religion, overbevisning, nationalitet, køn, fysisk eller psykisk handicap, alder og helbredstilstand.',
        'Skældsord, dehumanisering, benægtelse af humanitære grusomheder samt symboler på had- eller ekstremistgrupper er forbudt.',
      ],
      allowedExamples: [
        'Afbalancerede historiske drøftelser, tværkulturel dialog eller fredelig menneskerettighedsundervisning.',
        'Kunstværker eller journalistik, der dokumenterer indsatsen mod diskrimination uden at fremme had.',
      ],
      prohibitedExamples: [
        'At omtale etniske eller religiøse grupper med nedsættende skældsord eller sidestille dem med samfundstrusler.',
        'At opildne til udelukkelse, fordrivelse eller vold mod personer med handicap eller minoritetsgrupper.',
      ],
    },
    {
      id: 'fraud-spam-illegal',
      number: '06',
      title: 'Svindel, spam og ulovlige aktiviteter',
      subtitle: 'Beskyttelse af brugere mod økonomisk kriminalitet, phishing og platformsmanipulation.',
      summary:
        'JivLaw forbyder økonomisk svindel, phishing-links, ulovligt hasardspil, handel med forbudte varer, automatiseret spam og kunstig manipulation af engagement.',
      details: [
        'Handel i Jivlo Market, aktivitet i Coin-tegnebogen og gaver til skabere skal foregå ærligt via de officielle funktioner.',
        'Brug af bots, automatiserede scripts eller flere konti til at manipulere visninger, likes, kommentarer eller følgere er forbudt.',
        'Reklame for ulovligt onlinekasino, narkotika, ulovlige våben eller hacking-tjenester er strengt forbudt.',
      ],
      allowedExamples: [
        'Markedsføring af små virksomheder, digitale værker eller lovlige tjenester på Jivlo Market med ærlige priser og beskrivelser.',
        'Rimelig deling af din officielle portefølje eller butik uden masse-spam.',
      ],
      prohibitedExamples: [
        'Afsendelse af falske links med påstanden «Gratis JivLaw-mønter» for at stjæle loginoplysninger.',
        'Reklame for ulovlige spillesider, hurtige investeringssvindelnumre eller gentagen kommentar-spam.',
      ],
    },
    {
      id: 'copyright-impersonation',
      number: '07',
      title: 'Ophavsretskrænkelse og identitetsmisbrug',
      subtitle: 'Respekt for skaberes originale værker og kontosikkerhed.',
      summary:
        'Respekter andre skaberes intellektuelle ejendomsret, og udgiv dig aldrig for at være en anden person, offentlig figur, et brand eller en officiel JivLaw-medarbejder.',
      details: [
        'Upload kun videoer, lyd og billeder, som du selv har skabt, eller som du har tilladelse til at bruge (herunder JivLaws officielle lydkatalog samt Duet/Stitch).',
        'Konti må ikke bruge vildledende navne, billeder eller biografier, der udgiver sig for at være officielle profiler for andre parter eller JivLaw.',
        'Parodi- eller fankonti skal tydeligt angive deres status i biografien.',
      ],
      allowedExamples: [
        'Brug af Duet, Stitch eller officiel JivLaw-lyd med kreditering af den oprindelige skaber.',
        'Fankonti, der tydeligt er mærket som «Fankonto» i profilens biografi.',
      ],
      prohibitedExamples: [
        'At downloade en anden skabers video og gen-uploade den som dit eget værk uden kildeangivelse.',
        'At bruge navne som «Officiel JivLaw-admin» til at bede brugere om WhatsApp-OTP-koder eller adgangskoder.',
      ],
    },
    {
      id: 'live-and-interaction',
      number: '08',
      title: 'Regler for LIVE-streaming og brugerinteraktion',
      subtitle: 'Sikkerhedsstandarder for interaktion i realtid via LIVE, kommentarer og Inbox.',
      summary:
        'LIVE-udsendelser, kommentarfelter og Inbox-beskeder skal forblive indbydende og trygge rum uden udnyttelse eller chikane.',
      details: [
        'LIVE-værter er ansvarlige for at moderere deres udsendelse, herunder at slå lyden fra for eller fjerne seere, der chikanerer eller spammer.',
        'Det er forbudt at sende LIVE under bilkørsel eller under aktiviteter, der bringer dig eller andre i fare.',
        'Det er forbudt at love falske præmier eller lægge følelsesmæssigt pres på seere for at få mønter eller gaver.',
      ],
      allowedExamples: [
        'Spørgsmål og svar med skabere, akustisk musik, fællesskabssamtaler eller madlavning LIVE.',
        'Værter, der bruger moderationsværktøjer til at holde chatten behagelig.',
      ],
      prohibitedExamples: [
        'At afholde en vildledende LIVE-udsendelse som «Send gaver for at deltage i en falsk præmielodtrækning».',
        'At sende gentagen spam eller chikane til Inbox hos brugere, der ikke ønsker kontakt.',
      ],
    },
    {
      id: 'how-to-report',
      number: '09',
      title: 'Sådan rapporterer du videoer, kommentarer og konti',
      subtitle: 'Hurtige trin til at holde JivLaw-fællesskabet trygt og troværdigt.',
      summary:
        'Enhver bruger kan fortroligt rapportere regelstridigt indhold eller adfærd direkte i appen. Anmelderens identitet videregives aldrig til den rapporterede part.',
      details: [
        'Rapportér en video: Tryk på Del / Flere indstillinger i feedet eller afspilleren, vælg ikonet Rapportér (Flag), vælg overtrædelsestype og send.',
        'Rapportér en kommentar: Åbn kommentarsporet på videoen, og vælg Rapportér på den krænkende kommentar for gennemgang af moderation.',
        'Rapportér eller bloker en konto: Åbn brugerens profil, og tryk på Rapportér eller Bloker for straks at standse al interaktion.',
      ],
      allowedExamples: [
        'At rapportere phishing-videoer eller hadefulde kommentarer med den passende kategori.',
        'At bruge Bloker i Profil eller Indstillinger for øjeblikkeligt at stoppe beskeder fra forstyrrende konti.',
      ],
      prohibitedExamples: [
        'At koordinere falske masserapporteringer for at fjerne konkurrerende skaberes konti uden reel overtrædelse.',
      ],
    },
    {
      id: 'moderation-and-appeals',
      number: '10',
      title: 'Moderationssystem, gennemgang og appel',
      subtitle: 'Gennemsigtig håndhævelse bakket op af flerlags-sikkerhed og menneskelig vurdering.',
      summary:
        'JivLaw anvender en sikkerhedsarkitektur i tre lag, der kombinerer automatisk forebyggende registrering, menneskelige moderatorer til vurdering af kontekst og politiktilsyn.',
      details: [
        'Automatiserede systemer markerer muligt spam, phishing eller risikabelt indhold til hurtig inspektion, mens permanente kontosanktioner altid kræver politikverifikation og menneskelig gennemgang logført i revisionssporet.',
        'Hver rapport vurderes objektivt ud fra dokumentation, undervisningsmæssig/journalistisk kontekst og kontohistorik.',
        'Ret til appel: Hvis dit indhold fjernes eller din konto begrænses ved en fejl, kan du anmode om fornyet vurdering via Hjælpecenteret.',
      ],
      allowedExamples: [
        'At indsende en høflig appel, der forklarer, at videoen handler om sikkerhedsundervisning eller faktuel nyhedsdækning.',
      ],
      prohibitedExamples: [
        'Gentagne gange at oprette nye konti for at omgå en igangværende gennemgang eller sanktion.',
      ],
    },
    {
      id: 'enforcement-sanctions',
      number: '11',
      title: 'Advarsler, funktionsbegrænsninger, suspendering og sletning af konto',
      subtitle: 'Retfærdig, afmålt, proportional og konsekvent håndhævelse.',
      summary:
        'Enhver overtrædelse håndteres retfærdigt og konsekvent efter alvorlighed og tidligere historik — fra vejledning til permanent fjernelse.',
      details: [
        'Niveau 1 — Officiel advarsel & fjernelse af indhold: Udstedes ved første mindre overtrædelse med en besked om årsagen.',
        'Niveau 2 — Midlertidig funktionsbegrænsning: Midlertidig begrænsning af videoupload, LIVE, kommentarer eller chat (f.eks. 24 timer til 7 dage).',
        'Niveau 3 — Midlertidig kontosuspendering: Kontoen deaktiveres midlertidigt, hvis overtrædelser fortsætter efter advarsler.',
        'Niveau 4 — Permanent sletning af konto: Anvendes øjeblikkeligt ved alvorlige overtrædelser (CSAE, reelle voldstrusler, organiseret svindel) eller gentagne grove overtrædelser.',
      ],
      allowedExamples: [
        'En bruger, der modtager en første advarsel, tilpasser fremtidige uploads og fortsætter normalt.',
      ],
      prohibitedExamples: [
        'At ignorere gentagne officielle advarsler og fortsætte med lignende spam, hadtale eller svindel.',
      ],
    },
  ],
};
