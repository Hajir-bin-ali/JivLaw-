import type { CommunityGuidelinesTranslation } from '../types';

export const communityGuidelinesNl: CommunityGuidelinesTranslation = {
  heroBadge: 'Wereldwijde veiligheidsnormen voor de community',
  heroOfficialUpdate: 'Officieel JivLaw-beleid',
  heroTitle: 'JivLaw-communityrichtlijnen',
  heroDescription:
    'Deze richtlijnen houden JivLaw een veilige, inclusieve en creatieve plek die de wet en de rechten van elke gebruiker respecteert. Alle regels worden eerlijk, transparant en consequent gehandhaafd voor alle makers en kijkers.',
  menuDesc: 'Regels voor inhoudsveiligheid, melden, moderatie en communitysancties',
  searchPlaceholder: 'Zoek beleidsonderwerpen (bijv. auteursrecht, livestream, bezwaar, spam)...',
  searchAria: 'Zoek onderwerpen in de communityrichtlijnen',
  clearSearchAria: 'Zoekopdracht wissen',
  quickNavHeading: 'Snelle navigatie ({count} categorieën)',
  emptySearchTitle: 'Geen overeenkomende onderwerpen gevonden',
  emptySearchHint:
    'Probeer een ander trefwoord zoals "geweld", "auteursrecht", "melden" of "sancties".',
  showAllCategoriesBtn: 'Alle categorieën tonen',
  sectionPrefix: 'SECTIE',
  allowedExamplesTitle: 'Toegestane voorbeelden',
  prohibitedExamplesTitle: 'Verboden overtredingen',
  footerCommitment:
    'Door JivLaw-diensten te gebruiken, gaan alle gebruikers akkoord met het respecteren van de community-ethiek, mede-makers en de geldende wetgeving.',
  backToTopBtn: 'Terug naar boven',
  defaultBackLabel: 'Terug',
  backToProfileBtn: 'Terug naar profiel',
  backToSettingsBtn: 'Terug naar instellingen',
  sections: [
    {
      id: 'allowed-vs-prohibited',
      number: '01',
      title: 'Toegestane en verboden inhoud',
      subtitle: 'Kernnormen voor creativiteit, openbare veiligheid en integriteit van de JivLaw-community.',
      summary:
        'JivLaw moedigt authentieke, informatieve, vermakelijke en respectvolle creatieve expressie aan. Gepubliceerde inhoud mag nooit de fysieke veiligheid, het psychisch welzijn of de juridische veiligheid van anderen in gevaar brengen.',
      details: [
        'Educatieve inhoud, kunst, muziek, humor, kookvideo’s, dagelijkse vlogs, sport en productreviews zijn welkom zolang ze voldoen aan de geldende wetten.',
        'Inhoud die zelfbeschadiging, levensbedreigende medische of nood-desinformatie of illegale goederen promoot, wordt verwijderd.',
      ],
      allowedExamples: [
        'Creatieve tutorials, digitale geletterdheid, dansoptredens of verslaggeving van lokale community-evenementen.',
        'Entertainment en veilige uitdagingen zonder risico op letsel of schade aan openbare eigendommen.',
      ],
      prohibitedExamples: [
        'Gevaarlijke uitdagingen (wurgspelletjes, roekeloos rijden of spelen met vuur in risicovolle gebieden).',
        'Valse medische genezingsclaims die spoedeisende zorg ontmoedigen of het verspreiden van nepnieuws over rampen.',
      ],
    },
    {
      id: 'harassment-violence',
      number: '02',
      title: 'Intimidatie, pesten, bedreigingen en geweld',
      subtitle: 'Bescherming van menselijke waardigheid en persoonlijke veiligheid.',
      summary:
        'JivLaw verbiedt ten strengste elke vorm van pesten, gerichte intimidatie, bedreiging, doxxing, afpersing en het verheerlijken van geweld of zelfbeschadiging.',
      details: [
        'Val individuen of andere makers niet herhaaldelijk aan via video’s, beledigende Duets/Stitches, reacties of privéberichten.',
        'Het delen van gevoelige persoonsgegevens zonder toestemming (woonadressen, identiteitsnummers, bankgegevens of privételefoonnummers) is een ernstige overtreding.',
        'Inhoud met extreem geweld, dierenmishandeling of het aanmoedigen van zelfdoding is strikt verboden.',
      ],
      allowedExamples: [
        'Opbouwende kritiek op openbare werken, beleid of maatschappelijke kwesties zonder persoonlijke aanvallen of bedreigingen.',
        'Bewustwordingscampagnes voor mentale gezondheid en herstelsteun voor slachtoffers van pesten.',
      ],
      prohibitedExamples: [
        'Iemands fysieke veiligheid bedreigen in reacties of volgers aanzetten om een account lastig te vallen (brigading).',
        'Het woonadres of privételefoonnummer van een andere gebruiker zonder toestemming lekken (doxxing).',
      ],
    },
    {
      id: 'sexual-content',
      number: '03',
      title: 'Pornografie en verboden seksuele inhoud',
      subtitle: 'JivLaw veilig en geschikt houden voor een algemeen publiek.',
      summary:
        'Expliciete pornografie, seksuele handelingen, seksuele fetisjinhoud, prostitutiediensten en niet-consensuele intieme media (inclusief AI-/deepfake-fabricages) zijn strikt verboden op JivLaw.',
      details: [
        'Expliciete naaktheid en afbeeldingen van seksuele handelingen zijn verboden in video’s, profielfoto’s, video-omslagen en livestreams.',
        'Dit verbod omvat ook aanbevelingen of links naar betaalde seksuele diensten en expliciete inhoud van derden.',
        'Het verspreiden van intieme afbeeldingen of video’s zonder toestemming leidt tot onmiddellijke permanente verwijdering van het account.',
      ],
      allowedExamples: [
        'Wetenschappelijk en niet-expliciet voorlichtingsmateriaal over reproductieve gezondheid.',
        'Documentatie van klassieke beeldende kunst, watersport of gepaste mode-inhoud in een openbare context.',
      ],
      prohibitedExamples: [
        'Video’s of afbeeldingen met expliciete naaktheid, seksuele scènes of expliciete erotische audio/tekst.',
        'Het promoten van escortdiensten in profielbio’s, bijschriften of privéberichten (Inbox).',
      ],
    },
    {
      id: 'child-safety',
      number: '04',
      title: 'Kinderbescherming en gebruikersveiligheid',
      subtitle: 'Nultolerantiebeleid om minderjarigen te beschermen.',
      summary:
        'JivLaw hanteert een strikt nultolerantiebeleid tegen elke vorm van kinderuitbuiting, materiaal van seksueel kindermisbruik (CSAE/CSAM), grooming of inhoud die minderjarigen in gevaar brengt.',
      details: [
        'Al het materiaal waarbij minderjarigen worden geseksualiseerd – inclusief afbeeldingen, animaties, tekst of links – wordt onmiddellijk verwijderd en gemeld bij bevoegde autoriteiten.',
        'Contact opnemen met minderjarigen om hen te verzoeken, dwingen, af te persen of privémedia te vragen is ten strengste verboden.',
        'Kinderen en tieners mogen niet voorkomen in inhoud die fysiek gevaar, illegaal middelengebruik of commerciële uitbuiting toont.',
      ],
      allowedExamples: [
        'Gezinsvriendelijke inhoud, leeractiviteiten en veilige jeugdkunst of muziektalenten onder toezicht van ouders.',
        'Voorlichting over digitale veiligheid voor ouders en jongeren om cybercriminaliteit te voorkomen.',
      ],
      prohibitedExamples: [
        'Elk materiaal van kinderuitbuiting, seksueel getinte opmerkingen richting minderjarigen of groomingpogingen in de Inbox.',
        'Minderjarigen filmen terwijl zij risicovolle stunts uitvoeren voor weergaven of cadeaus.',
      ],
    },
    {
      id: 'hate-speech',
      number: '05',
      title: 'Haatzaaien en discriminatie',
      subtitle: 'Respect voor diversiteit in afkomst, religie, etniciteit, geslacht en achtergrond.',
      summary:
        'Wij tolereren geen haatzaaiende uitlatingen die de menselijke waardigheid aantasten, schadelijke stereotypen bevorderen of aanzetten tot geweld tegen personen of groepen op basis van beschermde kenmerken.',
      details: [
        'Beschermde kenmerken omvatten etniciteit, afkomst, religie, overtuiging, nationaliteit, geslacht, fysieke of mentale beperking, leeftijd en medische aandoeningen.',
        'Scheldwoorden, ontmenselijking, ontkenning van humanitaire gruweldaden en symbolen van haat- of extremistische groeperingen zijn verboden.',
      ],
      allowedExamples: [
        'Evenwichtige historische discussies, interculturele dialoog of vreedzame mensenrechteneducatie.',
        'Kunstwerken of journalistiek die inspanningen tegen discriminatie documenteren zonder haat te zaaien.',
      ],
      prohibitedExamples: [
        'Etnische of religieuze groepen aanduiden met denigrerende termen of gelijkstellen aan maatschappelijke bedreigingen.',
        'Aanzetten tot uitsluiting, verdrijving of geweld tegen mensen met een beperking of minderheidsgemeenschappen.',
      ],
    },
    {
      id: 'fraud-spam-illegal',
      number: '06',
      title: 'Fraude, spam en illegale activiteiten',
      subtitle: 'Gebruikers beschermen tegen financiële criminaliteit, phishing en platformmanipulatie.',
      summary:
        'JivLaw verbiedt financiële oplichting, phishinglinks, illegaal gokken, handel in verboden goederen, geautomatiseerde spam en kunstmatige manipulatie van interacties.',
      details: [
        'Transacties op Jivlo Market, munt-walletactiviteit en cadeaus voor makers moeten eerlijk via de officiële functies verlopen.',
        'Het gebruik van bots, geautomatiseerde scripts of meerdere accounts om weergaven, likes, reacties of volgers te manipuleren is verboden.',
        'Het promoten van illegale online goksites, verdovende middelen, illegale wapens of hackingdiensten is streng verboden.',
      ],
      allowedExamples: [
        'Het promoten van kleine ondernemingen, digitale creaties of legale diensten op Jivlo Market met eerlijke prijzen en beschrijvingen.',
        'Het redelijk delen van je eigen officiële portfolio- of winkellink zonder massale spam.',
      ],
      prohibitedExamples: [
        'Neplinks versturen met "Gratis JivLaw-munten" om inloggegevens van gebruikers te stelen.',
        'Goksites promoten, oplichting met snelle geldverdubbeling aanbieden of reacties herhaaldelijk overspoelen.',
      ],
    },
    {
      id: 'copyright-impersonation',
      number: '07',
      title: 'Auteursrechtinbreuk en identiteitsfraude',
      subtitle: 'Respect voor originele werken van makers en echtheid van accounts.',
      summary:
        'Respecteer de intellectuele eigendomsrechten van andere makers en doe je nooit voor als een andere persoon, publiek figuur, merk of officieel JivLaw-teamlid.',
      details: [
        'Upload alleen video’s, audio en afbeeldingen die je zelf hebt gemaakt of waarvoor je toestemming hebt (inclusief de officiële JivLaw-audiocatalogus en Duet/Stitch-functies).',
        'Accounts mogen geen misleidende namen, foto’s of bio’s gebruiken die beweren officiële profielen van derden of JivLaw-vertegenwoordigers te zijn.',
        'Parodie- of fanaccounts moeten hun status duidelijk vermelden in de bio zodat gebruikers niet worden misleid.',
      ],
      allowedExamples: [
        'Duet, Stitch of officiële JivLaw-audio gebruiken met vermelding van de oorspronkelijke maker.',
        'Fancommunity-accounts die duidelijk als "Fanaccount" zijn gemarkeerd in de profielbio.',
      ],
      prohibitedExamples: [
        'De video van een andere maker downloaden en opnieuw uploaden als eigen werk na het verwijderen van de naamsvermelding.',
        'Namen gebruiken zoals "Officiële JivLaw Admin" om gebruikers om WhatsApp-OTP-codes of wachtwoorden te vragen.',
      ],
    },
    {
      id: 'live-and-interaction',
      number: '08',
      title: 'Regels voor livestreaming en interactie',
      subtitle: 'Veiligheidsnormen voor realtime interactie via LIVE, reacties en Inbox.',
      summary:
        'Livestreams, reactiesecties en Inbox-berichten moeten gastvrije, veilige ruimtes blijven zonder uitbuiting of intimidatie.',
      details: [
        'LIVE-hosts zijn verantwoordelijk voor het modereren van hun uitzendingen, inclusief het dempen of verwijderen van kijkers die anderen lastigvallen of spammen.',
        'Livestreamen tijdens het autorijden of bij activiteiten die jou of anderen in gevaar brengen is verboden.',
        'Het beloven van valse beloningen of het onder druk zetten van kijkers om Munten/Cadeaus te sturen via emotionele dwang of misleiding is verboden.',
      ],
      allowedExamples: [
        'Vraag-en-antwoordsessies met makers, akoestische muziekoptredens, communitygesprekken of live kookdemonstraties.',
        'Hosts die moderatietools gebruiken om de LIVE-chat prettig te houden.',
      ],
      prohibitedExamples: [
        'Een misleidende livestream hosten zoals "Stuur cadeaus om mee te doen aan een neppe hoofdprijsverloting".',
        'Herhaaldelijk spam of intimidatie sturen naar de Inbox van gebruikers die contact afwijzen.',
      ],
    },
    {
      id: 'how-to-report',
      number: '09',
      title: 'Video’s, reacties en accounts melden',
      subtitle: 'Snelle stappen om de JivLaw-community veilig en betrouwbaar te houden.',
      summary:
        'Elke gebruiker kan overtredende inhoud of gedragingen vertrouwelijk rechtstreeks in de app melden. De identiteit van de melder wordt nooit bekendgemaakt aan de gemelde partij.',
      details: [
        'Een video melden: Tik in de Feed of videospeler op Delen / Meer opties, kies het pictogram Melden (Vlag), selecteer het type overtreding en verstuur.',
        'Een reactie melden: Open het reactiepaneel bij de video en kies Melden bij de overtredende reactie om deze in de moderatiewachtrij te plaatsen.',
        'Een account melden of blokkeren: Open de profielpagina van de gebruiker en tik op het pictogram Melden (Vlag) of Blokkeren om alle interactie direct te stoppen.',
      ],
      allowedExamples: [
        'Phishing-oplichtingsvideo’s of haatreacties melden door de juiste overtredingscategorie te kiezen.',
        'Blokkeren gebruiken in Profiel of Instellingen om berichten of toegang van storende accounts direct te blokkeren.',
      ],
      prohibitedExamples: [
        'Massale valse meldingen coördineren om concurrerende creator-accounts offline te halen terwijl er geen overtreding heeft plaatsgevonden.',
      ],
    },
    {
      id: 'moderation-and-appeals',
      number: '10',
      title: 'Moderatiesysteem, beoordeling en bezwaar',
      subtitle: 'Transparante handhaving ondersteund door meerlaagse beveiliging en menselijke controle.',
      summary:
        'JivLaw gebruikt een drielaagse beveiligingsarchitectuur die geautomatiseerde vroegtijdige detectie combineert met menselijke moderators voor contextbeoordeling en beleidsaudits.',
      details: [
        'Geautomatiseerde systemen signaleren mogelijke spam, phishing of risicovolle inhoud voor snelle controle, terwijl permanente accountsancties altijd beleidstoetsing en vastgelegde menselijke beoordeling vereisen.',
        'Elke gebruikersmelding wordt objectief beoordeeld op basis van bewijs, educatieve/journalistieke context en accountgeschiedenis.',
        'Recht op bezwaar: Als je inhoud is verwijderd of je account is beperkt en je denkt dat er een fout is gemaakt, kun je via het Helpcentrum een herbeoordeling (bezwaar) aanvragen met uitleg van de context.',
      ],
      allowedExamples: [
        'Een beleefd bezwaar indienen waarin wordt uitgelegd dat een video veiligheidseducatie of feitelijke nieuwsverslaggeving biedt.',
      ],
      prohibitedExamples: [
        'Herhaaldelijk nieuwe accounts aanmaken om een lopende beoordeling of schorsing te omzeilen.',
      ],
    },
    {
      id: 'enforcement-sanctions',
      number: '11',
      title: 'Waarschuwingen, functiebeperkingen, schorsingen en accountverwijdering',
      subtitle: 'Eerlijke, gepaste, proportionele en consistente handhaving.',
      summary:
        'Elke overtreding wordt eerlijk en consequent afgehandeld naar ernst en overtredingsgeschiedenis, variërend van voorlichting tot permanente verwijdering.',
      details: [
        'Niveau 1 — Officiële waarschuwing & verwijdering van inhoud: Bij een eerste lichte overtreding; de inhoud wordt verborgen of verwijderd met een melding waarin de reden wordt uitgelegd.',
        'Niveau 2 — Tijdelijke functiebeperking: Tijdelijke limieten op het uploaden van video’s, livestreamen, reageren of chatten (bijv. 24 uur tot 7 dagen).',
        'Niveau 3 — Tijdelijke schorsing van het account: Het account wordt tijdelijk gedeactiveerd wanneer overtredingen na waarschuwingen doorgaan.',
        'Niveau 4 — Permanente accountverwijdering: Wordt direct toegepast bij ernstige overtredingen (CSAE, reële geweldsdreigingen, georganiseerde fraude) of herhaalde ernstige schendingen.',
      ],
      allowedExamples: [
        'Een gebruiker die een eerste waarschuwing ontvangt, past toekomstige uploads aan en blijft normaal creëren.',
      ],
      prohibitedExamples: [
        'Meerdere officiële waarschuwingen negeren en doorgaan met het uploaden van vergelijkbare spam, haatzaaien of oplichting.',
      ],
    },
  ],
};
