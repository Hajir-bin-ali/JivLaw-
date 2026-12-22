import type { CommunityGuidelinesTranslation } from '../types';

export const communityGuidelinesFil: CommunityGuidelinesTranslation = {
  heroBadge: 'Pandaigdigang Pamantayan sa Kaligtasan ng Komunidad',
  heroOfficialUpdate: 'Opisyal na Patakaran ng JivLaw',
  heroTitle: 'Mga Alituntunin ng Komunidad ng JivLaw',
  heroDescription:
    'Pinananatili ng mga alituntuning ito ang JivLaw bilang isang ligtas, bukas sa lahat, at malikhaing espasyo na gumagalang sa batas at karapatan ng bawat gumagamit. Ang lahat ng patakaran ay ipinatutupad nang patas, malinaw, at pare-pareho para sa lahat ng tagalikha at manonood.',
  menuDesc: 'Mga panuntunan sa kaligtasan ng nilalaman, pag-uulat, moderasyon, at parusa sa komunidad',
  searchPlaceholder: 'Maghanap ng paksa ng patakaran (hal. karapatang-ari, live stream, apela, spam)...',
  searchAria: 'Maghanap ng mga paksa sa Mga Alituntunin ng Komunidad',
  clearSearchAria: 'Burahin ang paghahanap',
  quickNavHeading: 'Mabilisang Nabigasyon ({count} Kategorya)',
  emptySearchTitle: 'Walang nahanap na tugmang paksa',
  emptySearchHint:
    'Subukan ang ibang keyword tulad ng "karahasan", "karapatang-ari", "ulat", o "parusa".',
  showAllCategoriesBtn: 'Ipakita ang Lahat ng Kategorya',
  sectionPrefix: 'SEKSYON',
  allowedExamplesTitle: 'Mga Pinapayagang Halimbawa',
  prohibitedExamplesTitle: 'Mga Ipinagbabawal na Paglabag',
  footerCommitment:
    'Sa paggamit ng mga serbisyo ng JivLaw, sumasang-ayon ang lahat ng gumagamit na itaguyod ang etika ng komunidad, igalang ang kapwa tagalikha, at sumunod sa mga umiiral na batas.',
  backToTopBtn: 'Bumalik sa Itaas',
  defaultBackLabel: 'Bumalik',
  backToProfileBtn: 'Bumalik sa Profile',
  backToSettingsBtn: 'Bumalik sa Mga Setting',
  sections: [
    {
      id: 'allowed-vs-prohibited',
      number: '01',
      title: 'Pinapayagan at Ipinagbabawal na Nilalaman',
      subtitle: 'Pangunahing pamantayan para sa pagkamalikhain, kaligtasan ng publiko, at integridad ng komunidad ng JivLaw.',
      summary:
        'Hinihikayat ng JivLaw ang tunay, makabuluhan, nakakaaliw, at magalang na pagpapahayag ng pagkamalikhain. Hindi kailanman dapat magdulot ng panganib ang inilathalang nilalaman sa pisikal na kaligtasan, kalusugang pangkaisipan, o legal na seguridad ng iba.',
      details: [
        'Tinatanggap ang nilalamang pang-edukasyon, sining, musika, komedya, pagluluto, pang-araw-araw na vlog, palakasan, at pagsusuri ng produkto hangga’t sumusunod ito sa batas.',
        'Aalisin ang nilalamang nagtataguyod ng pananakit sa sarili, mapanganib na maling impormasyong medikal o pang-emerhensiya, o ilegal na mga kalakal.',
      ],
      allowedExamples: [
        'Mga malikhaing tutorial, edukasyon sa digital literacy, pagtatanghal ng sayaw, o pagbabalita sa lokal na kaganapan ng komunidad.',
        'Libangan at ligtas na mga hamon na hindi nagdudulot ng pinsala o pagkasira sa ari-arian ng publiko.',
      ],
      prohibitedExamples: [
        'Mga mapanganib na hamon (pagpigil sa paghinga, walang-ingat na pagmamaneho, o paglalaro ng apoy sa delikadong lugar).',
        'Mga pekeng pangako ng lunas na pumipigil sa agarang pagpapagamot o pagpapakalat ng maling balita tungkol sa sakuna.',
      ],
    },
    {
      id: 'harassment-violence',
      number: '02',
      title: 'Panliligalig, Pambubulas, Banta, at Karahasan',
      subtitle: 'Pagprotekta sa dignidad ng tao at personal na kaligtasan.',
      summary:
        'Mahigpit na ipinagbabawal ng JivLaw ang lahat ng uri ng pambubulas, nakatarget na panliligalig, pananakot, doxxing, pangingikil, at pagpaparangal sa karahasan o pananakit sa sarili.',
      details: [
        'Huwag paulit-ulit na atakihin ang mga indibidwal o kapwa tagalikha sa pamamagitan ng mga video, mapang-insultong Duet/Stitch, komento, o direktang mensahe.',
        'Ang pagbabahagi ng sensitibong personal na impormasyon nang walang pahintulot (tirahan, numero ng ID, detalye ng bangko, o pribadong numero ng telepono) ay malubhang paglabag.',
        'Mahigpit na ipinagbabawal ang nilalamang nagpapakita ng matinding karahasan, kalupitan sa hayop, o panghihikayat na magpakamatay.',
      ],
      allowedExamples: [
        'Nakabubuong kritisismo sa mga pampublikong gawa, patakaran, o isyung panlipunan nang walang personal na pag-atake o banta.',
        'Mga kampanya para sa kamalayan sa kalusugang pangkaisipan at suporta sa pagbangon para sa mga nakaligtas sa pambubulas.',
      ],
      prohibitedExamples: [
        'Pagbabanta sa pisikal na kaligtasan ng iba sa mga komento o pag-uudyok sa mga tagasunod na guluhin ang account ng biktima.',
        'Paglalantad ng tirahan o pribadong numero ng telepono ng ibang gumagamit nang walang pahintulot (doxxing).',
      ],
    },
    {
      id: 'sexual-content',
      number: '03',
      title: 'Pornograpiya at Ipinagbabawal na Sekswal na Nilalaman',
      subtitle: 'Pagpapanatili ng JivLaw na ligtas at angkop para sa pangkalahatang manonood.',
      summary:
        'Mahigpit na ipinagbabawal sa JivLaw ang tahasang pornograpiya, mga gawaing sekswal, nilalamang sekswal na fetish, serbisyong prostitusyon, at matalik na media na walang pahintulot (kabilang ang mga pekeng AI/deepfake).',
      details: [
        'Ipinagbabawal ang tahasang kahubaran at pagpapakita ng mga gawaing sekswal sa mga video, larawan sa profile, pabalat ng video, at live stream.',
        'Kasama sa pagbabawal na ito ang panghihikayat o mga link patungo sa bayad na serbisyong sekswal at tahasang nilalaman ng ikatlong partido.',
        'Ang pagpapakalat ng matalik na larawan o video nang walang pahintulot ay magreresulta sa agarang permanenteng pag-alis ng account.',
      ],
      allowedExamples: [
        'Siyentipiko at hindi tahasang materyales sa edukasyon ng kalusugang reproduktibo.',
        'Dokumentasyon ng klasikong sining, palakasan sa tubig, o angkop na nilalamang pangkagandahan sa pampublikong konteksto.',
      ],
      prohibitedExamples: [
        'Mga video o larawan ng tahasang kahubaran, mga eksenang sekswal, o tahasang erotikong audio/teksto.',
        'Pag-aalok ng serbisyong escort sa bio ng profile, caption, o direktang mensahe (Inbox).',
      ],
    },
    {
      id: 'child-safety',
      number: '04',
      title: 'Proteksyon sa Bata at Kaligtasan ng Gumagamit',
      subtitle: 'Patakarang zero-tolerance upang maprotektahan ang mga menor de edad.',
      summary:
        'Ipinatutupad ng JivLaw ang mahigpit na patakarang zero-tolerance laban sa anumang uri ng pagsasamantala sa bata, materyal ng sekswal na pang-aabuso sa bata (CSAE/CSAM), grooming, o nilalamang naglalagay sa panganib sa mga menor de edad.',
      details: [
        'Anumang materyal na may kinalaman sa sekswalisasyon ng mga menor de edad—kabilang ang mga larawan, animasyon, teksto, o link—ay agad na inaalis at iniuulat sa mga kinauukulang awtoridad.',
        'Mahigpit na ipinagbabawal ang pakikipag-ugnayan sa mga menor de edad upang mang-akit, mamilit, mangikil, o humingi ng pribadong media.',
        'Hindi dapat ipakita ang mga bata at kabataan sa nilalamang may pisikal na panganib, paggamit ng ilegal na droga, o komersyal na pagsasamantala.',
      ],
      allowedExamples: [
        'Nilalamang pampamilya, mga aktibidad sa pag-aaral, at ligtas na talento ng kabataan sa sining o musika na may gabay ng magulang.',
        'Edukasyon sa digital na kaligtasan para sa mga magulang at kabataan upang maiwasan ang cybercrime.',
      ],
      prohibitedExamples: [
        'Anumang materyal ng pagsasamantala sa bata, malaswang pananalita sa mga menor de edad, o pagtatangkang grooming sa Inbox.',
        'Pag-record ng mga menor de edad na gumagawa ng mapanganib na stunt para lamang sa mga view o regalo.',
      ],
    },
    {
      id: 'hate-speech',
      number: '05',
      title: 'Mapoot na Pananalita at Diskriminasyon',
      subtitle: 'Paggalang sa pagkakaiba-iba ng etnisidad, relihiyon, lahi, kasarian, at pinagmulan.',
      summary:
        'Hindi namin pinahihintulutan ang mapoot na pananalitang yumuyurak sa dignidad ng tao, nagtataguyod ng mapaminsalang estereotipo, o nag-uudyok ng karahasan laban sa mga indibidwal o grupo batay sa mga protektadong katangian.',
      details: [
        'Kabilang sa mga protektadong katangian ang etnisidad, lahi, relihiyon, paniniwala, nasyonalidad, kasarian, pisikal o pangkaisipang kapansanan, edad, at kondisyong medikal.',
        'Ipinagbabawal ang mga pang-aalipusta, pag-aalis ng pagkatao, pagtanggi sa mga kalupitan sa sangkatauhan, at mga simbolo ng poot o ekstremistang grupo.',
      ],
      allowedExamples: [
        'Patas na talakayang pangkasaysayan, diyalogo sa iba’t ibang kultura, o mapayapang edukasyon sa karapatang pantao.',
        'Mga likhang sining o pamamahayag na nagdodokumento ng mga pagsisikap laban sa diskriminasyon nang hindi nagtataguyod ng poot.',
      ],
      prohibitedExamples: [
        'Pagtawag sa mga grupong etniko o relihiyoso gamit ang mapanghamak na bansag o pagtutulad sa kanila bilang banta sa lipunan.',
        'Pag-uudyok ng pagbubukod, pagpapalayas, o karahasan laban sa mga taong may kapansanan o mga minoryang komunidad.',
      ],
    },
    {
      id: 'fraud-spam-illegal',
      number: '06',
      title: 'Pandaraya, Spam, at Ilegal na Gawain',
      subtitle: 'Pagprotekta sa mga gumagamit mula sa krimeng pinansyal, phishing, at manipulasyon ng platform.',
      summary:
        'Ipinagbabawal ng JivLaw ang mga scam sa pananalapi, phishing link, ilegal na pagsusugal, kalakalan ng ipinagbabawal na kalakal, awtomatikong spam, at pekeng manipulasyon ng interaksyon.',
      details: [
        'Ang mga transaksyon sa Jivlo Market, aktibidad ng wallet ng Barya, at mga regalo sa tagalikha ay dapat isagawa nang tapat sa pamamagitan ng opisyal na tampok.',
        'Ipinagbabawal ang paggamit ng bot, awtomatikong script, o maraming account upang dayain ang mga view, like, komento, o tagasunod.',
        'Mahigpit na ipinagbabawal ang pagtataguyod ng ilegal na sugal online, ilegal na droga, ilegal na armas, o serbisyong pang-hacking.',
      ],
      allowedExamples: [
        'Pagtataguyod ng maliliit na negosyo, likhang digital, o legal na serbisyo sa Jivlo Market na may tapat na presyo at paglalarawan.',
        'Makatuwirang pagbabahagi ng sariling opisyal na portfolio o link ng tindahan nang walang maramihang spam.',
      ],
      prohibitedExamples: [
        'Pagpapadala ng mga pekeng link na nangangakong "Libreng Barya ng JivLaw" upang nakawin ang detalye ng pag-login ng gumagamit.',
        'Pagtataguyod ng mga site ng sugal, scam na madodoble agad ang puhunan, o paulit-ulit na pagbaha ng komento.',
      ],
    },
    {
      id: 'copyright-impersonation',
      number: '07',
      title: 'Paglabag sa Karapatang-Ari at Pagpapanggap',
      subtitle: 'Paggalang sa orihinal na likha ng tagalikha at pagiging tunay ng account.',
      summary:
        'Igalang ang karapatan sa intelektwal na ari-arian ng ibang tagalikha at huwag kailanman magpanggap bilang ibang tao, kilalang personalidad, tatak, o opisyal na kawani ng JivLaw.',
      details: [
        'Mag-upload lamang ng mga video, audio, at larawan na ikaw mismo ang gumawa o may pahintulot kang gamitin (kabilang ang opisyal na katalogo ng tunog ng JivLaw at mga tampok na Duet/Stitch).',
        'Hindi maaaring gumamit ang mga account ng nakalilitong pangalan, larawan, o bio na nag-aangking opisyal na profile ng ibang partido o kinatawan ng JivLaw.',
        'Ang mga parody o fan account ay dapat malinaw na magsaad ng kanilang katayuan sa bio upang hindi malinlang ang mga gumagamit.',
      ],
      allowedExamples: [
        'Paggamit ng Duet, Stitch, o opisyal na audio ng JivLaw habang nagbibigay ng pagkilala sa orihinal na tagalikha.',
        'Mga account ng komunidad ng tagahanga na malinaw na nakasaad bilang "Fan Account" sa bio ng profile.',
      ],
      prohibitedExamples: [
        'Pag-download ng video ng ibang tagalikha at muling pag-upload nito bilang sariling gawa matapos tanggalin ang pagkilala.',
        'Paggamit ng mga pangalang tulad ng "Opisyal na Admin ng JivLaw" upang hingin ang OTP code sa WhatsApp o password ng mga gumagamit.',
      ],
    },
    {
      id: 'live-and-interaction',
      number: '08',
      title: 'Mga Panuntunan sa Live Streaming at Interaksyon',
      subtitle: 'Pamantayan sa kaligtasan para sa real-time na interaksyon sa Live, Komento, at Inbox.',
      summary:
        'Ang mga live stream, seksyon ng komento, at mensahe sa Inbox ay dapat manatiling magiliw, ligtas na espasyo na malaya sa pagsasamantala o panliligalig.',
      details: [
        'Ang mga host ng Live ay responsable sa pagmo-moderate ng kanilang broadcast, kabilang ang pag-mute o pag-alis sa mga manonood na nang-aabala o nag-i-spam.',
        'Ipinagbabawal ang pag-live stream habang nagmamaneho o gumagawa ng mga aktibidad na naglalagay sa panganib sa iyong sarili o sa iba.',
        'Ipinagbabawal ang pagbibigay ng mga pekeng pangako ng premyo o pamimilit sa mga manonood na magpadala ng Barya/Regalo sa pamamagitan ng emosyonal na panlilinlang.',
      ],
      allowedExamples: [
        'Mga sesyon ng Q&A ng tagalikha, tugtuging acoustic, talakayan ng komunidad, o live na demonstrasyon ng pagluluto.',
        'Paggamit ng host sa mga kasangkapan sa moderasyon ng manonood upang mapanatiling maayos ang Live chat.',
      ],
      prohibitedExamples: [
        'Pag-host ng mapanlinlang na Live stream tulad ng "Magpadala ng regalo para makasali sa pekeng grand prize raffle."',
        'Paulit-ulit na pagpapadala ng spam o pang-aabala sa Inbox ng mga gumagamit na tumangging makipag-ugnayan.',
      ],
    },
    {
      id: 'how-to-report',
      number: '09',
      title: 'Paano Mag-ulat ng mga Video, Komento, at Account',
      subtitle: 'Mabibilis na hakbang upang mapanatiling ligtas at mapagkakatiwalaan ang komunidad ng JivLaw.',
      summary:
        'Sinumang gumagamit ay maaaring kumpidensyal na mag-ulat ng lumalabag na nilalaman o asal direkta sa loob ng app. Ang pagkakakilanlan ng nag-ulat ay hindi kailanman ibinubunyag sa iniulat na partido.',
      details: [
        'Pag-uulat ng Video: Sa Feed o video player, pindutin ang button na Ibahagi / Higit pang Opsyon, piliin ang icon na Iulat (Flag), piliin ang uri ng paglabag, at isumite.',
        'Pag-uulat ng Komento: Buksan ang drawer ng komento sa video, piliin ang Iulat sa lumalabag na komento upang mailagay ito sa pila ng pagsusuri ng moderasyon.',
        'Pag-uulat o Pag-block ng Account: Buksan ang pahina ng Profile ng gumagamit, pagkatapos ay pindutin ang icon na Iulat (Flag) upang iulat ang account o I-block upang agad na matigil ang lahat ng interaksyon.',
      ],
      allowedExamples: [
        'Pag-uulat ng mga video ng scam phishing o mga komentong may mapoot na pananalita sa pamamagitan ng pagpili ng tugmang kategorya ng paglabag.',
        'Paggamit ng I-block sa Profile o Mga Setting upang agad na mahinto ang mga mensahe o pag-access mula sa mga nakakaabala na account.',
      ],
      prohibitedExamples: [
        'Pag-oorganisa ng maramihang maling pag-uulat upang mapabagsak ang account ng kakumpitensyang tagalikha kahit walang paglabag na naganap.',
      ],
    },
    {
      id: 'moderation-and-appeals',
      number: '10',
      title: 'Sistema ng Moderasyon, Pagsusuri ng Ulat, at Apela',
      subtitle: 'Malinaw na pagpapatupad na sinusuportahan ng patong-patong na seguridad at pagsusuri ng tao.',
      summary:
        'Gumagamit ang JivLaw ng tatlong-patong na arkitektura ng seguridad na pinagsasama ang awtomatikong pagtuklas para sa maagang pag-iwas, mga tagasuring tao para sa pagsusuri ng konteksto, at mga audit ng pangangasiwa sa patakaran.',
      details: [
        'Minamarkahan ng mga awtomatikong sistema ang posibleng spam, phishing, o mapanganib na nilalaman para sa mabilisang pagsusuri, habang ang permanenteng parusa sa account ay palaging nangangailangan ng pagpapatunay ng patakaran at pagsusuri ng tao na nakatala sa audit log.',
        'Ang bawat ulat ng gumagamit ay sinusuri nang walang kinikilingan batay sa ebidensya, kontekstong pang-edukasyon/pamamahayag, at kasaysayan ng account.',
        'Karapatan sa Apela: Kung inalis ang iyong nilalaman o nilimitahan ang iyong account at naniniwala kang may pagkakamali, maaari kang humiling ng pagsusuri (apela) sa Help Center sa pamamagitan ng pagpapaliwanag ng iyong konteksto.',
      ],
      allowedExamples: [
        'Pagpapadala ng magalang na apela na nagpapaliwanag na ang video ay nagpapakita ng edukasyon sa kaligtasan o makatotohanang pagbabalita.',
      ],
      prohibitedExamples: [
        'Paulit-ulit na paggawa ng mga bagong account upang makaiwas sa kasalukuyang pagsusuri o parusa (pag-iwas sa pagbabawal).',
      ],
    },
    {
      id: 'enforcement-sanctions',
      number: '11',
      title: 'Mga Babala, Limitasyon sa Tampok, Pagsuspinde, at Pag-alis ng Account',
      subtitle: 'Patas, sukat, proporsyonal, at pare-parehong pagpapatupad.',
      summary:
        'Ang bawat paglabag ay pinangangasiwaan nang patas at pare-pareho ayon sa tindi at kasaysayan ng paglabag ng account, mula sa pagbibigay ng edukasyon hanggang sa permanenteng pag-alis.',
      details: [
        'Antas 1 — Opisyal na Babala at Pag-alis ng Nilalaman: Ibinibigay para sa unang maliit na paglabag; itinatago o inaalis ang lumalabag na nilalaman kasama ang abisong nagpapaliwanag ng dahilan.',
        'Antas 2 — Pansamantalang Limitasyon sa Tampok: Pansamantalang paglimita sa pag-upload ng video, Live streaming, pagkomento, o pakikipag-chat (hal. 24 oras hanggang 7 araw).',
        'Antas 3 — Pansamantalang Pagsuspinde ng Account: Pansamantalang pinapatay ang account kapag nagpapatuloy ang mga paglabag matapos ang mga babala.',
        'Antas 4 — Permanenteng Pag-alis ng Account: Ipinatutupad agad para sa malulubhang paglabag (CSAE, totoong banta ng karahasan, organisadong pandaraya) o paulit-ulit na seryosong pagkakasala.',
      ],
      allowedExamples: [
        'Ang gumagamit na nakatanggap ng paunang babala ay nagbabago ng mga susunod na upload at nagpapatuloy sa normal na paglikha.',
      ],
      prohibitedExamples: [
        'Pagbabalewala sa maraming opisyal na babala at pag-ulit sa katulad na spam, mapoot na pananalita, o mga scam upload.',
      ],
    },
  ],
};
