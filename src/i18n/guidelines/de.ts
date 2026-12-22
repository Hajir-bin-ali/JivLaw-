import type { CommunityGuidelinesTranslation } from '../types';

export const communityGuidelinesDe: CommunityGuidelinesTranslation = {
  heroBadge: 'Globale Sicherheitsstandards der Community',
  heroOfficialUpdate: 'Offizielle JivLaw-Richtlinie',
  heroTitle: 'JivLaw-Community-Richtlinien',
  heroDescription:
    'Diese Richtlinien halten JivLaw zu einem sicheren, inklusiven und kreativen Raum, der das Gesetz und die Rechte jedes Nutzers respektiert. Alle Regeln werden für alle Creator und Zuschauer fair, transparent und konsequent durchgesetzt.',
  menuDesc: 'Regeln zur Inhaltssicherheit, Meldungen, Moderation und Sanktionen',
  searchPlaceholder: 'Richtlinienthemen suchen (z. B. Urheberrecht, Livestream, Einspruch, Spam)...',
  searchAria: 'Themen der Community-Richtlinien durchsuchen',
  clearSearchAria: 'Suche löschen',
  quickNavHeading: 'Schnellnavigation ({count} Kategorien)',
  emptySearchTitle: 'Keine passenden Themen gefunden',
  emptySearchHint:
    'Versuche einen anderen Suchbegriff wie „Gewalt“, „Urheberrecht“, „Melden“ oder „Sanktionen“.',
  showAllCategoriesBtn: 'Alle Kategorien anzeigen',
  sectionPrefix: 'ABSCHNITT',
  allowedExamplesTitle: 'Erlaubte Beispiele',
  prohibitedExamplesTitle: 'Verbotene Verstöße',
  footerCommitment:
    'Durch die Nutzung der JivLaw-Dienste erklären sich alle Nutzer einverstanden, die Community-Ethik zu wahren, andere Creator zu respektieren und geltende Gesetze einzuhalten.',
  backToTopBtn: 'Nach oben',
  defaultBackLabel: 'Zurück',
  backToProfileBtn: 'Zurück zum Profil',
  backToSettingsBtn: 'Zurück zu den Einstellungen',
  sections: [
    {
      id: 'allowed-vs-prohibited',
      number: '01',
      title: 'Erlaubte und verbotene Inhalte',
      subtitle: 'Grundstandards für Kreativität, öffentliche Sicherheit und Integrität der JivLaw-Community.',
      summary:
        'JivLaw fördert authentische, informative, unterhaltsame und respektvolle kreative Ausdrucksformen. Veröffentlichte Inhalte dürfen niemals die körperliche Sicherheit, das psychische Wohlbefinden oder die rechtliche Sicherheit anderer gefährden.',
      details: [
        'Bildungsinhalte, Kunst, Musik, Comedy, Kochvideos, tägliche Vlogs, Sport und Produktbewertungen sind willkommen, sofern sie den geltenden Gesetzen entsprechen.',
        'Inhalte, die Selbstverletzung, lebensgefährliche medizinische oder Notfall-Fehlinformationen oder illegale Waren fördern, werden entfernt.',
      ],
      allowedExamples: [
        'Kreative Tutorials, digitale Medienkompetenz, Tanzdarbietungen oder Berichte über lokale Community-Events.',
        'Unterhaltung und sichere Challenges ohne Verletzungsrisiko oder Beschädigung öffentlichen Eigentums.',
      ],
      prohibitedExamples: [
        'Gefährliche Challenges (Würgespiele, rücksichtsloses Fahren oder Zündeln in Gefahrenbereichen).',
        'Falsche medizinische Heilversprechen, die von Notfallversorgung abraten, oder Falschmeldungen zu Katastrophen.',
      ],
    },
    {
      id: 'harassment-violence',
      number: '02',
      title: 'Belästigung, Mobbing, Drohungen und Gewalt',
      subtitle: 'Schutz der Menschenwürde und persönlichen Sicherheit.',
      summary:
        'JivLaw verbietet strikt jede Form von Mobbing, gezielter Belästigung, Einschüchterung, Doxxing, Erpressung sowie die Verherrlichung von Gewalt oder Selbstverletzung.',
      details: [
        'Greife Einzelpersonen oder andere Creator nicht wiederholt durch Videos, beleidigende Duette/Stitches, Kommentare oder Direktnachrichten an.',
        'Das Teilen sensibler personenbezogener Daten ohne Einwilligung (Wohnadressen, Ausweisnummern, Bankdaten oder private Telefonnummern) ist ein schwerer Verstoß.',
        'Inhalte mit extremer Gewalt, Tierquälerei oder Ermutigung zu Suizid sind strengstens untersagt.',
      ],
      allowedExamples: [
        'Konstruktive Kritik an öffentlichen Werken, Richtlinien oder gesellschaftlichen Themen ohne persönliche Angriffe oder Drohungen.',
        'Aufklärungskampagnen zur psychischen Gesundheit und Unterstützung für Betroffene von Mobbing.',
      ],
      prohibitedExamples: [
        'Bedrohung der körperlichen Unversehrtheit einer Person in Kommentaren oder Aufruf von Followern zur Belästigung eines Kontos (Brigading).',
        'Veröffentlichung der Wohnadresse oder privaten Telefonnummer eines anderen Nutzers ohne Erlaubnis (Doxxing).',
      ],
    },
    {
      id: 'sexual-content',
      number: '03',
      title: 'Pornografie und verbotene sexuelle Inhalte',
      subtitle: 'JivLaw sicher und für ein allgemeines Publikum geeignet halten.',
      summary:
        'Explizite Pornografie, sexuelle Handlungen, sexuelle Fetischinhalte, Prostitutionsdienste sowie nicht einvernehmliche intime Medien (einschließlich KI-/Deepfake-Fälschungen) sind auf JivLaw streng verboten.',
      details: [
        'Explizite Nacktheit und Darstellungen sexueller Handlungen sind in Videos, Profilbildern, Video-Covern und Livestreams untersagt.',
        'Dieses Verbot umfasst auch Werbung oder Links zu bezahlten sexuellen Diensten und expliziten Inhalten Dritter.',
        'Die Verbreitung intimer Bilder oder Videos ohne Einwilligung führt zur sofortigen dauerhaften Kontolöschung.',
      ],
      allowedExamples: [
        'Wissenschaftliche und nicht-explizite Aufklärungsmaterialien zur reproduktiven Gesundheit.',
        'Dokumentation klassischer bildender Kunst, Wassersport oder angemessene Modeinhalte im öffentlichen Kontext.',
      ],
      prohibitedExamples: [
        'Videos oder Bilder mit expliziter Nacktheit, sexuellen Szenen oder expliziten erotischen Audio-/Textinhalten.',
        'Werbung für Begleit- oder Escort-Dienste in Profil-Bios, Videobeschreibungen oder Direktnachrichten (Postfach).',
      ],
    },
    {
      id: 'child-safety',
      number: '04',
      title: 'Kinderschutz und Nutzersicherheit',
      subtitle: 'Null-Toleranz-Richtlinie zum Schutz Minderjähriger.',
      summary:
        'JivLaw verfolgt eine strikte Null-Toleranz-Politik gegen jede Form von Kinderausbeutung, Material über sexuellen Missbrauch von Kindern (CSAE/CSAM), Grooming oder Inhalte, die Minderjährige gefährden.',
      details: [
        'Jegliches Material, das Minderjährige sexualisiert – einschließlich Bildern, Animationen, Texten oder Links –, wird sofort entfernt und den Strafverfolgungsbehörden gemeldet.',
        'Die Kontaktaufnahme mit Minderjährigen zum Anwerben, Nötigen, Erpressen oder Anfordern privater Medien ist strengstens verboten.',
        'Kinder und Jugendliche dürfen nicht in Inhalten mit körperlicher Gefahr, illegalem Substanzkonsum oder kommerzieller Ausbeutung gezeigt werden.',
      ],
      allowedExamples: [
        'Familienfreundliche Inhalte, Lernaktivitäten sowie sichere Kunst- oder Musikbeiträge von Jugendlichen unter Aufsicht der Eltern.',
        'Digitale Sicherheitsaufklärung für Eltern und Jugendliche zur Vorbeugung gegen Cyberkriminalität.',
      ],
      prohibitedExamples: [
        'Jegliches Material zur Ausbeutung Minderjähriger, sexualisierte Bemerkungen gegenüber Minderjährigen oder Grooming-Versuche im Postfach.',
        'Das Filmen von Minderjährigen bei gefährlichen Stunts für Aufrufe oder Geschenke.',
      ],
    },
    {
      id: 'hate-speech',
      number: '05',
      title: 'Hassrede und Diskriminierung',
      subtitle: 'Respekt vor Vielfalt von Herkunft, Religion, Ethnie, Geschlecht und Identität.',
      summary:
        'Wir dulden keine Hassrede, die die Menschenwürde herabsetzt, schädliche Stereotypen verbreitet oder zu Gewalt gegen Einzelpersonen oder Gruppen aufgrund geschützter Merkmale aufstachelt.',
      details: [
        'Zu den geschützten Merkmalen gehören Ethnie, Herkunft, Religion, Weltanschauung, Nationalität, Geschlecht, körperliche oder geistige Behinderung, Alter und Gesundheitszustand.',
        'Beleidigungen, Entmenschlichung, Leugnung humanitärer Gräueltaten sowie Symbole von Hass- oder extremistischen Gruppen sind verboten.',
      ],
      allowedExamples: [
        'Ausgewogene historische Diskussionen, interkultureller Dialog oder friedliche Menschenrechtsbildung.',
        'Kunstwerke oder Journalismus, die Bemühungen gegen Diskriminierung dokumentieren, ohne Hass zu schüren.',
      ],
      prohibitedExamples: [
        'Bezeichnung ethnischer oder religiöser Gruppen mit abwertenden Beleidigungen oder Gleichsetzung mit gesellschaftlichen Bedrohungen.',
        'Aufstachelung zu Ausgrenzung, Vertreibung oder Gewalt gegen Menschen mit Behinderungen oder Minderheiten.',
      ],
    },
    {
      id: 'fraud-spam-illegal',
      number: '06',
      title: 'Betrug, Spam und illegale Aktivitäten',
      subtitle: 'Schutz der Nutzer vor Finanzkriminalität, Phishing und Plattformmanipulation.',
      summary:
        'JivLaw verbietet Finanzbetrug, Phishing-Links, illegales Glücksspiel, Handel mit verbotenen Waren, automatisierten Spam und künstliche Interaktionsmanipulation.',
      details: [
        'Transaktionen auf dem Jivlo Market, Münz-Wallet-Aktivitäten und Creator-Geschenke müssen ehrlich über die offiziellen Funktionen erfolgen.',
        'Die Nutzung von Bots, automatisierten Skripten oder mehreren Konten zur Manipulation von Aufrufen, Likes, Kommentaren oder Followern ist verboten.',
        'Die Bewerbung von illegalem Online-Glücksspiel, Betäubungsmitteln, illegalen Waffen oder Hacking-Diensten ist streng untersagt.',
      ],
      allowedExamples: [
        'Bewerbung von Kleinunternehmen, digitalen Kreationen oder legalen Dienstleistungen auf dem Jivlo Market mit ehrlichen Preisen und Beschreibungen.',
        'Angemessenes Teilen des eigenen offiziellen Portfolios oder Shop-Links ohne Massen-Spam.',
      ],
      prohibitedExamples: [
        'Versenden gefälschter Links mit „Gratis JivLaw-Münzen“, um Zugangsdaten anderer Nutzer zu stehlen.',
        'Bewerbung von Glücksspielseiten, Schneeballsystemen zur Geldverdopplung oder wiederholtes Überfluten von Kommentaren.',
      ],
    },
    {
      id: 'copyright-impersonation',
      number: '07',
      title: 'Urheberrechtsverletzung und Identitätsmissbrauch',
      subtitle: 'Respekt vor Originalwerken von Creatorn und Authentizität der Konten.',
      summary:
        'Respektiere die geistigen Eigentumsrechte anderer Creator und gib dich niemals als eine andere Person, Persönlichkeit des öffentlichen Lebens, Marke oder offizielles JivLaw-Teammitglied aus.',
      details: [
        'Lade nur Videos, Audio und Bilder hoch, die du selbst erstellt hast oder für deren Nutzung du die Erlaubnis besitzt (einschließlich des offiziellen JivLaw-Soundkatalogs sowie Duett/Stitch).',
        'Konten dürfen keine irreführenden Namen, Fotos oder Bios verwenden, die vorgeben, offizielle Profile Dritter oder von JivLaw-Vertretern zu sein.',
        'Parodie- oder Fankonten müssen ihren Status in der Bio klar angeben, damit Nutzer nicht irregeführt werden.',
      ],
      allowedExamples: [
        'Nutzung von Duett, Stitch oder offizieller JivLaw-Musik mit Nennung des ursprünglichen Creators.',
        'Fan-Community-Konten, die in der Profil-Bio eindeutig als „Fan-Account“ gekennzeichnet sind.',
      ],
      prohibitedExamples: [
        'Herunterladen des Videos eines anderen Creators und erneutes Hochladen als eigenes Werk nach Entfernen der Quellenangabe.',
        'Nutzung von Namen wie „Offizieller JivLaw-Admin“, um Nutzer nach WhatsApp-OTP-Codes oder Passwörtern zu fragen.',
      ],
    },
    {
      id: 'live-and-interaction',
      number: '08',
      title: 'Regeln für Livestreams und Interaktionen',
      subtitle: 'Sicherheitsstandards für Echtzeit-Interaktionen in LIVE, Kommentaren und Postfach.',
      summary:
        'Livestreams, Kommentarbereiche und Postfach-Nachrichten müssen einladende, sichere Räume ohne Ausbeutung oder Belästigung bleiben.',
      details: [
        'LIVE-Hosts sind für die Moderation ihrer Übertragungen verantwortlich, einschließlich Stummschalten oder Entfernen von Zuschauern, die andere belästigen oder spammen.',
        'Livestreaming während des Autofahrens oder bei Aktivitäten, die dich oder andere gefährden, ist untersagt.',
        'Das Versprechen falscher Belohnungen oder das Drängen von Zuschauern zum Senden von Münzen/Geschenken durch emotionalen Druck oder Täuschung ist verboten.',
      ],
      allowedExamples: [
        'Creator-Q&A-Runden, akustische Musikauftritte, Community-Talks oder Live-Kochshows.',
        'Hosts, die Moderationswerkzeuge nutzen, um den LIVE-Chat angenehm zu halten.',
      ],
      prohibitedExamples: [
        'Durchführen eines irreführenden Livestreams wie „Sende Geschenke für ein gefälschtes Hauptpreis-Gewinnspiel“.',
        'Wiederholtes Versenden von Spam oder Belästigungen an das Postfach von Nutzern, die keinen Kontakt wünschen.',
      ],
    },
    {
      id: 'how-to-report',
      number: '09',
      title: 'Videos, Kommentare und Konten melden',
      subtitle: 'Schnelle Schritte, um die JivLaw-Community sicher und vertrauenswürdig zu halten.',
      summary:
        'Jeder Nutzer kann verstoßende Inhalte oder Verhaltensweisen vertraulich direkt in der App melden. Die Identität des Meldenden wird der gemeldeten Partei niemals offengelegt.',
      details: [
        'Video melden: Tippe im Feed oder Videoplayer auf Teilen / Weitere Optionen, wähle das Melden-Symbol (Flagge), wähle die Art des Verstoßes und sende die Meldung ab.',
        'Kommentar melden: Öffne das Kommentarfeld unter dem Video und wähle Melden beim betreffenden Kommentar, um ihn zur Moderationsprüfung einzureichen.',
        'Konto melden oder blockieren: Öffne die Profilseite des Nutzers und tippe auf das Melden-Symbol (Flagge) oder auf Blockieren, um jede Interaktion sofort zu beenden.',
      ],
      allowedExamples: [
        'Melden von Phishing-Betrugsvideos oder Hasskommentaren durch Auswahl der passenden Verstoßkategorie.',
        'Nutzung von Blockieren im Profil oder in den Einstellungen, um Nachrichten oder Zugriffe störender Konten sofort zu stoppen.',
      ],
      prohibitedExamples: [
        'Koordinierung falscher Massenmeldungen, um Konten konkurrierender Creator ohne tatsächlichen Verstoß sperren zu lassen.',
      ],
    },
    {
      id: 'moderation-and-appeals',
      number: '10',
      title: 'Moderationssystem, Überprüfung und Einsprüche',
      subtitle: 'Transparente Durchsetzung durch mehrstufige Sicherheit und menschliche Prüfung.',
      summary:
        'JivLaw nutzt eine dreistufige Sicherheitsarchitektur aus automatischer Früherkennung, menschlichen Moderatoren zur Kontextbewertung und Richtlinien-Audits.',
      details: [
        'Automatisierte Systeme markieren potenziellen Spam, Phishing oder riskante Inhalte zur schnellen Prüfung, während dauerhafte Kontosanktionen stets eine dokumentierte Richtlinien- und Menschenprüfung erfordern.',
        'Jede Nutzermeldung wird objektiv auf Basis von Belegen, Bildungs-/Nachrichtenkontext und Kontohistorie geprüft.',
        'Einspruchsrecht: Wenn dein Inhalt entfernt oder dein Konto eingeschränkt wurde und du einen Irrtum vermutest, kannst du über das Hilfezentrum unter Angabe deines Kontexts eine Überprüfung (Einspruch) beantragen.',
      ],
      allowedExamples: [
        'Einreichen eines sachlichen Einspruchs mit der Erklärung, dass ein Video Sicherheitsaufklärung oder faktische Berichterstattung zeigt.',
      ],
      prohibitedExamples: [
        'Wiederholtes Erstellen neuer Konten, um eine laufende Prüfung oder Sperre zu umgehen (Sperrumgehung).',
      ],
    },
    {
      id: 'enforcement-sanctions',
      number: '11',
      title: 'Verwarnungen, Funktionseinschränkungen, Sperrungen und Kontolöschung',
      subtitle: 'Faire, verhältnismäßige und konsequente Durchsetzung.',
      summary:
        'Jeder Verstoß wird fair und konsequent nach Schweregrad und bisheriger Verstoßhistorie geahndet – von Aufklärung bis zur dauerhaften Entfernung.',
      details: [
        'Stufe 1 – Offizielle Verwarnung & Inhaltsentfernung: Bei einem ersten geringfügigen Verstoß; der betreffende Inhalt wird ausgeblendet oder entfernt und eine Benachrichtigung mit Begründung gesendet.',
        'Stufe 2 – Vorübergehende Funktionseinschränkung: Zeitweise Begrenzung für Video-Uploads, Livestreams, Kommentare oder Chats (z. B. 24 Stunden bis 7 Tage).',
        'Stufe 3 – Vorübergehende Kontosperrung: Das Konto wird zeitweise deaktiviert, wenn Verstöße nach Verwarnungen fortgesetzt werden.',
        'Stufe 4 – Dauerhafte Kontolöschung: Wird sofort bei schweren Verstößen (CSAE, reale Gewaltdrohungen, organisierter Betrug) oder wiederholten schwerwiegenden Verstößen angewendet.',
      ],
      allowedExamples: [
        'Ein Nutzer, der eine erste Verwarnung erhält, passt künftige Uploads an und erstellt weiterhin normal Inhalte.',
      ],
      prohibitedExamples: [
        'Ignorieren mehrerer offizieller Verwarnungen und wiederholtes Hochladen von Spam, Hassrede oder Betrug.',
      ],
    },
  ],
};
