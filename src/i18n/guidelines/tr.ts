import type { CommunityGuidelinesTranslation } from '../types';

export const communityGuidelinesTr: CommunityGuidelinesTranslation = {
  heroBadge: 'Küresel Topluluk Güvenlik Standartları',
  heroOfficialUpdate: 'Resmî JivLaw Politikası',
  heroTitle: 'JivLaw Topluluk Kuralları',
  heroDescription:
    'Bu kurallar JivLaw’u yasalara ve tüm kullanıcıların haklarına saygılı, güvenli, kapsayıcı ve yaratıcı bir alan olarak korumak için hazırlanmıştır. Tüm kurallar içerik üreticilerine ve izleyicilere adil, şeffaf ve tutarlı biçimde uygulanır.',
  menuDesc: 'İçerik güvenliği kuralları, bildirim, denetim ve topluluk yaptırımları',
  searchPlaceholder: 'Kural konusu ara (ör. telif hakkı, canlı yayın, itiraz, spam)...',
  searchAria: 'Topluluk Kuralları konularında ara',
  clearSearchAria: 'Aramayı temizle',
  quickNavHeading: 'Hızlı Gezinti ({count} Kategori)',
  emptySearchTitle: 'Eşleşen konu bulunamadı',
  emptySearchHint: '"Şiddet", "telif hakkı", "bildir" veya "yaptırımlar" gibi başka bir kelime deneyin.',
  showAllCategoriesBtn: 'Tüm Kategorileri Göster',
  sectionPrefix: 'BÖLÜM',
  allowedExamplesTitle: 'İzin Verilen Örnekler',
  prohibitedExamplesTitle: 'İhlal Örnekleri',
  footerCommitment:
    'JivLaw hizmetlerini kullanarak tüm kullanıcılar topluluk etiğine uymayı, diğer içerik üreticilerine saygı göstermeyi ve geçerli yasalara riayet etmeyi taahhüt eder.',
  backToTopBtn: 'Yukarı Dön',
  defaultBackLabel: 'Geri',
  backToProfileBtn: 'Profile Dön',
  backToSettingsBtn: 'Ayarlara Dön',
  sections: [
    {
      id: 'allowed-vs-prohibited',
      number: '01',
      title: 'İzin Verilen ve Yasaklanan İçerikler',
      subtitle: 'Yaratıcılık, kamu güvenliği ve JivLaw topluluk bütünlüğü için temel standartlar.',
      summary:
        'JivLaw özgün, bilgilendirici, eğlendirici ve saygılı yaratıcı ifadeyi destekler. Yayınlanan hiçbir içerik başkalarının fiziksel, psikolojik veya hukuki güvenliğini tehlikeye atmamalıdır.',
      details: [
        'Yasalara uygun olduğu sürece eğitim, sanat, müzik, komedi, mutfak, günlük vlog, spor ve ürün inceleme içerikleri memnuniyetle karşılanır.',
        'Kendine zarar vermeyi teşvik eden, hayati tehlike oluşturan tıbbi/acil durum yanlış bilgisi yayan veya yasa dışı ürünleri tanıtan içerikler kaldırılır.',
      ],
      allowedExamples: [
        'Yaratıcı eğitimler, dijital okuryazarlık içerikleri, dans performansları veya yerel etkinlik haberleri.',
        'Yaralanmaya ya da kamu malına zarar vermeyen eğlenceli içerikler ve güvenli akımlar.',
      ],
      prohibitedExamples: [
        'Tehlikeli akımlar (boğulma oyunları, dikkatsiz sürüş veya riskli alanlarda ateşle oynama).',
        'Acil tıbbi müdahaleyi engelleyen sahte tedavi iddiaları veya afet asılsız haberleri.',
      ],
    },
    {
      id: 'harassment-violence',
      number: '02',
      title: 'Taciz, Zorbalık, Tehdit ve Şiddet',
      subtitle: 'İnsan onurunun ve kişisel güvenliğin korunması.',
      summary:
        'JivLaw her türlü zorbalığı, hedefli tacizi, gözdağını, ifşa etmeyi (doxxing), şantajı ve şiddet veya kendine zarar vermenin övülmesini kesinlikle yasaklar.',
      details: [
        'Videolar, hakaret içeren Düet/Birleştirme paylaşımları, yorumlar veya özel mesajlar üzerinden kişilere sürekli saldırmayın.',
        'İzin olmadan hassas kişisel verileri (ev adresi, kimlik numarası, banka bilgileri veya özel telefon numarası) paylaşmak ağır ihlaldir.',
        'Aşırı şiddet, hayvanlara eziyet veya intihara teşvik içeren paylaşımlara izin verilmez.',
      ],
      allowedExamples: [
        'Kişisel saldırı veya tehdit içermeden kamuya açık eserlere, politikalara veya toplumsal olaylara yapıcı eleştiri.',
        'Ruh sağlığı farkındalık kampanyaları ve zorbalık mağdurlarına destek içerikleri.',
      ],
      prohibitedExamples: [
        'Yorumlarda birinin fiziksel güvenliğini tehdit etmek veya takipçileri bir hesaba saldırmaya kışkırtmak.',
        'Başka bir kullanıcının ev adresini veya özel numarasını izinsiz yaymak (doxxing).',
      ],
    },
    {
      id: 'sexual-content',
      number: '03',
      title: 'Pornografi ve Yasaklı Cinsel İçerikler',
      subtitle: 'JivLaw’u genel izleyici kitlesi için güvenli tutmak.',
      summary:
        'Açık pornografi, cinsel eylemler, cinsel fetişizm, fuhuş hizmetleri ve rıza dışı mahrem materyal paylaşımı (yapay zekâ deepfake dahil) JivLaw’da kesinlikle yasaktır.',
      details: [
        'Tüm videolarda, profil fotoğraflarında, kapaklarda ve canlı yayınlarda açık çıplaklık ve cinsel ilişki tasviri yasaktır.',
        'Ücretli cinsel hizmetlere çağrı veya üçüncü taraf müstehcen sitelere verilen bağlantılar da yasak kapsamındadır.',
        'İzinsiz mahrem fotoğraf veya video yaymak hesabın kalıcı olarak silinmesine yol açar.',
      ],
      allowedExamples: [
        'Bilimsel ve müstehcen olmayan üreme sağlığı eğitimi materyalleri.',
        'Kamusal bağlamda klasik sanat belgeleri, su sporları veya uygun moda içerikleri.',
      ],
      prohibitedExamples: [
        'Açık çıplaklık içeren videolar/görseller, cinsel sahneler veya müstehcen ses/metinler.',
        'Profil biyografisinde, açıklamalarda veya gelen kutusu mesajlarında eskort hizmeti tanıtımı.',
      ],
    },
    {
      id: 'child-safety',
      number: '04',
      title: 'Çocukların Korunması ve Kullanıcı Güvenliği',
      subtitle: 'Reşit olmayanların güvenliği için sıfır tolerans politikası.',
      summary:
        'JivLaw çocuk istismarı, çocuk cinsel istismarı materyali (CSAE/CSAM), kandırma (grooming) veya reşit olmayanları tehlikeye atan her türlü içeriğe karşı sıfır tolerans uygular.',
      details: [
        'Çocukları cinselleştiren her türlü materyal (görsel, animasyon, metin veya bağlantı) derhal silinir ve yasal mercilere bildirilir.',
        'Reşit olmayanlarla kandırma, şantaj veya özel materyal isteme amacıyla iletişim kurmak kesinlikle yasaktır.',
        'Çocuklar ve gençler fiziksel tehlike, yasaklı madde veya ticari istismar içeren videolarda yer alamaz.',
      ],
      allowedExamples: [
        'Ebeveyn gözetiminde güvenli aile içerikleri, eğitim etkinlikleri ve çocukların sanat/müzik yetenekleri.',
        'Siber suçları önlemek için ebeveynlere ve gençlere yönelik dijital güvenlik eğitimi.',
      ],
      prohibitedExamples: [
        'Her türlü çocuk istismarı materyali, küçüklere yönelik cinsel yorumlar veya gelen kutusunda grooming girişimleri.',
        'İzlenme veya hediye toplamak için çocukları yüksek riskli tehlikeli hareketler yaparken kaydetmek.',
      ],
    },
    {
      id: 'hate-speech',
      number: '05',
      title: 'Nefret Söylemi ve Ayrımcılık',
      subtitle: 'Köken, din, ırk, cinsiyet ve yaşam geçmişi çeşitliliğine saygı.',
      summary:
        'Korunan kimlik özelliklerine dayanarak insan onurunu aşağılayan, zararlı kalıp yargıları yayan veya şiddeti kışkırtan nefret söylemine müsamaha göstermeyiz.',
      details: [
        'Korunan özellikler arasında etnik köken, ırk, din, inanç, milliyet, cinsiyet, fiziksel/zihinsel engellilik, yaş ve sağlık durumu yer alır.',
        'Hakaretler, insanlıktan çıkarma, insanlık trajedilerinin inkârı veya nefret/aşırıcı örgüt sembolleri yasaktır.',
      ],
      allowedExamples: [
        'Dengeli tarihî tartışmalar, kültürlerarası diyalog ve barışçıl insan hakları eğitimi.',
        'Nefreti teşvik etmeden ayrımcılığa karşı mücadeleyi belgeleyen sanat eserleri veya gazetecilik.',
      ],
      prohibitedExamples: [
        'Etnik veya dinî grupları aşağılayıcı ifadelerle anmak ya da toplumsal tehdit olarak göstermek.',
        'Engelli bireylere veya azınlık topluluklarına yönelik dışlama, sürgün veya şiddet kışkırtmak.',
      ],
    },
    {
      id: 'fraud-spam-illegal',
      number: '06',
      title: 'Dolandırıcılık, Spam ve Yasa Dışı Faaliyetler',
      subtitle: 'Kullanıcıları mali suçlardan, oltalama saldırılarından ve sistem manipülasyonundan koruma.',
      summary:
        'JivLaw mali dolandırıcılığı, oltalama (phishing) bağlantılarını, yasa dışı kumarı, yasaklı ürün ticaretini, otomatik spamı ve etkileşim manipülasyonunu yasaklar.',
      details: [
        'Jivlo Market işlemleri, Jeton cüzdanı ve içerik üretici hediyeleri resmî özellikler üzerinden dürüstçe yapılmalıdır.',
        'İzlenme, beğeni, yorum veya takipçi sayılarını şişirmek için bot, otomatik betik veya sahte hesap kullanmak yasaktır.',
        'Yasa dışı çevrim içi kumar, uyuşturucu, ruhsatsız silah veya siber saldırı hizmetlerinin tanıtımı kesinlikle yasaktır.',
      ],
      allowedExamples: [
        'Jivlo Market’te KOBİ’leri, dijital eserleri veya yasal hizmetleri doğru açıklama ve dürüst fiyatlarla tanıtmak.',
        'Toplu spam yapmadan kendi resmî portföy veya mağaza bağlantınızı makul şekilde paylaşmak.',
      ],
      prohibitedExamples: [
        'Giriş bilgilerini çalmak amacıyla "Ücretsiz JivLaw Jetonu Kazan" gibi sahte bağlantılar göndermek.',
        'Yasa dışı bahis siteleri, sahte yatırım vaatleri paylaşmak veya yorumları spam ile doldurmak.',
      ],
    },
    {
      id: 'copyright-impersonation',
      number: '07',
      title: 'Telif Hakkı İhlali ve Kimlik Taklidi',
      subtitle: 'Özgün eserlere ve her hesabın gerçekliğine saygı.',
      summary:
        'Diğer içerik üreticilerinin fikrî mülkiyet haklarına saygı duyun; asla başka bir kişiyi, tanınmış şahsı, markayı veya resmî JivLaw personelini taklit etmeyin.',
      details: [
        'Yalnızca kendi ürettiğiniz veya kullanım iznine sahip olduğunuz video, ses ve görselleri yükleyin (resmî ses kataloğu ve Düet/Birleştirme dahil).',
        'Hesaplar, başka bir tarafın veya JivLaw temsilcisinin resmî hesabıymış gibi yanıltıcı ad, fotoğraf veya biyografi kullanamaz.',
        'Parodi veya hayran hesapları kullanıcıları yanıltmamak için durumlarını biyografilerinde açıkça belirtmelidir.',
      ],
      allowedExamples: [
        'Asıl içerik üreticisine atıf yaparak Düet, Birleştirme veya JivLaw resmî seslerini kullanmak.',
        'Profilinde açıkça "Hayran Hesabı" ibaresine yer veren topluluk hesapları.',
      ],
      prohibitedExamples: [
        'Başka bir üreticinin videosunu indirip atfı sildikten sonra kendi eseri gibi yeniden yüklemek.',
        'Kullanıcılardan WhatsApp OTP kodu veya şifre istemek için "Resmî JivLaw Yöneticisi" adını kullanmak.',
      ],
    },
    {
      id: 'live-and-interaction',
      number: '08',
      title: 'Canlı Yayın ve Kullanıcı Etkileşim Kuralları',
      subtitle: 'Live, Yorumlar ve Gelen Kutusu üzerinden gerçek zamanlı etkileşim güvenlik standartları.',
      summary:
        'Canlı yayınlar (Live), yorum bölümleri ve Gelen Kutusu mesajları istismar ve tacizden uzak, samimi ve güvenli alanlar olmalıdır.',
      details: [
        'Canlı yayın sahibi, tacizde bulunan veya spam yapan izleyicileri sessize almak ya da yayından çıkarmak dahil odasını yönetmekle yükümlüdür.',
        'Araç kullanırken veya kendinizin ve başkalarının güvenliğini tehlikeye atan etkinlikler sırasında canlı yayın açmak yasaktır.',
        'Duygusal baskı veya aldatma yoluyla sahte ödül vaat edip izleyicileri Jeton/Hediye göndermeye zorlamak yasaktır.',
      ],
      allowedExamples: [
        'İçerik üreticisi soru-cevap oturumları, akustik müzik dinletileri, topluluk sohbetleri veya canlı yemek tarifleri.',
        'Yayıncının sohbet düzenini korumak için izleyici denetim araçlarını kullanması.',
      ],
      prohibitedExamples: [
        '"Sahte büyük ödül çekilişi için hediye gönderin" şeklinde aldatıcı canlı yayın açmak.',
        'Etkileşimi reddeden kullanıcıların gelen kutusuna sürekli spam veya taciz mesajı göndermek.',
      ],
    },
    {
      id: 'how-to-report',
      number: '09',
      title: 'Video, Yorum ve Hesap Bildirme Yöntemi',
      subtitle: 'JivLaw topluluğunu güvenli ve güvenilir tutmaya yardımcı olan hızlı adımlar.',
      summary:
        'Her kullanıcı ihlal içeren içerik veya davranışı doğrudan uygulama içinden gizlilikle bildirebilir. Bildirenin kimliği asla karşı tarafla paylaşılmaz.',
      details: [
        'Video Bildirme: Akışta veya oynatıcıda Paylaş / Diğer Seçenekler düğmesine dokunun, Bildir (Bayrak) simgesini seçin, ihlal türünü belirleyip gönderin.',
        'Yorum Bildirme: İlgili videoda yorum çekmecesini açın ve inceleme kuyruğuna alınması için ihlal içeren yorumda Bildir seçeneğini seçin.',
        'Hesap Bildirme veya Engelleme: İlgili kullanıcının Profil sayfasını açın; bildirmek için Bayrak simgesine, iletişimi anında kesmek için Engelle simgesine dokunun.',
      ],
      allowedExamples: [
        'Uygun ihlal kategorisini seçerek oltalama dolandırıcılığı videolarını veya nefret yorumlarını bildirmek.',
        'Rahatsız edici hesaplardan gelen mesajları hemen durdurmak için Profil veya Ayarlar’dan Engelle özelliğini kullanmak.',
      ],
      prohibitedExamples: [
        'Hiçbir ihlal yokken rakip üretici hesaplarını kapattırmak amacıyla toplu asılsız bildirim kampanyası yürütmek.',
      ],
    },
    {
      id: 'moderation-and-appeals',
      number: '10',
      title: 'Denetim Sistemi, Bildirim İncelemesi ve İtiraz',
      subtitle: 'Katmanlı güvenlik ve insan değerlendirmesine dayalı şeffaf uygulama.',
      summary:
        'JivLaw; erken önleme için otomatik tespiti, bağlam değerlendirmesi için insan moderatörleri ve politika denetimlerini birleştiren üç katmanlı güvenlik mimarisi kullanır.',
      details: [
        'Otomatik sistemler olası spam, oltalama veya riskli içerikleri hızla işaretler; ancak kalıcı hesap yaptırımları daima denetim günlüğüne kaydedilen insan incelemesinden geçer.',
        'Her kullanıcı bildirimi kanıtlar, eğitici/gazetecilik bağlamı ve hesap geçmişi dikkate alınarak tarafsızca değerlendirilir.',
        'İtiraz Hakkı: İçeriğinizin hatalı kaldırıldığını veya hesabınızın yanlışlıkla kısıtlandığını düşünüyorsanız Yardım Merkezi üzerinden bağlamı açıklayarak itiraz başvurusu yapabilirsiniz.',
      ],
      allowedExamples: [
        'Videonun güvenlik eğitimi veya olgusal haber niteliği taşıdığını açıklayan kibar bir itiraz sunmak.',
      ],
      prohibitedExamples: [
        'Devam eden inceleme veya yaptırımdan kaçmak için sürekli yeni hesaplar açmak.',
      ],
    },
    {
      id: 'enforcement-sanctions',
      number: '11',
      title: 'Uyarılar, Özellik Kısıtlamaları, Askıya Alma ve Hesap Silme',
      subtitle: 'Adil, ölçülü, orantılı ve tutarlı yaptırım uygulaması.',
      summary:
        'Her ihlal, ağırlığına ve hesabın geçmiş ihlal kayıtlarına göre bilgilendirmeden kalıcı silmeye kadar adil ve tutarlı biçimde ele alınır.',
      details: [
        'Düzey 1 — Resmî Uyarı ve İçerik Kaldırma: İlk hafif ihlallerde uygulanır; ihlal eden içerik nedenini açıklayan bildirimle gizlenir veya silinir.',
        'Düzey 2 — Geçici Özellik Kısıtlaması: Video yükleme, canlı yayın, yorum yapma veya sohbet erişiminin geçici olarak sınırlandırılması (ör. 24 saat ile 7 gün arası).',
        'Düzey 3 — Geçici Hesap Askıya Alma: Uyarılara rağmen ihlaller tekrarlandığında hesap geçici olarak devre dışı bırakılır.',
        'Düzey 4 — Kalıcı Hesap Silme: Çok ağır ihlallerde (CSAE, gerçek şiddet tehdidi, örgütlü dolandırıcılık) veya tekrarlayan ağır ihlallerde derhal uygulanır.',
      ],
      allowedExamples: [
        'İlk uyarıyı alan bir kullanıcının sonraki içeriklerini düzelterek normal şekilde üretmeye devam etmesi.',
      ],
      prohibitedExamples: [
        'Birden fazla resmî uyarıyı dikkate almayıp spam, nefret söylemi veya dolandırıcılık paylaşımlarını yinelemek.',
      ],
    },
  ],
};
