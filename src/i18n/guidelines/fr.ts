import type { CommunityGuidelinesTranslation } from '../types';

export const communityGuidelinesFr: CommunityGuidelinesTranslation = {
  heroBadge: 'Normes Mondiales de Sécurité Communautaire',
  heroOfficialUpdate: 'Politique Officielle JivLaw',
  heroTitle: 'Règles de la Communauté JivLaw',
  heroDescription:
    'Ces règles garantissent que JivLaw demeure un espace créatif sûr, inclusif et respectueux de la loi ainsi que des droits de chaque utilisateur. Toutes les directives sont appliquées de manière équitable, transparente et cohérente.',
  menuDesc: 'Règles de sécurité du contenu, signalement, modération et sanctions',
  searchPlaceholder: 'Rechercher un sujet (ex. droits d’auteur, direct, appel, spam)...',
  searchAria: 'Rechercher dans les Règles de la Communauté',
  clearSearchAria: 'Effacer la recherche',
  quickNavHeading: 'Navigation Rapide ({count} Catégories)',
  emptySearchTitle: 'Aucun sujet correspondant trouvé',
  emptySearchHint:
    'Essayez un autre mot-clé tel que « violence », « droits d’auteur », « signaler » ou « sanctions ».',
  showAllCategoriesBtn: 'Afficher Toutes les Catégories',
  sectionPrefix: 'SECTION',
  allowedExamplesTitle: 'Exemples Autorisés',
  prohibitedExamplesTitle: 'Exemples d’Infractions',
  footerCommitment:
    'En utilisant JivLaw, chaque utilisateur s’engage à respecter l’éthique de la communauté, les autres créateurs et les lois applicables.',
  backToTopBtn: 'Haut de Page',
  defaultBackLabel: 'Retour',
  backToProfileBtn: 'Retour au Profil',
  backToSettingsBtn: 'Retour aux Paramètres',
  sections: [
    {
      id: 'allowed-vs-prohibited',
      number: '01',
      title: 'Contenu Autorisé et Contenu Interdit',
      subtitle: 'Normes fondamentales de créativité, de sécurité publique et d’intégrité.',
      summary:
        'JivLaw encourage l’expression créative authentique, informative, divertissante et respectueuse. Aucun contenu publié ne doit mettre en danger la sécurité physique, psychologique ou juridique d’autrui.',
      details: [
        'Les contenus éducatifs, artistiques, musicaux, humoristiques, culinaires, vlogs, sports et avis produits sont encouragés tant qu’ils respectent la loi.',
        'Tout contenu encourageant l’automutilation, la désinformation médicale ou d’urgence dangereuse ou les biens illicites sera supprimé.',
      ],
      allowedExamples: [
        'Tutoriels créatifs, éducation à la culture numérique, danse ou couverture d’événements locaux.',
        'Divertissements et défis sûrs ne causant ni blessure ni dégradation de biens publics.',
      ],
      prohibitedExamples: [
        'Défis dangereux (jeux d’étouffement, conduite imprudente ou usage du feu dans des zones à risque).',
        'Faux remèdes médicaux décourageant les soins d’urgence ou fausses alertes de catastrophes.',
      ],
    },
    {
      id: 'harassment-violence',
      number: '02',
      title: 'Harcèlement, Intimidation, Menaces et Violence',
      subtitle: 'Protection de la dignité humaine et de la sécurité personnelle.',
      summary:
        'JivLaw interdit toute forme d’intimidation, de harcèlement ciblé, de doxxing, d’extorsion ainsi que l’apologie de la violence ou de l’automutilation.',
      details: [
        'N’attaquez pas de manière répétée d’autres personnes ou créateurs via des vidéos, Duos/Stitch offensants, commentaires ou messages privés.',
        'La divulgation de données personnelles sensibles sans consentement (adresse, pièce d’identité, coordonnées bancaires ou téléphone) est une infraction grave.',
        'Les contenus montrant une violence extrême, la cruauté envers les animaux ou l’incitation au suicide sont interdits.',
      ],
      allowedExamples: [
        'Critique constructive d’œuvres publiques, de politiques ou de phénomènes sociaux sans attaque personnelle ni menace.',
        'Campagnes de sensibilisation à la santé mentale et soutien aux victimes de harcèlement.',
      ],
      prohibitedExamples: [
        'Menacer la sécurité physique d’une personne en commentaire ou inciter ses abonnés à harceler un compte.',
        'Divulguer l’adresse ou le numéro privé d’un utilisateur sans autorisation (doxxing).',
      ],
    },
    {
      id: 'sexual-content',
      number: '03',
      title: 'Pornographie et Contenu Sexuel Interdit',
      subtitle: 'Préserver un espace JivLaw sûr pour un public général.',
      summary:
        'La pornographie explicite, les actes sexuels, le fétichisme, les services de prostitution et le partage de médias intimes sans consentement (y compris deepfakes IA) sont strictement interdits.',
      details: [
        'La nudité explicite et les représentations d’actes sexuels sont interdites dans les vidéos, photos de profil, vignettes et directs.',
        'Cela inclut les sollicitations ou liens vers des services sexuels payants ou des sites explicites tiers.',
        'La diffusion d’images ou vidéos intimes sans consentement entraîne la suppression définitive du compte.',
      ],
      allowedExamples: [
        'Contenus éducatifs sur la santé reproductive présentés de façon scientifique et non explicite.',
        'Œuvres d’art classiques, sports nautiques ou mode vestimentaire appropriée dans un cadre public.',
      ],
      prohibitedExamples: [
        'Vidéos ou images de nudité explicite, scènes sexuelles ou contenus audio/texte érotiques explicites.',
        'Promotion de services d’escorte sexuelle dans la biographie, les légendes ou la messagerie privée.',
      ],
    },
    {
      id: 'child-safety',
      number: '04',
      title: 'Protection de l’Enfance et Sécurité des Utilisateurs',
      subtitle: 'Politique de tolérance zéro pour la protection des mineurs.',
      summary:
        'JivLaw applique une tolérance zéro envers toute forme d’exploitation des mineurs, matériel d’abus sexuel sur mineurs (CSAE/CSAM), sollicitation malveillante (grooming) ou mise en danger d’enfants.',
      details: [
        'Tout contenu impliquant la sexualisation de mineurs (images, animations, textes ou liens) est immédiatement supprimé et signalé aux autorités compétentes.',
        'Il est strictement interdit de contacter des mineurs pour les manipuler, les faire chanter ou demander du contenu privé.',
        'Les mineurs ne doivent pas apparaître dans des contenus présentant un danger physique, des substances illicites ou une exploitation commerciale.',
      ],
      allowedExamples: [
        'Contenus familiaux, activités d’apprentissage et talents artistiques ou musicaux sûrs sous supervision parentale.',
        'Sensibilisation à la sécurité numérique pour parents et adolescents contre la cybercriminalité.',
      ],
      prohibitedExamples: [
        'Tout matériel d’exploitation d’enfants, remarques sexuelles envers des mineurs ou tentatives de grooming.',
        'Filmer des mineurs réalisant des cascades dangereuses pour obtenir des vues ou des cadeaux.',
      ],
    },
    {
      id: 'hate-speech',
      number: '05',
      title: 'Discours de Haine et Discrimination',
      subtitle: 'Respect de la diversité ethnique, religieuse, culturelle et de genre.',
      summary:
        'Nous ne tolérons aucun discours de haine portant atteinte à la dignité humaine, propageant des stéréotypes nuisibles ou incitant à la violence contre des personnes ou groupes protégés.',
      details: [
        'Les caractéristiques protégées comprennent l’origine ethnique, la race, la religion, les croyances, la nationalité, le genre, le handicap, l’âge et l’état de santé.',
        'Les insultes, la déshumanisation, le négationnisme et les symboles d’organisations haineuses ou extrémistes sont interdits.',
      ],
      allowedExamples: [
        'Discussions historiques équilibrées, dialogue interculturel et éducation pacifique aux droits humains.',
        'Œuvres artistiques ou reportages documentant la lutte contre les discriminations sans promouvoir la haine.',
      ],
      prohibitedExamples: [
        'Désigner des groupes ethniques ou religieux par des termes dégradants ou les assimiler à un danger social.',
        'Inciter à l’exclusion, l’expulsion ou la violence envers des personnes handicapées ou des minorités.',
      ],
    },
    {
      id: 'fraud-spam-illegal',
      number: '06',
      title: 'Fraude, Spam et Activités Illégales',
      subtitle: 'Protection contre la criminalité financière, le phishing et la manipulation.',
      summary:
        'JivLaw interdit les escroqueries financières, liens d’hameçonnage, jeux d’argent illégaux, ventes illicites, spam automatisé et manipulation artificielle des métriques.',
      details: [
        'Les transactions sur Jivlo Market, le portefeuille de Pièces et les cadeaux doivent utiliser les outils officiels honnêtement.',
        'L’usage de bots, scripts automatiques ou comptes multiples pour gonfler vues, mentions J’aime ou abonnés est interdit.',
        'La promotion de jeux d’argent illégaux, stupéfiants, armes illégales ou services de piratage est strictement prohibée.',
      ],
      allowedExamples: [
        'Promouvoir des PME, créations numériques ou services légaux sur Jivlo Market avec des prix et descriptions honnêtes.',
        'Partager raisonnablement son portfolio ou sa boutique officielle sans envoi massif de spam.',
      ],
      prohibitedExamples: [
        'Envoyer de faux liens « Réclamez des Pièces JivLaw gratuites » pour voler les identifiants.',
        'Promouvoir des sites de paris illégaux, des arnaques financières ou inonder les commentaires.',
      ],
    },
    {
      id: 'copyright-impersonation',
      number: '07',
      title: 'Violation du Droit d’Auteur et Usurpation d’Identité',
      subtitle: 'Respect des œuvres originales et de l’authenticité des comptes.',
      summary:
        'Respectez la propriété intellectuelle d’autrui et n’usurpez jamais l’identité d’une autre personne, personnalité, marque ou membre officiel de JivLaw.',
      details: [
        'Publiez uniquement des vidéos, sons et images créés par vous ou dont vous détenez les droits (y compris via le catalogue officiel et Duet/Stitch).',
        'Un compte ne doit pas utiliser un nom, une photo ou une bio trompeuse laissant croire qu’il appartient officiellement à un tiers ou à JivLaw.',
        'Les comptes parodiques ou de fans doivent indiquer clairement leur statut dans leur biographie.',
      ],
      allowedExamples: [
        'Utiliser Duet, Stitch ou la musique officielle JivLaw en créditant le créateur d’origine.',
        'Comptes de communauté de fans mentionnant clairement « Compte Fan » sur le profil.',
      ],
      prohibitedExamples: [
        'Télécharger la vidéo d’un autre créateur et la republier comme œuvre personnelle après suppression du crédit.',
        'Utiliser le nom « Admin Officiel JivLaw » pour demander des codes OTP ou mots de passe.',
      ],
    },
    {
      id: 'live-and-interaction',
      number: '08',
      title: 'Règles des Diffusions en Direct et Interactions',
      subtitle: 'Normes de sécurité en temps réel via Live, Commentaires et Messagerie.',
      summary:
        'Les directs (Live), commentaires et messages doivent rester des espaces accueillants, sûrs et exempts d’exploitation ou de harcèlement.',
      details: [
        'L’hôte d’un Live est responsable de sa modération, notamment en coupant le micro ou en excluant les spectateurs abusifs.',
        'Il est interdit de diffuser en direct au volant ou lors d’activités mettant en danger votre sécurité ou celle d’autrui.',
        'Il est interdit de promettre de fausses récompenses ou d’exercer une pression émotionnelle pour obtenir des Pièces ou Cadeaux.',
      ],
      allowedExamples: [
        'Sessions Q&R avec créateurs, concerts acoustiques, discussions communautaires ou ateliers cuisine en direct.',
        'Hôtes utilisant les outils de modération pour préserver un chat respectueux.',
      ],
      prohibitedExamples: [
        'Organiser un Live trompeur du type « Envoyez des cadeaux pour participer à un faux tirage au sort ».',
        'Envoyer du spam répété ou du harcèlement dans la messagerie d’utilisateurs refusant le contact.',
      ],
    },
    {
      id: 'how-to-report',
      number: '09',
      title: 'Comment Signaler Vidéos, Commentaires et Comptes',
      subtitle: 'Des gestes rapides pour garder la communauté JivLaw sûre et fiable.',
      summary:
        'Chaque utilisateur peut signaler confidentiellement un contenu ou comportement contraire aux règles depuis l’application. L’identité du signalant reste strictement privée.',
      details: [
        'Signaler une vidéo : Depuis le fil ou le lecteur, touchez Partager / Plus d’options, choisissez l’icône Signaler (Drapeau), indiquez le motif et envoyez.',
        'Signaler un commentaire : Ouvrez les commentaires de la vidéo et sélectionnez Signaler sur le commentaire concerné.',
        'Signaler ou bloquer un compte : Accédez au profil de l’utilisateur puis touchez Signaler (Drapeau) ou Bloquer pour stopper immédiatement toute interaction.',
      ],
      allowedExamples: [
        'Signaler des vidéos de phishing ou des commentaires haineux en choisissant la catégorie adaptée.',
        'Utiliser Bloquer dans le Profil ou les Paramètres pour arrêter immédiatement les messages indésirables.',
      ],
      prohibitedExamples: [
        'Détourner le système de signalement via des signalements abusifs en masse contre des créateurs concurrents.',
      ],
    },
    {
      id: 'moderation-and-appeals',
      number: '10',
      title: 'Système de Modération, Examen et Appels',
      subtitle: 'Application transparente reposant sur une sécurité à plusieurs niveaux et une révision humaine.',
      summary:
        'JivLaw déploie une architecture de sécurité à trois niveaux combinant détection automatique préventive, modérateurs humains pour le contexte et audit des politiques.',
      details: [
        'Les systèmes automatisés signalent les spams, hameçonnages ou risques potentiels, mais toute sanction permanente requiert une vérification humaine consignée dans le journal d’audit.',
        'Chaque signalement est examiné objectivement selon les preuves, le contexte éducatif ou journalistique et l’historique du compte.',
        'Droit d’appel : Si un contenu est retiré ou un compte restreint par erreur, vous pouvez demander un réexamen (appel) via le Centre d’aide.',
      ],
      allowedExamples: [
        'Soumettre un appel courtois précisant que la vidéo relève de la prévention sécurité ou du journalisme factuel.',
      ],
      prohibitedExamples: [
        'Créer sans cesse de nouveaux comptes pour contourner un examen ou une sanction active.',
      ],
    },
    {
      id: 'enforcement-sanctions',
      number: '11',
      title: 'Avertissements, Restrictions, Suspensions et Suppression',
      subtitle: 'Des sanctions justes, mesurées, proportionnées et cohérentes.',
      summary:
        'Chaque infraction est traitée avec équité selon sa gravité et les antécédents du compte, allant d’un rappel éducatif à la suppression définitive.',
      details: [
        'Niveau 1 — Avertissement Officiel & Retrait de Contenu : Pour une première infraction mineure ; le contenu est masqué ou supprimé avec notification explicative.',
        'Niveau 2 — Restriction Temporaire de Fonctionnalités : Limitation temporaire de publication, Live, commentaires ou messagerie (ex. 24 h à 7 jours).',
        'Niveau 3 — Suspension Temporaire du Compte : Désactivation temporaire en cas de récidive après avertissements.',
        'Niveau 4 — Suppression Définitive du Compte : Appliquée immédiatement pour les fautes très graves (CSAE, menaces réelles de violence, fraude organisée) ou récidives graves.',
      ],
      allowedExamples: [
        'Un utilisateur ayant reçu un premier avertissement adapte ses publications suivantes et continue à créer normalement.',
      ],
      prohibitedExamples: [
        'Ignorer plusieurs avertissements officiels et répéter des publications de spam, haine ou fraude.',
      ],
    },
  ],
};
