import type { CommunityGuidelinesTranslation } from '../types';

export const communityGuidelinesNb: CommunityGuidelinesTranslation = {
  heroBadge: 'Internasjonale Standarder for Fellesskapssikkerhet',
  heroOfficialUpdate: 'Offisiell JivLaw-retningslinje',
  heroTitle: 'Retningslinjer for JivLaw-fellesskapet',
  heroDescription:
    'Disse retningslinjene sikrer at JivLaw forblir et trygt, inkluderende og kreativt sted som respekterer loven og rettighetene til enhver bruker. Alle regler håndheves rettferdig, åpent og konsekvent for alle skapere og seere.',
  menuDesc: 'Regler for innholdssikkerhet, rapportering, moderering og sanksjoner',
  searchPlaceholder: 'Søk i retningslinjer (f.eks. opphavsrett, LIVE, klage, spam)...',
  searchAria: 'Søk i retningslinjer for fellesskapet',
  clearSearchAria: 'Tøm søk',
  quickNavHeading: 'Hurtignavigasjon ({count} kategorier)',
  emptySearchTitle: 'Ingen treff på søket',
  emptySearchHint:
    'Prøv et annet søkeord som «vold», «opphavsrett», «rapport» eller «sanksjoner».',
  showAllCategoriesBtn: 'Vis alle kategorier',
  sectionPrefix: 'SEKSJON',
  allowedExamplesTitle: 'Tillatte eksempler',
  prohibitedExamplesTitle: 'Forbudte brudd',
  footerCommitment:
    'Ved å bruke JivLaws tjenester godtar alle brukere å følge fellesskapets etikk, respektere andre skapere og overholde gjeldende lover.',
  backToTopBtn: 'Tilbake til toppen',
  defaultBackLabel: 'Tilbake',
  backToProfileBtn: 'Tilbake til Profil',
  backToSettingsBtn: 'Tilbake til Innstillinger',
  sections: [
    {
      id: 'allowed-vs-prohibited',
      number: '01',
      title: 'Tillatt og forbudt innhold',
      subtitle: 'Grunnleggende standarder for kreativitet, offentlig sikkerhet og fellesskapets integritet.',
      summary:
        'JivLaw oppfordrer til ekte, informativ, underholdende og respektfull kreativ utfoldelse. Publisert innhold må aldri sette andres fysiske sikkerhet, psykiske helse eller rettssikkerhet i fare.',
      details: [
        'Undervisningsinnhold, kunst, musikk, humor, matvideoer, hverdagslogger, sport og produktomtaler er velkomne så lenge de følger gjeldende lovverk.',
        'Innhold som fremmer selvskading, livsfarlig medisinsk feilinformasjon eller ulovlige varer vil bli fjernet.',
      ],
      allowedExamples: [
        'Kreative veiledninger, digital opplæring, danseopptredener eller dekning av lokale arrangementer.',
        'Underholdning og trygge utfordringer som ikke medfører personskade eller skade på offentlig eiendom.',
      ],
      prohibitedExamples: [
        'Farlige utfordringer (kvelningsleker, hensynsløs kjøring eller lek med ild i utsatte områder).',
        'Falske medisinske kurer som fraråder akutt hjelp, eller spredning av falske katastrofemeldinger.',
      ],
    },
    {
      id: 'harassment-violence',
      number: '02',
      title: 'Trakassering, mobbing, trusler og vold',
      subtitle: 'Vern av menneskelig verdighet og personlig sikkerhet.',
      summary:
        'JivLaw forbyr strengt alle former for mobbing, målrettet trakassering, trusler, deling av private opplysninger (doxxing), utpressing og forherligelse av vold eller selvskading.',
      details: [
        'Ikke angrip enkeltpersoner eller andre skapere gjentatte ganger via videoer, krenkende Duet/Stitch, kommentarer eller direktemeldinger.',
        'Deling av sensitive personopplysninger uten samtykke (hjemmeadresse, fødselsnummer/ID, bankdetaljer eller privat telefonnummer) er et alvorlig brudd.',
        'Innhold som viser ekstrem vold, dyremishandling eller oppfordring til selvmord er strengt forbudt.',
      ],
      allowedExamples: [
        'Konstruktiv kritikk av offentlige verk, politikk eller samfunnsspørsmål uten personangrep eller trusler.',
        'Holdningskampanjer for psykisk helse og støtte til personer som har opplevd mobbing.',
      ],
      prohibitedExamples: [
        'Å true noens fysiske sikkerhet i kommentarer eller oppfordre følgere til koordinert trakassering av en konto.',
        'Å lekke en annen brukers hjemmeadresse eller private telefonnummer uten samtykke (doxxing).',
      ],
    },
    {
      id: 'sexual-content',
      number: '03',
      title: 'Pornografi og forbudt seksuelt innhold',
      subtitle: 'Holde JivLaw trygt og egnet for et allment publikum.',
      summary:
        'Eksplisitt pornografi, seksuelle handlinger, fetisjinnhold, prostitusjonstjenester og ikke-samtykkende intimt materiale (inkludert AI/deepfake-manipulasjon) er strengt forbudt på JivLaw.',
      details: [
        'Eksplisitt nakenhet og fremstilling av seksuelle handlinger er forbudt i videoer, profilbilder, forsidebilder og LIVE-sendinger.',
        'Forbudet omfatter også oppfordringer til eller lenker til betalte seksuelle tjenester og eksplisitt innhold fra tredjeparter.',
        'Spredning av intime bilder eller videoer uten samtykke fører til umiddelbar permanent sletting av kontoen.',
      ],
      allowedExamples: [
        'Vitenskapelig og ikke-eksplisitt undervisningsmateriell om reproduktiv helse.',
        'Dokumentasjon av klassisk kunst, vannsport eller passende moteinnhold i offentlig sammenheng.',
      ],
      prohibitedExamples: [
        'Videoer eller bilder med eksplisitt nakenhet, seksuelle scener eller eksplisitt erotisk lyd/tekst.',
        'Markedsføring av eskortetjenester for voksne i profiltekst, beskrivelser eller Inbox.',
      ],
    },
    {
      id: 'child-safety',
      number: '04',
      title: 'Barnevern og brukersikkerhet',
      subtitle: 'Nulltoleranse for å beskytte mindreårige.',
      summary:
        'JivLaw håndhever streng nulltoleranse mot enhver form for utnyttelse av barn, materiale med seksuelle overgrep mot barn (CSAE/CSAM), lokking (grooming) eller innhold som setter mindreårige i fare.',
      details: [
        'Alt materiale som seksualiserer mindreårige — bilder, animasjoner, tekst eller lenker — fjernes umiddelbart og rapporteres til politi og rettsmyndigheter.',
        'Det er strengt forbudt å kontakte mindreårige for å lokke, tvinge, presse eller be om privat materiale.',
        'Barn og ungdom må ikke delta i innhold med fysisk fare, ulovlige rusmidler eller kommersiell utnyttelse.',
      ],
      allowedExamples: [
        'Familievennlig innhold, læringsaktiviteter og trygge ungdomstalenter innen kunst eller musikk under tilsyn av foresatte.',
        'Opplæring i digital sikkerhet for foreldre og ungdom.',
      ],
      prohibitedExamples: [
        'Alt materiale med utnyttelse av barn, seksualiserte kommentarer mot mindreårige eller forsøk på grooming i Inbox.',
        'Opptak av mindreårige som utfører risikofylte stunts for visninger eller gaver.',
      ],
    },
    {
      id: 'hate-speech',
      number: '05',
      title: 'Hatefull ytring og diskriminering',
      subtitle: 'Respekt for mangfold innen etnisitet, religion, rase, kjønn og bakgrunn.',
      summary:
        'Vi tolererer ikke hatefulle ytringer som krenker menneskeverdet, fremmer skadelige stereotyper eller oppfordrer til vold mot enkeltpersoner eller grupper basert på vernede kjennetegn.',
      details: [
        'Vernede kjennetegn inkluderer etnisitet, rase, religion, livssyn, nasjonalitet, kjønn, fysisk eller psykisk funksjonsnedsettelse, alder og helsetilstand.',
        'Skjellsord, dehumanisering, fornektelse av humanitære overgrep samt symboler for hat- eller ekstremistgrupper er forbudt.',
      ],
      allowedExamples: [
        'Balanserte historiske drøftinger, tverrkulturell dialog eller fredelig menneskerettighetsopplæring.',
        'Kunstverk eller journalistikk som dokumenterer arbeid mot diskriminering uten å fremme hat.',
      ],
      prohibitedExamples: [
        'Å omtale etniske eller religiøse grupper med nedsettende skjellsord eller sidestille dem med samfunnstrusler.',
        'Å oppfordre til utestengelse, fordrivelse eller vold mot personer med nedsatt funksjonsevne eller minoritetsgrupper.',
      ],
    },
    {
      id: 'fraud-spam-illegal',
      number: '06',
      title: 'Svindel, spam og ulovlig virksomhet',
      subtitle: 'Beskyttelse mot økonomisk kriminalitet, phishing og manipulering av plattformen.',
      summary:
        'JivLaw forbyr økonomisk svindel, phishing-lenker, ulovlig pengespill, handel med forbudte varer, automatisert spam og kunstig manipulering av engasjement.',
      details: [
        'Handel på Jivlo Market, aktivitet i Coin-lommeboken og gaver til skapere må gjennomføres redelig via de offisielle funksjonene.',
        'Bruk av roboter, automatiserte skript eller flere kontoer for å manipulere visninger, likerklikk, kommentarer eller følgere er forbudt.',
        'Markedsføring av ulovlig nettcasino, narkotika, ulovlige våpen eller hacking-tjenester er strengt forbudt.',
      ],
      allowedExamples: [
        'Markedsføring av småbedrifter, digitale verk eller lovlige tjenester på Jivlo Market med ærlige priser og beskrivelser.',
        'Moderat deling av din egen offisielle portefølje eller butikklenke uten masse-spam.',
      ],
      prohibitedExamples: [
        'Utsendelse av falske lenker som lover «Gratis JivLaw-mynter» for å stjele innloggingsdetaljer.',
        'Reklame for ulovlige spillesider, svindelinvesteringer eller gjentatt kommentar-spam.',
      ],
    },
    {
      id: 'copyright-impersonation',
      number: '07',
      title: 'Brudd på opphavsrett og identitetstyveri',
      subtitle: 'Respekt for skaperes originalverk og ekte kontoer.',
      summary:
        'Respekter andre skaperes opphavsrett og åndsverk, og utgi deg aldri for å være en annen person, offentlig figur, merkevare eller offisiell representant for JivLaw.',
      details: [
        'Last kun opp videoer, lyd og bilder du har laget selv eller har tillatelse til å bruke (inkludert JivLaws offisielle lydkatalog og Duet/Stitch).',
        'Kontoer kan ikke bruke villedende navn, bilder eller biografier som gir seg ut for å være offisielle profiler for andre parter eller JivLaw.',
        'Parodi- eller fankontoer må tydelig opplyse om sin status i biografien.',
      ],
      allowedExamples: [
        'Bruk av Duet, Stitch eller offisiell JivLaw-lyd med kreditering til opprinnelig skaper.',
        'Fankontoer tydelig merket som «Fankonto» i profilens biografi.',
      ],
      prohibitedExamples: [
        'Å laste ned en annen skapers video og laste den opp som ditt eget verk uten kreditering.',
        'Å bruke navn som «Offisiell JivLaw-admin» for å be brukere om WhatsApp-OTP-koder eller passord.',
      ],
    },
    {
      id: 'live-and-interaction',
      number: '08',
      title: 'Regler for LIVE-strømming og brukerinteraksjon',
      subtitle: 'Sikkerhetsstandarder for sanntidsinteraksjon via LIVE, kommentarer og Inbox.',
      summary:
        'LIVE-sendinger, kommentarfelt og Inbox-meldinger skal forbli imøtekommende og trygge rom uten utnyttelse eller trakassering.',
      details: [
        'LIVE-verter er ansvarlige for å moderere sine sendinger, inkludert å dempe eller fjerne seere som trakasserer eller spammer.',
        'Det er forbudt å sende LIVE mens man kjører bil eller utfører aktiviteter som setter deg selv eller andre i fare.',
        'Det er forbudt å love falske premier eller legge følelsesmessig press på seere for å få mynter eller gaver.',
      ],
      allowedExamples: [
        'Spørsmål og svar med skapere, akustisk musikk, samtaler i fellesskapet eller matlaging direkte.',
        'Verter som bruker modereringsverktøy for å holde LIVE-chatten hyggelig.',
      ],
      prohibitedExamples: [
        'Å holde villedende LIVE-sendinger som «Send gaver for å bli med i en falsk hovedpremietrekning».',
        'Å sende gjentatt spam eller trakassering til Inbox-en til brukere som ikke ønsker kontakt.',
      ],
    },
    {
      id: 'how-to-report',
      number: '09',
      title: 'Slik rapporterer du videoer, kommentarer og kontoer',
      subtitle: 'Raske steg for å holde JivLaw-fellesskapet trygt og pålitelig.',
      summary:
        'Enhver bruker kan konfidensielt rapportere regelstridig innhold eller atferd direkte i appen. Identiteten til den som rapporterer blir aldri avslørt til den rapporterte parten.',
      details: [
        'Rapportere en video: Trykk på Del / Flere valg i feeden eller avspilleren, velg ikonet Rapporter (Flagg), velg bruddkategori og send inn.',
        'Rapportere en kommentar: Åpne kommentarfeltet på videoen og velg Rapporter på den krenkende kommentaren for gjennomgang av moderering.',
        'Rapportere eller blokkere en konto: Åpne brukerens profil og trykk på Rapporter eller Blokker for å stanse all kontakt umiddelbart.',
      ],
      allowedExamples: [
        'Å rapportere phishing-videoer eller hatefulle kommentarer ved å velge riktig kategori.',
        'Å bruke Blokker i Profil eller Innstillinger for straks å stoppe meldinger fra forstyrrende kontoer.',
      ],
      prohibitedExamples: [
        'Å koordinere falske masserapporteringer for å få fjernet konkurrerende skaperkontoer uten regelbrudd.',
      ],
    },
    {
      id: 'moderation-and-appeals',
      number: '10',
      title: 'Moderasjonssystem, gjennomgang og klageadgang',
      subtitle: 'Åpen håndheving støttet av lagdelt sikkerhet og menneskelig vurdering.',
      summary:
        'JivLaw benytter en sikkerhetsarkitektur i tre lag som kombinerer automatisert gjenkjenning for tidlig forebygging, menneskelige moderatorer for kontekstvurdering og tilsyn med retningslinjene.',
      details: [
        'Automatiserte systemer flagger mulig spam, phishing eller risikofylt innhold for rask kontroll, mens permanente kontosanksjoner alltid krever policyverifisering og menneskelig gjennomgang loggført i revisjonsloggen.',
        'Hver rapport vurderes objektivt ut fra bevis, undervisnings-/journalistisk kontekst og kontohistorikk.',
        'Rett til klage: Dersom innholdet ditt er fjernet eller kontoen er begrenset ved en feil, kan du be om ny vurdering (klage) via Hjelpesenteret.',
      ],
      allowedExamples: [
        'Å sende inn en høflig klage som forklarer at videoen formidler sikkerhetsopplæring eller saklig nyhetsdekning.',
      ],
      prohibitedExamples: [
        'Gjentatte ganger å opprette nye kontoer for å omgå en pågående vurdering eller sanksjon.',
      ],
    },
    {
      id: 'enforcement-sanctions',
      number: '11',
      title: 'Advarsler, funksjonsbegrensninger, suspensjon og sletting av konto',
      subtitle: 'Rettferdig, avveid, forholdsmessig og konsekvent håndheving.',
      summary:
        'Ethvert regelbrudd behandles rettferdig og konsekvent ut fra alvorlighetsgrad og kontohistorikk — fra veiledning til permanent fjerning.',
      details: [
        'Nivå 1 — Offisiell advarsel og fjerning av innhold: Utstedes ved første mindre brudd med varsel som forklarer årsaken.',
        'Nivå 2 — Midlertidig funksjonsbegrensning: Midlertidig begrensning på videoopplasting, LIVE, kommentarer eller chat (f.eks. 24 timer til 7 dager).',
        'Nivå 3 — Midlertidig kontosuspensjon: Kontoen deaktiveres midlertidig dersom regelbrudd fortsetter etter advarsler.',
        'Nivå 4 — Permanent kontosletting: Brukes umiddelbart ved alvorlige brudd (CSAE, reelle voldstrusler, organisert svindel) eller gjentatte grove brudd.',
      ],
      allowedExamples: [
        'En bruker som mottar en første advarsel tilpasser fremtidige opplastinger og fortsetter å skape som normalt.',
      ],
      prohibitedExamples: [
        'Å ignorere flere offisielle advarsler og gjenta lignende spam, hatytringer eller svindel.',
      ],
    },
  ],
};
