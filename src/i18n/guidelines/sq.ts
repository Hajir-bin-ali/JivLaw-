import type { CommunityGuidelinesTranslation } from '../types';

export const communityGuidelinesSq: CommunityGuidelinesTranslation = {
  heroBadge: 'Standardet Ndërkombëtare të Sigurisë së Komunitetit',
  heroOfficialUpdate: 'Politika Zyrtare e JivLaw',
  heroTitle: 'Udhëzimet e Komunitetit JivLaw',
  heroDescription:
    'Këto udhëzime sigurojnë që JivLaw të mbetet një hapësirë e sigurt, gjithëpërfshirëse dhe krijuese që respekton ligjin dhe të drejtat e çdo përdoruesi. Të gjitha rregullat zbatohen me drejtësi, transparencë dhe vazhdimësi për të gjithë krijuesit dhe shikuesit.',
  menuDesc: 'Rregullat e sigurisë së përmbajtjes, raportimi, moderimi dhe sanksionet e komunitetit',
  searchPlaceholder: 'Kërko tema të politikës (p.sh. e drejta e autorit, LIVE, ankesa, spam)...',
  searchAria: 'Kërko në Udhëzimet e Komunitetit',
  clearSearchAria: 'Pastro kërkimin',
  quickNavHeading: 'Navigim i Shpejtë ({count} kategori)',
  emptySearchTitle: 'Nuk u gjet asnjë temë përputhëse',
  emptySearchHint:
    'Provoni një fjalë kyçe tjetër si «dhunë», «e drejtë autori», «raportim» ose «sanksione».',
  showAllCategoriesBtn: 'Shfaq të gjitha kategoritë',
  sectionPrefix: 'SEKSIONI',
  allowedExamplesTitle: 'Shembuj të Lejuar',
  prohibitedExamplesTitle: 'Shkelje të Ndaluara',
  footerCommitment:
    'Duke përdorur shërbimet e JivLaw, të gjithë përdoruesit pranojnë të respektojnë etikën e komunitetit, bashkëkrijuesit dhe ligjet në fuqi.',
  backToTopBtn: 'Kthehu lart',
  defaultBackLabel: 'Prapa',
  backToProfileBtn: 'Kthehu te Profili',
  backToSettingsBtn: 'Kthehu te Cilësimet',
  sections: [
    {
      id: 'allowed-vs-prohibited',
      number: '01',
      title: 'Përmbajtja e Lejuar dhe e Ndaluar',
      subtitle: 'Standardet bazë për krijimtarinë, sigurinë publike dhe integritetin e komunitetit JivLaw.',
      summary:
        'JivLaw inkurajon shprehjen krijuese autentike, informuese, argëtuese dhe plot respekt. Përmbajtja e publikuar nuk duhet të rrezikojë kurrë sigurinë fizike, mirëqenien psikologjike ose mbrojtjen ligjore të të tjerëve.',
      details: [
        'Përmbajtja edukative, arti, muzika, komedia, videot kulinare, vlogjet e përditshme, sporti dhe vlerësimet e produkteve janë të mirëpritura për sa kohë respektojnë ligjin.',
        'Përmbajtja që promovon vetëdëmtimin, dezinformimin mjekësor të rrezikshëm ose mallrat e paligjshme do të hiqet.',
      ],
      allowedExamples: [
        'Udhëzues krijues, edukim digjital, shfaqje vallëzimi ose mbulim i ngjarjeve lokale të komunitetit.',
        'Argëtim dhe sfida të sigurta që nuk shkaktojnë lëndime apo dëmtime të pronës publike.',
      ],
      prohibitedExamples: [
        'Sfida të rrezikshme (lojëra mbytjeje, ngasje e pakujdesshme ose lojë me zjarr në zona me rrezik).',
        'Pretendime të rreme për kura mjekësore që dekurajojnë kujdesin urgjent ose përhapin panik të rremë për fatkeqësi.',
      ],
    },
    {
      id: 'harassment-violence',
      number: '02',
      title: 'Ngacmimi, Bullizmi, Kërcënimet dhe Dhuna',
      subtitle: 'Mbrojtja e dinjitetit njerëzor dhe sigurisë personale.',
      summary:
        'JivLaw ndalon rreptësisht çdo formë bullizmi, ngacmimi të synuar, frikësimi, publikimi të të dhënave private (doxxing), shantazhi dhe lavdërimi të dhunës apo vetëdëmtimit.',
      details: [
        'Mos sulmoni vazhdimisht individë ose krijues të tjerë përmes videove, Duet/Stitch fyese, komenteve ose mesazheve direkte.',
        'Ndarja e të dhënave personale të ndjeshme pa pëlqim (adresa e shtëpisë, numri i identitetit, të dhënat bankare ose numri privat) është shkelje e rëndë.',
        'Përmbajtja që shfaq dhunë ekstreme, mizori ndaj kafshëve ose nxitje për vetëvrasje është rreptësisht e ndaluar.',
      ],
      allowedExamples: [
        'Kritikë konstruktive ndaj veprave publike, politikave ose çështjeve shoqërore pa sulme personale apo kërcënime.',
        'Fushata ndërgjegjësimi për shëndetin mendor dhe mbështetje për të mbijetuarit e bullizmit.',
      ],
      prohibitedExamples: [
        'Kërcënimi i sigurisë fizike të dikujt në komente ose nxitja e ndjekësve për të sulmuar një llogari.',
        'Zbulimi i adresës së shtëpisë ose numrit privat të telefonit të një përdoruesi tjetër pa leje (doxxing).',
      ],
    },
    {
      id: 'sexual-content',
      number: '03',
      title: 'Pornografia dhe Përmbajtja Seksuale e Ndaluar',
      subtitle: 'Mbajtja e JivLaw të sigurt dhe të përshtatshëm për audiencën e gjerë.',
      summary:
        'Pornografia e hapur, aktet seksuale, përmbajtja fetishe, shërbimet e prostitucionit dhe media intime pa pëlqim (përfshirë falsifikimet me AI/deepfake) janë rreptësisht të ndaluara në JivLaw.',
      details: [
        'Lakuriqësia e hapur dhe paraqitja e akteve seksuale janë të ndaluara në video, foto profili, kopertina dhe transmetime LIVE.',
        'Kjo ndalesë përfshin ftesat ose lidhjet drejt shërbimeve seksuale me pagesë dhe përmbajtjes eksplicite të palëve të treta.',
        'Shpërndarja e imazheve ose videove intime pa pëlqim sjell mbyllje të menjëhershme dhe të përhershme të llogarisë.',
      ],
      allowedExamples: [
        'Materiale shkencore dhe jo-eksplicite për edukimin e shëndetit riprodhues.',
        'Dokumentim i artit klasik, sporteve ujore ose modës së përshtatshme në kontekst publik.',
      ],
      prohibitedExamples: [
        'Video ose imazhe me lakuriqësi të hapur, skena seksuale ose audio/tekst eksplicit erotik.',
        'Promovimi i shërbimeve të shoqërimit për të rritur në biografi, përshkrime ose Inbox.',
      ],
    },
    {
      id: 'child-safety',
      number: '04',
      title: 'Mbrojtja e Fëmijëve dhe Siguria e Përdoruesve',
      subtitle: 'Politikë me zero tolerancë për mbrojtjen e të miturve.',
      summary:
        'JivLaw zbaton politikë me zero tolerancë kundër çdo forme shfrytëzimi të fëmijëve, materialit të abuzimit seksual të fëmijëve (CSAE/CSAM), joshjes (grooming) ose përmbajtjes që rrezikon të miturit.',
      details: [
        'Çdo material që përfshin seksualizimin e të miturve — imazhe, animacione, tekst ose lidhje — hiqet menjëherë dhe raportohet tek autoritetet ligjore.',
        'Kontakti me të mitur për të joshur, detyruar, shantazhuar ose kërkuar media private është rreptësisht i ndaluar.',
        'Fëmijët dhe adoleshentët nuk duhet të shfaqen në përmbajtje me rrezik fizik, substanca të paligjshme ose shfrytëzim tregtar.',
      ],
      allowedExamples: [
        'Përmbajtje familjare, aktivitete mësimore dhe talente të sigurta arti ose muzike të të rinjve nën mbikëqyrje prindërore.',
        'Edukim për sigurinë digjitale për prindër dhe adoleshentë.',
      ],
      prohibitedExamples: [
        'Çdo material shfrytëzimi i të miturve, komente me natyrë seksuale ndaj të miturve ose tentativa joshjeje në Inbox.',
        'Filmimi i të miturve duke kryer veprime me rrezik të lartë për shikime ose dhurata.',
      ],
    },
    {
      id: 'hate-speech',
      number: '05',
      title: 'Gjuha e Urrejtjes dhe Diskriminimi',
      subtitle: 'Respektimi i diversitetit etnik, fetar, racor, gjinor dhe shoqëror.',
      summary:
        'Ne nuk tolerojmë gjuhën e urrejtjes që cenon dinjitetin njerëzor, promovon stereotipe të dëmshme ose nxit dhunë ndaj individëve apo grupeve mbi baza të karakteristikave të mbrojtura.',
      details: [
        'Karakteristikat e mbrojtura përfshijnë etninë, racën, fenë, besimet, kombësinë, gjininë, aftësinë e kufizuar fizike ose mendore, moshën dhe gjendjen shëndetësore.',
        'Fyerjet, çnjerëzimi, mohimi i mizorive humanitare dhe simbolet e grupeve të urrejtjes ose ekstremizmit janë të ndaluara.',
      ],
      allowedExamples: [
        'Diskutime historike të balancuara, dialog ndërkulturor ose edukim paqësor për të drejtat e njeriut.',
        'Vepra artistike ose gazetari që dokumentojnë përpjekjet kundër diskriminimit pa nxitur urrejtje.',
      ],
      prohibitedExamples: [
        'Referimi ndaj grupeve etnike ose fetare me etiketime fyese ose barazimi i tyre me kërcënime shoqërore.',
        'Nxitja e përjashtimit, dëbimit ose dhunës ndaj personave me aftësi të kufizuara ose komuniteteve pakicë.',
      ],
    },
    {
      id: 'fraud-spam-illegal',
      number: '06',
      title: 'Mashtrimi, Spam-i dhe Aktivitetet e Paligjshme',
      subtitle: 'Mbrojtja e përdoruesve nga krimi financiar, phishing dhe manipulimi i platformës.',
      summary:
        'JivLaw ndalon mashtrimet financiare, lidhjet phishing, lojërat e fatit të paligjshme, tregtimin e mallrave të ndaluara, spam-in e automatizuar dhe manipulimin artificial të ndërveprimit.',
      details: [
        'Transaksionet në Jivlo Market, aktiviteti i portofolit Coin dhe dhuratat për krijuesit duhet të kryhen me ndershmëri përmes veçorive zyrtare.',
        'Përdorimi i botëve, skripteve të automatizuara ose llogarive të shumta për të manipuluar shikimet, pëlqimet, komentet ose ndjekësit është i ndaluar.',
        'Promovimi i bixhozit të paligjshëm online, narkotikëve, armëve të paligjshme ose shërbimeve të hakimit është rreptësisht i ndaluar.',
      ],
      allowedExamples: [
        'Promovimi i bizneseve të vogla, krijimeve digjitale ose shërbimeve të ligjshme në Jivlo Market me çmime dhe përshkrime të sinqerta.',
        'Ndarja e arsyeshme e portofolit ose dyqanit tuaj zyrtar pa spam masiv.',
      ],
      prohibitedExamples: [
        'Dërgimi i lidhjeve të rreme me pretendimin «Monedha JivLaw Falas» për të vjedhur kredencialet e përdoruesve.',
        'Promovimi i faqeve të bixhozit, skemave mashtruese të investimeve ose mbushja e komenteve me spam.',
      ],
    },
    {
      id: 'copyright-impersonation',
      number: '07',
      title: 'Shkelja e së Drejtës së Autorit dhe Imitimi i Identitetit',
      subtitle: 'Respektimi i veprave origjinale të krijuesve dhe autenticitetit të llogarive.',
      summary:
        'Respektoni të drejtat e pronësisë intelektuale të krijuesve të tjerë dhe mos u shtirni kurrë si një person tjetër, figurë publike, markë ose staf zyrtar i JivLaw.',
      details: [
        'Ngarkoni vetëm video, audio dhe imazhe që i keni krijuar vetë ose për të cilat keni leje përdorimi (përfshirë katalogun zyrtar të tingujve JivLaw dhe Duet/Stitch).',
        'Llogaritë nuk mund të përdorin emra, foto ose biografi mashtruese duke pretenduar se janë profile zyrtare të palëve të treta ose të JivLaw.',
        'Llogaritë parodi ose të fansave duhet ta deklarojnë qartë statusin e tyre në biografi.',
      ],
      allowedExamples: [
        'Përdorimi i Duet, Stitch ose audios zyrtare JivLaw duke i dhënë meritën krijuesit origjinal.',
        'Llogari të komunitetit të fansave të shënuara qartë si «Llogari Fansash» në biografi.',
      ],
      prohibitedExamples: [
        'Shkarkimi i videos së një krijuesi tjetër dhe ringarkimi i saj si vepër juaja pas heqjes së autorësisë.',
        'Përdorimi i emrave si «Admin Zyrtar i JivLaw» për t’u kërkuar përdoruesve kode OTP WhatsApp ose fjalëkalime.',
      ],
    },
    {
      id: 'live-and-interaction',
      number: '08',
      title: 'Rregullat e Transmetimit LIVE dhe Ndërveprimit',
      subtitle: 'Standardet e sigurisë për ndërveprimin në kohë reale në LIVE, Komente dhe Inbox.',
      summary:
        'Transmetimet LIVE, seksionet e komenteve dhe mesazhet në Inbox duhet të mbeten hapësira mikpritëse dhe të sigurta, pa shfrytëzim apo ngacmim.',
      details: [
        'Prezantuesit e LIVE janë përgjegjës për moderimin e transmetimit të tyre, duke përfshirë heshtjen ose largimin e shikuesve që ngacmojnë të tjerët ose bëjnë spam.',
        'Ndalohet transmetimi LIVE gjatë drejtimit të automjetit ose gjatë aktiviteteve që rrezikojnë veten apo të tjerët.',
        'Ndalohet premtimi i shpërblimeve të rreme ose ushtrimi i presionit emocional ndaj shikuesve për të dërguar Monedha/Dhurata.',
      ],
      allowedExamples: [
        'Sesione pyetje-përgjigje me krijuesit, performanca muzikore akustike, biseda komunitare ose gatim drejtpërdrejt.',
        'Përdorimi i mjeteve të moderimit nga prezantuesi për ta mbajtur bisedën LIVE të këndshme.',
      ],
      prohibitedExamples: [
        'Zhvillimi i një transmetimi mashtrues LIVE si «Dërgoni dhurata për të hyrë në një short të rremë me çmim të madh».',
        'Dërgimi i vazhdueshëm i spam-it ose ngacmimit në Inbox-in e përdoruesve që nuk duan të ndërveprojnë.',
      ],
    },
    {
      id: 'how-to-report',
      number: '09',
      title: 'Si të Raportoni Video, Komente dhe Llogari',
      subtitle: 'Hapa të shpejtë për ta mbajtur komunitetin JivLaw të sigurt dhe të besueshëm.',
      summary:
        'Çdo përdorues mund të raportojë në mënyrë konfidenciale përmbajtje ose sjellje shkelëse direkt brenda aplikacionit. Identiteti i raportuesit nuk i zbulohet kurrë palës së raportuar.',
      details: [
        'Raportimi i një Videoje: Në Feed ose luajtësin e videos, prekni Ndaj / Më shumë opsione, zgjidhni ikonën Raporto (Flamur), përcaktoni llojin e shkeljes dhe dërgojeni.',
        'Raportimi i një Komenti: Hapni panelin e komenteve dhe zgjidhni Raporto te komenti shkelës për ta vendosur në radhën e shqyrtimit të moderimit.',
        'Raportimi ose Bllokimi i një Llogarie: Hapni Profilin e përdoruesit, pastaj prekni Raporto ose Blloko për të ndaluar menjëherë çdo ndërveprim.',
      ],
      allowedExamples: [
        'Raportimi i videove mashtruese phishing ose komenteve me gjuhë urrejtjeje duke zgjedhur kategorinë përkatëse.',
        'Përdorimi i Bllokimit në Profil ose Cilësime për të ndaluar menjëherë mesazhet nga llogaritë shqetësuese.',
      ],
      prohibitedExamples: [
        'Koordinimi i raportimeve masive të rreme për të mbyllur llogaritë e krijuesve konkurrentë pa asnjë shkelje.',
      ],
    },
    {
      id: 'moderation-and-appeals',
      number: '10',
      title: 'Sistemi i Moderimit, Shqyrtimi i Raportimeve dhe Ankimimet',
      subtitle: 'Zbatim transparent i mbështetur nga siguri me shtresa dhe shqyrtim njerëzor.',
      summary:
        'JivLaw përdor një arkitekturë sigurie me tre shtresa që kombinon zbulimin e automatizuar për parandalim të hershëm, moderatorë njerëzorë për vlerësimin e kontekstit dhe auditime të mbikëqyrjes së politikave.',
      details: [
        'Sistemet e automatizuara sinjalizojnë spam-in, phishing-un ose përmbajtjen e rrezikshme për kontroll të shpejtë, ndërsa sanksionet e përhershme kërkojnë gjithmonë verifikim të politikave dhe shqyrtim njerëzor të regjistruar në ditarin e auditimit.',
        'Çdo raportim shqyrtohet objektivisht bazuar në prova, kontekst edukativ/gazetaresk dhe historikun e llogarisë.',
        'E drejta e Ankimit: Nëse përmbajtja juaj hiqet ose llogaria kufizohet dhe besoni se ka ndodhur një gabim, mund të kërkoni rishikim (ankim) përmes Qendrës së Ndihmës.',
      ],
      allowedExamples: [
        'Dërgimi i një ankese të sjellshme që shpjegon se videoja paraqet edukim për sigurinë ose raportim faktik lajmesh.',
      ],
      prohibitedExamples: [
        'Krijimi i përsëritur i llogarive të reja për t’iu shmangur një shqyrtimi ose sanksioni aktiv.',
      ],
    },
    {
      id: 'enforcement-sanctions',
      number: '11',
      title: 'Paralajmërime, Kufizime Veçorish, Pezullime dhe Mbyllje Llogarie',
      subtitle: 'Zbatim i drejtë, i matur, proporcional dhe i vazhdueshëm.',
      summary:
        'Çdo shkelje trajtohet me drejtësi dhe vazhdimësi sipas rëndësisë dhe historikut të llogarisë, nga edukimi deri te heqja e përhershme.',
      details: [
        'Niveli 1 — Paralajmërim Zyrtar & Heqje Përmbajtjeje: Lëshohet për një shkelje të parë të lehtë; përmbajtja hiqet me një njoftim shpjegues.',
        'Niveli 2 — Kufizim i Përkohshëm i Veçorive: Kufizime të përkohshme në ngarkimin e videove, transmetim LIVE, komente ose biseda (p.sh. 24 orë deri në 7 ditë).',
        'Niveli 3 — Pezullim i Përkohshëm i Llogarisë: Llogaria çaktivizohet përkohësisht kur shkeljet vazhdojnë pas paralajmërimeve.',
        'Niveli 4 — Mbyllje e Përhershme e Llogarisë: Zbatohet menjëherë për shkelje të rënda (CSAE, kërcënime reale dhune, mashtrim i organizuar) ose shkelje të rënda të përsëritura.',
      ],
      allowedExamples: [
        'Një përdorues që merr një paralajmërim fillestar përshtat ngarkimet e ardhshme dhe vazhdon krijimtarinë normalisht.',
      ],
      prohibitedExamples: [
        'Injorimi i paralajmërimeve të shumta zyrtare dhe përsëritja e spam-it, gjuhës së urrejtjes ose mashtrimeve.',
      ],
    },
  ],
};
