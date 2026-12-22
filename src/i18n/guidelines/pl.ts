import type { CommunityGuidelinesTranslation } from '../types';

export const communityGuidelinesPl: CommunityGuidelinesTranslation = {
  heroBadge: 'Globalne standardy bezpieczeństwa społeczności',
  heroOfficialUpdate: 'Oficjalna polityka JivLaw',
  heroTitle: 'Zasady społeczności JivLaw',
  heroDescription:
    'Niniejsze zasady zapewniają, że JivLaw pozostaje bezpieczną, otwartą i kreatywną przestrzenią szanującą prawo oraz prawa każdego użytkownika. Wszystkie reguły są egzekwowane sprawiedliwie, przejrzyście i konsekwentnie wobec wszystkich twórców i widzów.',
  menuDesc: 'Zasady bezpieczeństwa treści, zgłaszania, moderacji i sankcji',
  searchPlaceholder: 'Szukaj tematów zasad (np. prawa autorskie, transmisja LIVE, odwołania, spam)...',
  searchAria: 'Szukaj tematów Zasad społeczności',
  clearSearchAria: 'Wyczyść wyszukiwanie',
  quickNavHeading: 'Szybka nawigacja ({count} kategorii)',
  emptySearchTitle: 'Nie znaleziono pasujących tematów',
  emptySearchHint:
    'Spróbuj innego słowa kluczowego, np. „przemoc”, „prawa autorskie”, „zgłoś” lub „sankcje”.',
  showAllCategoriesBtn: 'Pokaż wszystkie kategorie',
  sectionPrefix: 'SEKCJA',
  allowedExamplesTitle: 'Dozwolone przykłady',
  prohibitedExamplesTitle: 'Zabronione naruszenia',
  footerCommitment:
    'Korzystając z usług JivLaw, wszyscy użytkownicy zobowiązują się do przestrzegania etyki społeczności, szanowania innych twórców oraz stosowania się do obowiązującego prawa.',
  backToTopBtn: 'Wróć na górę',
  defaultBackLabel: 'Wstecz',
  backToProfileBtn: 'Wróć do profilu',
  backToSettingsBtn: 'Wróć do ustawień',
  sections: [
    {
      id: 'allowed-vs-prohibited',
      number: '01',
      title: 'Dozwolone i zabronione treści',
      subtitle: 'Podstawowe standardy kreatywności, bezpieczeństwa publicznego i integralności społeczności JivLaw.',
      summary:
        'JivLaw wspiera autentyczną, pouczającą, rozrywkową i pełną szacunku ekspresję twórczą. Publikowane treści nie mogą nigdy zagrażać bezpieczeństwu fizycznemu, dobrostanowi psychicznemu ani bezpieczeństwu prawnemu innych osób.',
      details: [
        'Treści edukacyjne, sztuka, muzyka, komedia, filmy kulinarne, codzienne vlogi, sport oraz recenzje produktów są mile widziane, o ile są zgodne z obowiązującym prawem.',
        'Treści promujące samookaleczenia, groźną dla życia dezinformację medyczną lub kryzysową albo nielegalne towary zostaną usunięte.',
      ],
      allowedExamples: [
        'Kreatywne poradniki, edukacja cyfrowa, występy taneczne lub relacje z lokalnych wydarzeń społecznościowych.',
        'Rozrywka i bezpieczne wyzwania, które nie powodują obrażeń ani zniszczeń mienia publicznego.',
      ],
      prohibitedExamples: [
        'Niebezpieczne wyzwania (gry w duszenie, brawurowa jazda lub zabawa ogniem w miejscach zagrożonych).',
        'Fałszywe obietnice medycznego uzdrowienia zniechęcające do pomocy w nagłych wypadkach lub szerzenie fałszywych alarmów o katastrofach.',
      ],
    },
    {
      id: 'harassment-violence',
      number: '02',
      title: 'Nękanie, znęcanie się, groźby i przemoc',
      subtitle: 'Ochrona godności ludzkiej i bezpieczeństwa osobistego.',
      summary:
        'JivLaw surowo zabrania wszelkich form znęcania się, celowego nękania, zastraszania, doxxingu, wymuszeń oraz pochwalania przemocy lub samookaleczeń.',
      details: [
        'Nie atakuj wielokrotnie osób prywatnych ani innych twórców poprzez filmy, obraźliwe Duety/Stitche, komentarze czy wiadomości prywatne.',
        'Udostępnianie wrażliwych danych osobowych bez zgody (adres zamieszkania, numery dokumentów, dane bankowe lub prywatne numery telefonów) jest poważnym naruszeniem.',
        'Treści przedstawiające skrajną przemoc, okrucieństwo wobec zwierząt lub zachęcanie do samobójstwa są surowo zabronione.',
      ],
      allowedExamples: [
        'Konstruktywna krytyka dzieł publicznych, polityki lub spraw społecznych bez ataków personalnych i gróźb.',
        'Kampanie świadomości zdrowia psychicznego oraz wsparcie dla osób doświadczających nękania.',
      ],
      prohibitedExamples: [
        'Grożenie czyjemuś bezpieczeństwu fizycznemu w komentarzach lub podżeganie obserwujących do nękania konta ofiary.',
        'Ujawnianie adresu zamieszkania lub prywatnego numeru telefonu innego użytkownika bez zgody (doxxing).',
      ],
    },
    {
      id: 'sexual-content',
      number: '03',
      title: 'Pornografia i zabronione treści seksualne',
      subtitle: 'Utrzymanie JivLaw bezpiecznym i odpowiednim dla szerokiej publiczności.',
      summary:
        'Wyraźna pornografia, akty seksualne, treści fetyszystyczne, usługi prostytucji oraz niekonsensualne materiały intymne (w tym falsyfikaty AI/deepfake) są na JivLaw surowo zakazane.',
      details: [
        'Wyraźna nagość i przedstawianie aktów seksualnych są zabronione w filmach, zdjęciach profilowych, okładkach wideo oraz transmisjach na żywo.',
        'Zakaz obejmuje również zachęty lub linki do płatnych usług seksualnych oraz wyraźnych treści stron trzecich.',
        'Rozpowszechnianie intymnych zdjęć lub filmów bez zgody skutkuje natychmiastowym trwałym usunięciem konta.',
      ],
      allowedExamples: [
        'Naukowe i niedosłowne materiały edukacyjne dotyczące zdrowia reprodukcyjnego.',
        'Dokumentacja klasycznych sztuk pięknych, sportów wodnych lub stosownej mody w kontekście publicznym.',
      ],
      prohibitedExamples: [
        'Filmy lub obrazy przedstawiające wyraźną nagość, sceny seksualne albo dosłowne treści erotyczne audio/tekstowe.',
        'Promowanie usług towarzyskich w opisach profilu, podpisach lub wiadomościach bezpośrednich (Skrzynka).',
      ],
    },
    {
      id: 'child-safety',
      number: '04',
      title: 'Ochrona dzieci i bezpieczeństwo użytkowników',
      subtitle: 'Polityka zerowej tolerancji chroniąca małoletnich.',
      summary:
        'JivLaw stosuje rygorystyczną politykę zerowej tolerancji wobec wszelkich form wykorzystywania dzieci, materiałów przedstawiających seksualne wykorzystywanie dzieci (CSAE/CSAM), groomingu lub treści zagrażających małoletnim.',
      details: [
        'Wszelkie materiały seksualizujące małoletnich — w tym obrazy, animacje, teksty lub linki — są natychmiast usuwane i zgłaszane organom ścigania.',
        'Kontaktowanie się z małoletnimi w celu nakłaniania, zmuszania, szantażowania lub żądania prywatnych materiałów jest surowo zabronione.',
        'Dzieci i nastolatkowie nie mogą być ukazywani w treściach pokazujących zagrożenie fizyczne, zażywanie nielegalnych substancji czy wyzysk komercyjny.',
      ],
      allowedExamples: [
        'Treści rodzinne, zajęcia edukacyjne oraz bezpieczne występy artystyczne lub muzyczne młodzieży pod opieką rodziców.',
        'Edukacja dotycząca bezpieczeństwa cyfrowego dla rodziców i młodzieży w celu zapobiegania cyberprzestępczości.',
      ],
      prohibitedExamples: [
        'Jakiekolwiek materiały wykorzystywania dzieci, uwagi o podtekście seksualnym wobec małoletnich lub próby groomingu w Skrzynce.',
        'Nagrywanie małoletnich wykonujących skrajnie ryzykowne wyczyny dla wyświetleń lub prezentów.',
      ],
    },
    {
      id: 'hate-speech',
      number: '05',
      title: 'Mowa nienawiści i dyskryminacja',
      subtitle: 'Poszanowanie różnorodności pochodzenia, religii, rasy, płci i tożsamości.',
      summary:
        'Nie tolerujemy mowy nienawiści, która uwłacza godności ludzkiej, utrwala szkodliwe stereotypy lub podżega do przemocy wobec osób lub grup ze względu na cechy chronione.',
      details: [
        'Cechy chronione obejmują pochodzenie etniczne, rasę, religię, przekonania, narodowość, płeć, niepełnosprawność fizyczną lub psychiczną, wiek oraz stan zdrowia.',
        'Obelgi, odczłowieczanie, zaprzeczanie zbrodniom przeciwko ludzkości oraz symbole grup nienawiści i ekstremistycznych są zabronione.',
      ],
      allowedExamples: [
        'Wyważone dyskusje historyczne, dialog międzykulturowy lub pokojowa edukacja o prawach człowieka.',
        'Dzieła sztuki lub dziennikarstwo dokumentujące walkę z dyskryminacją bez szerzenia nienawiści.',
      ],
      prohibitedExamples: [
        'Określanie grup etnicznych lub religijnych obraźliwymi epitetami lub utożsamianie ich z zagrożeniem społecznym.',
        'Podżeganie do wykluczenia, wypędzenia lub przemocy wobec osób z niepełnosprawnościami lub mniejszości.',
      ],
    },
    {
      id: 'fraud-spam-illegal',
      number: '06',
      title: 'Oszustwa, spam i nielegalna działalność',
      subtitle: 'Ochrona użytkowników przed przestępczością finansową, phishingiem i manipulacją platformą.',
      summary:
        'JivLaw zabrania oszustw finansowych, linków phishingowych, nielegalnego hazardu, handlu zakazanymi towarami, zautomatyzowanego spamu oraz sztucznego zawyżania zaangażowania.',
      details: [
        'Transakcje na Jivlo Market, operacje w portfelu monet oraz prezenty dla twórców muszą przebiegać uczciwie przez oficjalne funkcje aplikacji.',
        'Używanie botów, automatycznych skryptów lub wielu kont do manipulowania wyświetleniami, polubieniami, komentarzami czy obserwacjami jest zabronione.',
        'Promowanie nielegalnego hazardu online, narkotyków, nielegalnej broni czy usług hakerskich jest surowo zakazane.',
      ],
      allowedExamples: [
        'Promowanie małych firm, twórczości cyfrowej lub legalnych usług na Jivlo Market z rzetelnymi cenami i opisami.',
        'Rozsądne udostępnianie własnego oficjalnego portfolio lub linku do sklepu bez masowego spamu.',
      ],
      prohibitedExamples: [
        'Wysyłanie fałszywych linków obiecujących „Darmowe monety JivLaw” w celu kradzieży danych logowania.',
        'Promowanie stron hazardowych, oszustw obiecujących szybkie pomnożenie pieniędzy lub masowe zasypywanie komentarzy.',
      ],
    },
    {
      id: 'copyright-impersonation',
      number: '07',
      title: 'Naruszenie praw autorskich i podszywanie się',
      subtitle: 'Poszanowanie oryginalnych dzieł twórców oraz autentyczności kont.',
      summary:
        'Szanuj prawa własności intelektualnej innych twórców i nigdy nie podszywaj się pod inną osobę, osobę publiczną, markę ani oficjalnego pracownika JivLaw.',
      details: [
        'Przesyłaj wyłącznie filmy, dźwięki i obrazy stworzone samodzielnie lub takie, na których użycie masz zgodę (w tym oficjalny katalog dźwięków JivLaw oraz funkcje Duet/Stitch).',
        'Konta nie mogą używać mylących nazw, zdjęć ani opisów sugerujących, że są oficjalnymi profilami innych podmiotów lub przedstawicieli JivLaw.',
        'Konta parodystyczne lub fanowskie muszą wyraźnie oznaczać swój charakter w opisie, aby nie wprowadzać użytkowników w błąd.',
      ],
      allowedExamples: [
        'Korzystanie z funkcji Duet, Stitch lub oficjalnych dźwięków JivLaw z poszanowaniem pierwotnego twórcy.',
        'Konta społeczności fanów wyraźnie oznaczone w opisie profilu jako „Konto fanowskie”.',
      ],
      prohibitedExamples: [
        'Pobieranie filmu innego twórcy i ponowne przesyłanie go jako własnego dzieła po usunięciu oznaczeń autora.',
        'Używanie nazw takich jak „Oficjalny Admin JivLaw” w celu wyłudzania kodów OTP WhatsApp lub haseł.',
      ],
    },
    {
      id: 'live-and-interaction',
      number: '08',
      title: 'Zasady transmisji na żywo i interakcji',
      subtitle: 'Standardy bezpieczeństwa dla interakcji w czasie rzeczywistym w LIVE, komentarzach i Skrzynce.',
      summary:
        'Transmisje na żywo, sekcje komentarzy i wiadomości w Skrzynce muszą pozostać przyjazną i bezpieczną przestrzenią wolną od wyzysku i nękania.',
      details: [
        'Prowadzący transmisje LIVE odpowiadają za moderację swoich transmisji, w tym wyciszanie lub usuwanie widzów nękających innych lub wysyłających spam.',
        'Prowadzenie transmisji na żywo podczas prowadzenia pojazdu lub wykonywania czynności zagrażających Tobie albo innym jest zabronione.',
        'Obiecywanie fałszywych nagród lub wywieranie presji emocjonalnej na widzów w celu wysyłania Monet/Prezentów jest zabronione.',
      ],
      allowedExamples: [
        'Sesje pytań i odpowiedzi twórców, występy akustyczne, rozmowy społeczności lub pokazy kulinarne na żywo.',
        'Korzystanie przez prowadzących z narzędzi moderacji, aby utrzymać przyjazną atmosferę czatu LIVE.',
      ],
      prohibitedExamples: [
        'Prowadzenie zwodniczej transmisji LIVE w stylu „Wyślij prezenty, aby wziąć udział w fałszywym losowaniu nagrody głównej”.',
        'Wielokrotne wysyłanie spamu lub nękających wiadomości do Skrzynki użytkowników, którzy nie chcą kontaktu.',
      ],
    },
    {
      id: 'how-to-report',
      number: '09',
      title: 'Jak zgłaszać filmy, komentarze i konta',
      subtitle: 'Szybkie kroki pomagające utrzymać społeczność JivLaw bezpieczną i godną zaufania.',
      summary:
        'Każdy użytkownik może poufnie zgłosić naruszające treści lub zachowania bezpośrednio w aplikacji. Tożsamość zgłaszającego nigdy nie jest ujawniana stronie zgłoszonej.',
      details: [
        'Zgłaszanie filmu: W kanale głównym lub odtwarzaczu wideo dotknij przycisku Udostępnij / Więcej opcji, wybierz ikonę Zgłoś (Flaga), wskaż rodzaj naruszenia i wyślij.',
        'Zgłaszanie komentarza: Otwórz panel komentarzy pod filmem i wybierz Zgłoś przy naruszającym komentarzu, aby przekazać go do kolejki moderacji.',
        'Zgłaszanie lub blokowanie konta: Otwórz profil użytkownika i dotknij ikony Zgłoś (Flaga) lub Zablokuj, aby natychmiast zatrzymać wszelkie interakcje.',
      ],
      allowedExamples: [
        'Zgłaszanie filmów phishingowych lub komentarzy z mową nienawiści poprzez wybranie właściwej kategorii naruszenia.',
        'Używanie funkcji Zablokuj w profilu lub ustawieniach, aby natychmiast zablokować wiadomości i dostęp od uciążliwych kont.',
      ],
      prohibitedExamples: [
        'Koordynowanie masowych fałszywych zgłoszeń w celu zablokowania kont konkurencyjnych twórców mimo braku naruszeń.',
      ],
    },
    {
      id: 'moderation-and-appeals',
      number: '10',
      title: 'System moderacji, rozpatrywanie zgłoszeń i odwołania',
      subtitle: 'Przejrzyste egzekwowanie zasad wspierane wielowarstwową ochroną i weryfikacją przez ludzi.',
      summary:
        'JivLaw stosuje trójwarstwową architekturę bezpieczeństwa łączącą automatyczne wczesne wykrywanie, moderatorów oceniających kontekst oraz audyty nadzoru polityki.',
      details: [
        'Systemy automatyczne oznaczają potencjalny spam, phishing lub ryzykowne treści do szybkiej weryfikacji, natomiast trwałe sankcje na kontach zawsze wymagają potwierdzenia zasad i rejestrowanej oceny człowieka.',
        'Każde zgłoszenie użytkownika jest oceniane obiektywnie na podstawie dowodów, kontekstu edukacyjnego/dziennikarskiego oraz historii konta.',
        'Prawo do odwołania: Jeśli Twoje treści zostały usunięte lub konto zostało ograniczone i uważasz, że zaszła pomyłka, możesz poprosić o ponowną weryfikację (odwołanie) w Centrum pomocy, wyjaśniając kontekst.',
      ],
      allowedExamples: [
        'Złożenie uprzejmego odwołania z wyjaśnieniem, że film ma charakter edukacyjny w zakresie bezpieczeństwa lub rzetelnej relacji informacyjnej.',
      ],
      prohibitedExamples: [
        'Wielokrotne tworzenie nowych kont w celu obejścia trwającej weryfikacji lub nałożonej blokady.',
      ],
    },
    {
      id: 'enforcement-sanctions',
      number: '11',
      title: 'Ostrzeżenia, ograniczenia funkcji, zawieszenia i usunięcie konta',
      subtitle: 'Sprawiedliwe, wyważone, proporcjonalne i konsekwentne egzekwowanie.',
      summary:
        'Każde naruszenie jest rozpatrywane sprawiedliwie i konsekwentnie odpowiednio do wagi czynu i historii konta — od pouczenia po trwałe usunięcie.',
      details: [
        'Poziom 1 — Oficjalne ostrzeżenie i usunięcie treści: Przy pierwszym drobnym naruszeniu; treść zostaje ukryta lub usunięta wraz z powiadomieniem wyjaśniającym powód.',
        'Poziom 2 — Tymczasowe ograniczenie funkcji: Czasowe limity przesyłania filmów, transmisji LIVE, komentowania lub czatu (np. od 24 godzin do 7 dni).',
        'Poziom 3 — Tymczasowe zawieszenie konta: Konto zostaje tymczasowo dezaktywowane, gdy naruszenia powtarzają się mimo ostrzeżeń.',
        'Poziom 4 — Trwałe usunięcie konta: Stosowane natychmiast w przypadku poważnych naruszeń (CSAE, realne groźby przemocy, zorganizowane oszustwa) lub powtarzających się ciężkich przewinień.',
      ],
      allowedExamples: [
        'Użytkownik, który otrzymał pierwsze ostrzeżenie, dostosowuje kolejne publikacje i dalej tworzy normalnie.',
      ],
      prohibitedExamples: [
        'Ignorowanie wielu oficjalnych ostrzeżeń i ponowne publikowanie podobnego spamu, mowy nienawiści lub oszustw.',
      ],
    },
  ],
};
