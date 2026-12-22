import type { CommunityGuidelinesTranslation } from '../types';

export const communityGuidelinesSw: CommunityGuidelinesTranslation = {
  heroBadge: 'Viwango vya Kimataifa vya Usalama wa Jamii',
  heroOfficialUpdate: 'Sera Rasmi ya JivLaw',
  heroTitle: 'Mwongozo wa Jamii wa JivLaw',
  heroDescription:
    'Mwongozo huu unalinda JivLaw kuwa nafasi salama, jumuishi, na ya ubunifu inayozingatia sheria na haki za kila mtumiaji. Kanuni zote zinatekelezwa kwa haki, uwazi, na usawa kwa wabunifu na watazamaji wote.',
  menuDesc: 'Kanuni za usalama wa maudhui, kuripoti, usimamizi na hatua za kinidhamu',
  searchPlaceholder: 'Tafuta mada za sera (mfano: hakimiliki, mubashara, rufaa, taka)...',
  searchAria: 'Tafuta mada za Mwongozo wa Jamii',
  clearSearchAria: 'Futa utafutaji',
  quickNavHeading: 'Urambazaji wa Haraka (Kategoria {count})',
  emptySearchTitle: 'Hakuna mada zinazolingana zilizopatikana',
  emptySearchHint:
    'Jaribu neno lingine kuu kama vile "vurugu", "hakimiliki", "ripoti", au "adhabu".',
  showAllCategoriesBtn: 'Onyesha Kategoria Zote',
  sectionPrefix: 'SEHEMU',
  allowedExamplesTitle: 'Mifano Inayoruhusiwa',
  prohibitedExamplesTitle: 'Ukiukaji Uliokatazwa',
  footerCommitment:
    'Kwa kutumia huduma za JivLaw, watumiaji wote wanakubali kuheshimu maadili ya jamii, kuwaheshimu wabunifu wengine, na kufuata sheria zinazotumika.',
  backToTopBtn: 'Rudi Juu',
  defaultBackLabel: 'Rudi',
  backToProfileBtn: 'Rudi kwenye Wasifu',
  backToSettingsBtn: 'Rudi kwenye Mipangilio',
  sections: [
    {
      id: 'allowed-vs-prohibited',
      number: '01',
      title: 'Maudhui Yanayoruhusiwa na Yanayokatazwa',
      subtitle: 'Viwango vya msingi vya ubunifu, usalama wa umma, na uadilifu wa jamii ya JivLaw.',
      summary:
        'JivLaw inahimiza ubunifu halisi, wenye elimu, burudani, na heshima. Maudhui yanayochapishwa hayapaswi kamwe kuhatarisha usalama wa kimwili, ustawi wa kisaikolojia, au usalama wa kisheria wa wengine.',
      details: [
        'Maudhui ya elimu, sanaa, muziki, vichekesho, mapishi, video za maisha ya kila siku, michezo, na ukaguzi wa bidhaa yanakaribishwa mradi yanazingatia sheria zinazotumika.',
        'Maudhui yanayohimiza kujidhuru, taarifa potofu za kiafya au dharura zinazohatarisha maisha, au bidhaa haramu yataondolewa.',
      ],
      allowedExamples: [
        'Mafunzo ya ubunifu, elimu ya ujuzi wa kidijitali, maonyesho ya densi, au matangazo ya matukio ya jamii.',
        'Burudani na changamoto salama zisizosababisha majeraha au uharibifu wa mali ya umma.',
      ],
      prohibitedExamples: [
        'Changamoto hatari (michezo ya kunyonga, kuendesha gari kwa uzembe, au kucheza na moto katika maeneo hatarishi).',
        'Madai ya uongo ya tiba za magonjwa yanayozuia matibabu ya dharura au kueneza uzushi wa majanga.',
      ],
    },
    {
      id: 'harassment-violence',
      number: '02',
      title: 'Unyanyasaji, Uonevu, Vitisho, na Vurugu',
      subtitle: 'Kulinda utu wa binadamu na usalama binafsi.',
      summary:
        'JivLaw inakataza vikali aina zote za uonevu, unyanyasaji uliolengwa, vitisho, kuanika taarifa binafsi (doxxing), ulazimishaji, na kutukuza vurugu au kujidhuru.',
      details: [
        'Usishambulie watu binafsi au wabunifu wenzako mara kwa mara kupitia video, Duet/Stitch za dharau, maoni, au ujumbe wa moja kwa moja.',
        'Kushiriki taarifa nyeti za kibinafsi bila idhini (anwani ya nyumbani, namba za vitambulisho, maelezo ya benki, au namba za simu za faragha) ni ukiukaji mkubwa.',
        'Maudhui yanayoonyesha vurugu kali, ukatili dhidi ya wanyama, au kuhimiza kujiua yamekatazwa kabisa.',
      ],
      allowedExamples: [
        'Ukosoaji wenye kujenga kuhusu kazi za umma, sera, au masuala ya kijamii bila mashambulizi binafsi au vitisho.',
        'Kampeni za uhamasishaji wa afya ya akili na msaada wa kupona kwa waathirika wa uonevu.',
      ],
      prohibitedExamples: [
        'Kutishia usalama wa kimwili wa mtu katika maoni au kuchochea wafuasi kunyanyasa akaunti ya mwathirika.',
        'Kuvujisha anwani ya nyumbani au namba binafsi ya simu ya mtumiaji mwingine bila ruhusa (doxxing).',
      ],
    },
    {
      id: 'sexual-content',
      number: '03',
      title: 'Ponografia na Maudhui ya Ngono Yaliyokatazwa',
      subtitle: 'Kuiweka JivLaw salama na inayofaa kwa hadhira ya kawaida.',
      summary:
        'Ponografia ya wazi, vitendo vya ngono, maudhui ya matamanio ya ngono, huduma za ukahaba, na maudhui ya faragha yasiyo na idhini (ikiwemo picha za AI/deepfake) vimekatazwa kabisa kwenye JivLaw.',
      details: [
        'Uchi wa wazi na maonyesho ya vitendo vya ngono vimepigwa marufuku katika video, picha za wasifu, majalada ya video, na matangazo ya mubashara.',
        'Katazo hili linajumuisha ushawishi au viungo vya huduma za ngono za kulipwa na maudhui ya wazi ya wahusika wa tatu.',
        'Kusambaza picha au video za faragha bila idhini husababisha kufutwa kwa akaunti kudumu mara moja.',
      ],
      allowedExamples: [
        'Nyenzo za kisayansi na zisizo za wazi za elimu ya afya ya uzazi.',
        'Unyaraka wa sanaa za kitamaduni, michezo ya majini, au mavazi ya kawaida katika mazingira ya umma.',
      ],
      prohibitedExamples: [
        'Video au picha za uchi wa wazi, matukio ya ngono, au sauti/maandishi ya ngono ya wazi.',
        'Kutangaza huduma za ukahaba katika maelezo ya wasifu, maelezo ya video, au ujumbe wa moja kwa moja (Kikasha).',
      ],
    },
    {
      id: 'child-safety',
      number: '04',
      title: 'Ulinzi wa Watoto na Usalama wa Mtumiaji',
      subtitle: 'Sera ya kutovumilia hata kidogo ili kuwalinda walio chini ya umri.',
      summary:
        'JivLaw inatekeleza sera kali ya kutovumilia aina yoyote ya unyonyaji wa watoto, nyenzo za unyanyasaji wa kingono kwa watoto (CSAE/CSAM), uwindaji wa watoto mtandaoni, au maudhui yanayohatarisha watoto.',
      details: [
        'Nyenzo yoyote inayohusisha kuwadhalilisha kingono watoto — ikiwemo picha, uhuishaji, maandishi, au viungo — huondolewa mara moja na kuripotiwa kwa vyombo vya sheria.',
        'Kuwasiliana na watoto ili kushawishi, kulazimisha, kutapeli, au kuomba picha/video za faragha kumekatazwa kabisa.',
        'Watoto na vijana hawapaswi kushirikishwa katika maudhui yanayoonyesha hatari ya kimwili, matumizi ya dawa haramu, au unyonyaji wa kibiashara.',
      ],
      allowedExamples: [
        'Maudhui rafiki kwa familia, shughuli za kujifunza, na vipaji salama vya sanaa au muziki wa vijana chini ya uangalizi wa wazazi.',
        'Elimu ya usalama wa kidijitali kwa wazazi na vijana ili kuzuia uhalifu wa mtandaoni.',
      ],
      prohibitedExamples: [
        'Nyenzo yoyote ya unyonyaji wa watoto, kauli za kingono kwa watoto, au majaribio ya kuwarubuni katika Kikasha.',
        'Kurekodi watoto wakifanya michezo hatarishi sana ili kupata watazamaji au zawadi.',
      ],
    },
    {
      id: 'hate-speech',
      number: '05',
      title: 'Matamshi ya Chuki na Ubaguzi',
      subtitle: 'Kuheshimu utofauti wa kabila, dini, rangi, jinsia, na asili.',
      summary:
        'Hatuvumilii matamshi ya chuki yanayoshusha utu wa binadamu, kueneza dhana potofu zenye madhara, au kuchochea vurugu dhidi ya watu binafsi au makundi kwa misingi ya sifa zinazolindwa.',
      details: [
        'Sifa zinazolindwa zinajumuisha kabila, rangi, dini, imani, utaifa, jinsia, ulemavu wa kimwili au kiakili, umri, na hali za kiafya.',
        'Matusi, kudhalilisha utu, kukanusha uhalifu dhidi ya ubinadamu, na alama za chuki au makundi ya msimamo mkali vimekatazwa.',
      ],
      allowedExamples: [
        'Majadiliano ya kihistoria yenye uwiano, mazungumzo ya tamaduni mbalimbali, au elimu ya amani kuhusu haki za binadamu.',
        'Kazi za sanaa au uandishi wa habari zinazoonyesha juhudi za kupinga ubaguzi bila kuhimiza chuki.',
      ],
      prohibitedExamples: [
        'Kuyaita makundi ya kikabila au kidini kwa matusi ya dharau au kuyalinganisha na tishio la jamii.',
        'Kuchochea kutengwa, kufukuzwa, au vurugu dhidi ya watu wenye ulemavu au jamii za wachache.',
      ],
    },
    {
      id: 'fraud-spam-illegal',
      number: '06',
      title: 'Ulaghai, Taka (Spam), na Shughuli Haramu',
      subtitle: 'Kulinda watumiaji dhidi ya uhalifu wa kifedha, wizi wa taarifa, na udanganyifu wa jukwaa.',
      summary:
        'JivLaw inakataza utapeli wa kifedha, viungo vya wizi wa taarifa (phishing), kamari haramu, biashara ya bidhaa zilizokatazwa, taka za kiotomatiki, na udanganyifu wa mwingiliano.',
      details: [
        'Miamala ya Jivlo Market, shughuli za mkoba wa Sarafu, na zawadi kwa wabunifu lazima zifanywe kupitia vipengele rasmi kwa uaminifu.',
        'Kutumia roboti (bots), hati za kiotomatiki, au akaunti nyingi kudanganya idadi ya watazamaji, vipendwa, maoni, au wafuasi kumekatazwa.',
        'Kutangaza kamari haramu mtandaoni, dawa za kulevya, silaha haramu, au huduma za udukuzi kumekatazwa vikali.',
      ],
      allowedExamples: [
        'Kutangaza biashara ndogo, kazi za kidijitali, au huduma halali kwenye Jivlo Market kwa bei na maelezo ya kweli.',
        'Kushiriki kiungo chako rasmi cha kazi au duka kwa kiasi bila kutuma ujumbe wa taka kwa wingi.',
      ],
      prohibitedExamples: [
        'Kutuma viungo feki vinavyodai "Sarafu za Bure za JivLaw" ili kuiba taarifa za kuingia za watumiaji.',
        'Kutangaza tovuti za kamari, mipango ya utapeli wa kuongeza pesa mara dufu, au kujaza maoni kwa fujo.',
      ],
    },
    {
      id: 'copyright-impersonation',
      number: '07',
      title: 'Ukiukaji wa Hakimiliki na Kuiga Utambulisho',
      subtitle: 'Kuheshimu kazi halisi za wabunifu na uhalali wa akaunti.',
      summary:
        'Heshimu haki za miliki ya ubunifu za wabunifu wengine na usijifanye kuwa mtu mwingine, kiongozi wa umma, chapa, au mfanyakazi rasmi wa JivLaw.',
      details: [
        'Pakia video, sauti, na picha ulizounda wewe mwenyewe pekee au ambazo una ruhusa ya kuzitumia (ikiwemo orodha rasmi ya sauti ya JivLaw na vipengele vya Duet/Stitch).',
        'Akaunti hazipaswi kutumia majina, picha, au maelezo yanayopotosha yakidai kuwa wasifu rasmi wa wahusika wengine au wawakilishi wa JivLaw.',
        'Akaunti za vichekesho vya uigaji au mashabiki lazima zieleze wazi hali yao katika maelezo ya wasifu ili watumiaji wasipotoshwe.',
      ],
      allowedExamples: [
        'Kutumia Duet, Stitch, au sauti rasmi ya JivLaw huku ukimpa sifa mbunifu wa asili.',
        'Akaunti za jamii ya mashabiki zilizoandikwa wazi kuwa "Akaunti ya Mashabiki" katika wasifu.',
      ],
      prohibitedExamples: [
        'Kupakua video ya mbunifu mwingine na kuipakia tena kama kazi yako baada ya kuondoa utambulisho wake.',
        'Kutumia majina kama "Msimamizi Rasmi wa JivLaw" kuomba watumiaji misimbo ya OTP ya WhatsApp au manenosiri.',
      ],
    },
    {
      id: 'live-and-interaction',
      number: '08',
      title: 'Kanuni za Matangazo ya Mubashara na Mwingiliano',
      subtitle: 'Viwango vya usalama kwa mwingiliano wa papo hapo kupitia LIVE, Maoni, na Kikasha.',
      summary:
        'Matangazo ya mubashara, sehemu za maoni, na ujumbe wa Kikasha lazima yabaki kuwa nafasi rafiki na salama zisizo na unyonyaji au unyanyasaji.',
      details: [
        'Waendeshaji wa LIVE wana jukumu la kusimamia matangazo yao, ikiwa ni pamoja na kunyamazisha au kuondoa watazamaji wanaonyanyasa wengine au kutuma taka.',
        'Kurusha LIVE ukiwa unaendesha gari au ukifanya shughuli zinazohatarisha usalama wako au wa wengine kumekatazwa.',
        'Kuahidi zawadi feki au kuwashinikiza watazamaji kutuma Sarafu/Zawadi kwa kulazimisha kihisia au udanganyifu kumekatazwa.',
      ],
      allowedExamples: [
        'Vipindi vya Maswali na Majibu vya wabunifu, maonyesho ya muziki, mazungumzo ya kijamii, au maonyesho ya mapishi mubashara.',
        'Waendeshaji kutumia zana za usimamizi wa watazamaji ili mazungumzo ya LIVE yabaki na utulivu.',
      ],
      prohibitedExamples: [
        'Kuendesha LIVE ya udanganyifu kama vile "Tuma zawadi ili uingie kwenye bahati nasibu ya uongo ya zawadi kubwa."',
        'Kutuma ujumbe wa taka au unyanyasaji mara kwa mara kwenye Kikasha cha watumiaji wanaokataa kuwasiliana.',
      ],
    },
    {
      id: 'how-to-report',
      number: '09',
      title: 'Jinsi ya Kuripoti Video, Maoni, na Akaunti',
      subtitle: 'Hatua za haraka kusaidia kuiweka jamii ya JivLaw salama na ya kuaminika.',
      summary:
        'Mtumiaji yeyote anaweza kuripoti kwa siri maudhui au tabia zinazokiuka moja kwa moja ndani ya programu. Utambulisho wa mripoti hauonyeshwi kamwe kwa aliyeripotiwa.',
      details: [
        'Kuripoti Video: Kwenye Feed au kicheza video, gusa kitufe cha Shiriki / Chaguo Zaidi, chagua aikoni ya Ripoti (Bendera), chagua aina ya ukiukaji, kisha tuma.',
        'Kuripoti Maoni: Fungua droo ya maoni kwenye video, chagua Ripoti kwenye maoni yanayokiuka ili yawekwe kwenye foleni ya ukaguzi.',
        'Kuripoti au Kuzuia Akaunti: Fungua ukurasa wa Wasifu wa mtumiaji, kisha gusa aikoni ya Ripoti (Bendera) kuripoti akaunti au Zuia ili kusitisha mawasiliano yote mara moja.',
      ],
      allowedExamples: [
        'Kuripoti video za utapeli wa phishing au maoni ya matamshi ya chuki kwa kuchagua kategoria sahihi ya ukiukaji.',
        'Kutumia Zuia kwenye Wasifu au Mipangilio ili kuzuia mara moja ujumbe au ufikiaji kutoka kwa akaunti zinazosumbua.',
      ],
      prohibitedExamples: [
        'Kuratibu ripoti nyingi za uongo ili kufungia akaunti za wabunifu washindani wakati hakuna ukiukaji uliotokea.',
      ],
    },
    {
      id: 'moderation-and-appeals',
      number: '10',
      title: 'Mfumo wa Usimamizi, Ukaguzi wa Ripoti, na Rufaa',
      subtitle: 'Utekelezaji wa uwazi unaoungwa mkono na ulinzi wa tabaka nyingi na ukaguzi wa kibinadamu.',
      summary:
        'JivLaw inatumia muundo wa usalama wa tabaka tatu unaochanganya ugunduzi wa kiotomatiki kwa kinga ya mapema, wasimamizi wa kibinadamu kwa tathmini ya muktadha, na ukaguzi wa usimamizi wa sera.',
      details: [
        'Mifumo ya kiotomatiki huweka alama kwenye taka, wizi wa taarifa, au maudhui hatarishi kwa ukaguzi wa haraka, huku adhabu za kudumu za akaunti zikihitaji kila mara uthibitisho wa sera na ukaguzi wa kibinadamu uliorekodiwa.',
        'Kila ripoti ya mtumiaji hukaguliwa kwa haki kulingana na ushahidi, muktadha wa kielimu au uandishi wa habari, na historia ya akaunti.',
        'Haki ya Kukata Rufaa: Ikiwa maudhui yako yameondolewa au akaunti yako imewekewa vikwazo na unaamini kulikuwa na kosa, unaweza kuomba ukaguzi (rufaa) kupitia Kituo cha Msaada kwa kueleza muktadha wako.',
      ],
      allowedExamples: [
        'Kuwasilisha rufaa kwa heshima ukieleza kuwa video inatoa elimu ya usalama au ripoti ya habari ya kweli.',
      ],
      prohibitedExamples: [
        'Kuunda akaunti mpya mara kwa mara ili kukwepa ukaguzi unaoendelea au adhabu ya kizuizi.',
      ],
    },
    {
      id: 'enforcement-sanctions',
      number: '11',
      title: 'Maonyo, Vikwazo vya Vipengele, Kusimamishwa, na Kufutwa kwa Akaunti',
      subtitle: 'Utekelezaji wa haki, wenye kipimo, unaolingana na thabiti.',
      summary:
        'Kila ukiukaji hushughulikiwa kwa haki na uthabiti kulingana na uzito wake na historia ya ukiukaji ya akaunti, kuanzia elimu hadi kufutwa kabisa.',
      details: [
        'Kiwango cha 1 — Onyo Rasmi na Uondoaji wa Maudhui: Hutolewa kwa ukiukaji mdogo wa kwanza; maudhui yanayokiuka hufichwa au huondolewa pamoja na taarifa inayoeleza sababu.',
        'Kiwango cha 2 — Kizuizi cha Muda cha Vipengele: Vikwazo vya muda vya kupakia video, kurusha LIVE, kutoa maoni, au kutuma ujumbe (mfano saa 24 hadi siku 7).',
        'Kiwango cha 3 — Kusimamishwa kwa Akaunti kwa Muda: Akaunti huzimwa kwa muda endapo ukiukaji unaendelea baada ya maonyo.',
        'Kiwango cha 4 — Kufutwa kwa Akaunti Kudumu: Hutumika mara moja kwa ukiukaji mkubwa (unyonyaji wa watoto, vitisho halisi vya vurugu, utapeli wa kimfumo) au makosa makubwa yanayojirudia.',
      ],
      allowedExamples: [
        'Mtumiaji anayepokea onyo la kwanza hurekebisha machapisho yajayo na kuendelea kubuni kawaida.',
      ],
      prohibitedExamples: [
        'Kupuuza maonyo rasmi mengi na kurudia kupakia taka, matamshi ya chuki, au utapeli wa aina ile ile.',
      ],
    },
  ],
};
