import type { CommunityGuidelinesTranslation } from '../types';

export const communityGuidelinesMs: CommunityGuidelinesTranslation = {
  heroBadge: 'Piawaian Keselamatan Komuniti Global',
  heroOfficialUpdate: 'Dasar Rasmi JivLaw',
  heroTitle: 'Garis Panduan Komuniti JivLaw',
  heroDescription:
    'Garis panduan ini memastikan JivLaw kekal sebagai ruang kreatif yang selamat, inklusif serta menghormati undang-undang dan hak setiap pengguna. Semua peraturan dikuatkuasakan secara adil, telus dan konsisten untuk semua pencipta dan penonton.',
  menuDesc: 'Peraturan keselamatan kandungan, pelaporan, moderasi dan sekatan komuniti',
  searchPlaceholder: 'Cari topik dasar (cth: hak cipta, siaran langsung, rayuan, spam)...',
  searchAria: 'Cari topik Garis Panduan Komuniti',
  clearSearchAria: 'Kosongkan carian',
  quickNavHeading: 'Navigasi Pantas ({count} Kategori)',
  emptySearchTitle: 'Tiada topik sepadan ditemui',
  emptySearchHint:
    'Cuba kata kunci lain seperti "keganasan", "hak cipta", "lapor", atau "sekatan".',
  showAllCategoriesBtn: 'Papar Semua Kategori',
  sectionPrefix: 'BAHAGIAN',
  allowedExamplesTitle: 'Contoh Yang Dibenarkan',
  prohibitedExamplesTitle: 'Contoh Pelanggaran Yang Dilarang',
  footerCommitment:
    'Dengan menggunakan perkhidmatan JivLaw, semua pengguna bersetuju untuk menjaga etika komuniti, menghormati sesama pencipta dan mematuhi undang-undang yang berkuat kuasa.',
  backToTopBtn: 'Kembali ke Atas',
  defaultBackLabel: 'Kembali',
  backToProfileBtn: 'Kembali ke Profil',
  backToSettingsBtn: 'Kembali ke Tetapan',
  sections: [
    {
      id: 'allowed-vs-prohibited',
      number: '01',
      title: 'Kandungan Yang Dibenarkan dan Dilarang',
      subtitle: 'Piawaian teras kreativiti, keselamatan awam dan integriti komuniti JivLaw.',
      summary:
        'JivLaw menggalakkan ekspresi kreatif yang tulen, bermaklumat, menghiburkan dan saling menghormati. Kandungan yang diterbitkan tidak boleh sesekali membahayakan keselamatan fizikal, kesejahteraan psikologi atau keselamatan undang-undang orang lain.',
      details: [
        'Kandungan pendidikan, seni, muzik, komedi, video masakan, vlog harian, sukan dan ulasan produk dialu-alukan selagi mematuhi undang-undang yang berkuat kuasa.',
        'Kandungan yang menggalakkan perbuatan mencederakan diri sendiri, maklumat palsu perubatan atau kecemasan yang mengancam nyawa, atau barangan haram akan dipadamkan.',
      ],
      allowedExamples: [
        'Tutorial kreatif, pendidikan literasi digital, persembahan tarian atau liputan acara komuniti setempat.',
        'Hiburan dan cabaran selamat yang tidak menyebabkan kecederaan atau kerosakan harta benda awam.',
      ],
      prohibitedExamples: [
        'Cabaran berbahaya (permainan mencekik, pemanduan melulu atau bermain api di kawasan berisiko).',
        'Dakwaan penawar perubatan palsu yang menghalang rawatan kecemasan atau menyebarkan berita palsu bencana.',
      ],
    },
    {
      id: 'harassment-violence',
      number: '02',
      title: 'Gangguan, Buli, Ugutan dan Keganasan',
      subtitle: 'Melindungi maruah manusia dan keselamatan diri.',
      summary:
        'JivLaw melarang keras semua bentuk buli, gangguan bersasar, intimidasi, pendedahan maklumat peribadi (doxxing), pemerasan dan pemujaan keganasan atau perbuatan mencederakan diri.',
      details: [
        'Jangan menyerang individu atau sesama pencipta secara berulang melalui video, Duet/Stitch yang menghina, komen atau mesej terus.',
        'Berkongsi maklumat peribadi sensitif tanpa kebenaran (alamat rumah, nombor pengenalan, maklumat perbankan atau nombor telefon peribadi) adalah pelanggaran berat.',
        'Kandungan yang memaparkan keganasan melampau, kekejaman terhadap haiwan atau dorongan bunuh diri dilarang sama sekali.',
      ],
      allowedExamples: [
        'Kritikan membina terhadap karya awam, dasar atau isu sosial tanpa serangan peribadi atau ugutan.',
        'Kempen kesedaran kesihatan mental dan sokongan pemulihan untuk mangsa buli.',
      ],
      prohibitedExamples: [
        'Mengugut keselamatan fizikal seseorang di ruangan komen atau menghasut pengikut untuk mengganggu akaun mangsa secara beramai-ramai.',
        'Membocorkan alamat rumah atau nombor telefon peribadi pengguna lain tanpa kebenaran (doxxing).',
      ],
    },
    {
      id: 'sexual-content',
      number: '03',
      title: 'Pornografi dan Kandungan Seksual Terlarang',
      subtitle: 'Memastikan JivLaw selamat dan sesuai untuk khalayak umum.',
      summary:
        'Pornografi eksplisit, aksi seksual, kandungan fetisy seksual, perkhidmatan pelacuran dan media intim tanpa persetujuan (termasuk rekaan AI/deepfake) dilarang keras di JivLaw.',
      details: [
        'Kebogelan eksplisit dan gambaran aksi seksual dilarang pada video, foto profil, kulit video dan siaran langsung.',
        'Larangan ini termasuk pelawaan atau pautan kepada perkhidmatan seksual berbayar dan kandungan eksplisit pihak ketiga.',
        'Menyebarkan imej atau video intim tanpa kebenaran mengakibatkan pemadaman akaun secara kekal serta-merta.',
      ],
      allowedExamples: [
        'Bahan pendidikan kesihatan reproduktif yang bersifat saintifik dan tidak eksplisit.',
        'Dokumentasi seni halus klasik, sukan air atau kandungan fesyen yang sopan dalam konteks awam.',
      ],
      prohibitedExamples: [
        'Video atau imej kebogelan eksplisit, adegan seksual atau audio/teks erotik yang lucah.',
        'Mempromosikan perkhidmatan pengiring dewasa di bio profil, kapsyen atau mesej terus (Peti Masuk).',
      ],
    },
    {
      id: 'child-safety',
      number: '04',
      title: 'Perlindungan Kanak-kanak dan Keselamatan Pengguna',
      subtitle: 'Dasar toleransi sifar bagi melindungi golongan bawah umur.',
      summary:
        'JivLaw menguatkuasakan dasar toleransi sifar yang ketat terhadap sebarang bentuk eksploitasi kanak-kanak, bahan penderaan seksual kanak-kanak (CSAE/CSAM), pengantunan seksual (grooming) atau kandungan yang membahayakan kanak-kanak.',
      details: [
        'Sebarang bahan yang melibatkan seksualisasi golongan bawah umur—termasuk imej, animasi, teks atau pautan—akan dipadamkan serta-merta dan dilaporkan kepada pihak berkuasa undang-undang.',
        'Menghubungi golongan bawah umur untuk memujuk, memaksa, memeras ugut atau meminta media peribadi dilarang sama sekali.',
        'Kanak-kanak dan remaja tidak boleh dipaparkan dalam kandungan yang menunjukkan bahaya fizikal, penggunaan bahan terlarang atau eksploitasi komersial.',
      ],
      allowedExamples: [
        'Kandungan mesra keluarga, aktiviti pembelajaran serta bakat seni atau muzik kanak-kanak yang selamat dengan pengawasan ibu bapa.',
        'Pendidikan keselamatan digital untuk ibu bapa dan remaja bagi mencegah jenayah siber.',
      ],
      prohibitedExamples: [
        'Sebarang bahan eksploitasi kanak-kanak, komen berbaur seksual terhadap kanak-kanak atau cubaan pengantunan di Peti Masuk.',
        'Merakam kanak-kanak melakukan aksi lagak berisiko tinggi demi tontonan atau hadiah.',
      ],
    },
    {
      id: 'hate-speech',
      number: '05',
      title: 'Ucapan Kebencian dan Diskriminasi',
      subtitle: 'Menghormati kepelbagaian etnik, agama, kaum, jantina dan latar belakang.',
      summary:
        'Kami tidak bertolak ansur terhadap ucapan kebencian yang merendahkan martabat manusia, menyebarkan stereotaip berbahaya atau menghasut keganasan terhadap individu atau kumpulan berdasarkan sifat yang dilindungi.',
      details: [
        'Sifat yang dilindungi merangkumi etnik, kaum, agama, kepercayaan, kewarganegaraan, jantina, ketidakupayaan fizikal atau mental, umur dan keadaan perubatan.',
        'Kata-kata penghinaan, penafian kemanusiaan, penafian kekejaman sejarah serta simbol kumpulan kebencian atau ekstremis adalah dilarang.',
      ],
      allowedExamples: [
        'Perbincangan sejarah yang seimbang, dialog antara budaya atau pendidikan hak asasi manusia secara aman.',
        'Karya seni atau kewartawanan yang mendokumentasikan usaha menentang diskriminasi tanpa menyebarkan kebencian.',
      ],
      prohibitedExamples: [
        'Memanggil kumpulan etnik atau agama dengan gelaran menghina atau menyamakan mereka sebagai ancaman masyarakat.',
        'Menghasut peminggiran, pengusiran atau keganasan terhadap golongan kurang upaya atau komuniti minoriti.',
      ],
    },
    {
      id: 'fraud-spam-illegal',
      number: '06',
      title: 'Penipuan, Spam dan Aktiviti Haram',
      subtitle: 'Melindungi pengguna daripada jenayah kewangan, pancingan data dan manipulasi platform.',
      summary:
        'JivLaw melarang penipuan kewangan, pautan pancingan data (phishing), perjudian haram, perdagangan barangan terlarang, spam automatik dan manipulasi interaksi palsu.',
      details: [
        'Transaksi Jivlo Market, aktiviti dompet Syiling dan pemberian hadiah kepada pencipta mesti dijalankan secara jujur melalui ciri rasmi.',
        'Penggunaan bot, skrip automatik atau berbilang akaun untuk memanipulasi tontonan, suka, komen atau pengikut adalah dilarang.',
        'Mempromosikan perjudian dalam talian haram, narkotik, senjata haram atau perkhidmatan penggodaman dilarang sama sekali.',
      ],
      allowedExamples: [
        'Mempromosikan perniagaan kecil, karya digital atau perkhidmatan sah di Jivlo Market dengan harga dan penerangan yang jujur.',
        'Berkongsi pautan portfolio atau kedai rasmi anda sendiri secara munasabah tanpa spam pukal.',
      ],
      prohibitedExamples: [
        'Menghantar pautan palsu yang mendakwa "Syiling JivLaw Percuma" untuk mencuri butiran log masuk pengguna.',
        'Mempromosikan laman perjudian, skim penipuan pelaburan ganda segera atau membanjiri komen berulang kali.',
      ],
    },
    {
      id: 'copyright-impersonation',
      number: '07',
      title: 'Pelanggaran Hak Cipta dan Penyamaran Identiti',
      subtitle: 'Menghormati karya asal pencipta dan ketulenan akaun.',
      summary:
        'Hormati hak harta intelek pencipta lain dan jangan sekali-kali menyamar sebagai orang lain, tokoh awam, jenama atau kakitangan rasmi JivLaw.',
      details: [
        'Hanya muat naik video, audio dan imej yang anda hasilkan sendiri atau mempunyai kebenaran untuk menggunakannya (termasuk katalog bunyi rasmi JivLaw dan ciri Duet/Stitch).',
        'Akaun tidak boleh menggunakan nama, gambar atau bio yang mengelirukan dengan mendakwa sebagai profil rasmi pihak lain atau wakil JivLaw.',
        'Akaun parodi atau peminat mesti menyatakan status mereka dengan jelas dalam bio supaya pengguna tidak terkeliru.',
      ],
      allowedExamples: [
        'Menggunakan Duet, Stitch atau audio rasmi JivLaw sambil memberi kredit kepada pencipta asal.',
        'Akaun komuniti peminat yang dilabel dengan jelas sebagai "Akaun Peminat" dalam bio profil.',
      ],
      prohibitedExamples: [
        'Memuat turun video pencipta lain dan memuat naik semula sebagai karya sendiri selepas membuang kredit.',
        'Menggunakan nama seperti "Pentadbir Rasmi JivLaw" untuk meminta kod OTP WhatsApp atau kata laluan pengguna.',
      ],
    },
    {
      id: 'live-and-interaction',
      number: '08',
      title: 'Peraturan Siaran Langsung dan Interaksi Pengguna',
      subtitle: 'Piawaian keselamatan untuk interaksi masa nyata melalui Live, Komen dan Peti Masuk.',
      summary:
        'Siaran langsung, ruangan komen dan mesej Peti Masuk mestilah kekal sebagai ruang mesra dan selamat bebas daripada eksploitasi atau gangguan.',
      details: [
        'Hos Live bertanggungjawab menyelia siaran mereka, termasuk membisukan atau mengeluarkan penonton yang mengganggu orang lain atau melakukan spam.',
        'Dilarang bersiaran langsung sambil memandu atau melakukan aktiviti yang membahayakan diri sendiri atau orang lain.',
        'Menjanjikan ganjaran palsu atau mendesak penonton menghantar Syiling/Hadiah melalui paksaan emosi atau penipuan adalah dilarang.',
      ],
      allowedExamples: [
        'Sesi Soal Jawab pencipta, persembahan muzik akustik, perbincangan komuniti atau demonstrasi masakan secara langsung.',
        'Hos menggunakan alat kawalan penonton bagi memastikan sembang Live kekal selesa.',
      ],
      prohibitedExamples: [
        'Mengendalikan siaran Live berunsur penipuan seperti "Hantar hadiah untuk menyertai cabutan hadiah utama palsu."',
        'Menghantar spam atau gangguan berulang ke Peti Masuk pengguna yang enggan berinteraksi.',
      ],
    },
    {
      id: 'how-to-report',
      number: '09',
      title: 'Cara Melaporkan Video, Komen dan Akaun',
      subtitle: 'Langkah pantas membantu mengekalkan komuniti JivLaw yang selamat dan dipercayai.',
      summary:
        'Setiap pengguna boleh melaporkan kandungan atau tingkah laku yang melanggar peraturan secara sulit terus dari dalam aplikasi. Identiti pelapor tidak akan didedahkan kepada pihak yang dilaporkan.',
      details: [
        'Melaporkan Video: Pada Suapan atau pemain video, ketik butang Kongsi / Pilihan Lain, pilih ikon Lapor (Bendera), pilih jenis pelanggaran dan hantar.',
        'Melaporkan Komen: Buka laci komen pada video, pilih Lapor pada komen yang melanggar untuk memasukkannya ke barisan semakan moderasi.',
        'Melaporkan atau Menyekat Akaun: Buka halaman Profil pengguna tersebut, kemudian ketik ikon Lapor (Bendera) untuk melaporkan akaun atau Sekat untuk menghentikan semua interaksi serta-merta.',
      ],
      allowedExamples: [
        'Melaporkan video penipuan pancingan data atau komen ucapan kebencian dengan memilih kategori pelanggaran yang sepadan.',
        'Menggunakan fungsi Sekat di Profil atau Tetapan untuk menghentikan mesej atau akses daripada akaun yang mengganggu serta-merta.',
      ],
      prohibitedExamples: [
        'Menyelaras laporan palsu beramai-ramai untuk menjatuhkan akaun pencipta pesaing sedangkan tiada pelanggaran berlaku.',
      ],
    },
    {
      id: 'moderation-and-appeals',
      number: '10',
      title: 'Sistem Moderasi, Semakan Laporan dan Rayuan',
      subtitle: 'Penguatkuasaan telus disokong keselamatan berlapis dan semakan manusia.',
      summary:
        'JivLaw menggunakan seni bina keselamatan tiga lapis yang menggabungkan pengesanan automatik untuk pencegahan awal, moderator manusia untuk menilai konteks dan audit pengawasan dasar.',
      details: [
        'Sistem automatik menandakan potensi spam, pancingan data atau kandungan berisiko untuk pemeriksaan pantas, manakala sekatan akaun kekal sentiasa memerlukan pengesahan dasar dan semakan manusia yang direkodkan dalam log audit.',
        'Setiap laporan pengguna disemak secara objektif berdasarkan bukti, konteks pendidikan/kewartawanan dan sejarah akaun.',
        'Hak Merayu: Jika kandungan anda dipadamkan atau akaun anda disekat dan anda percaya berlaku kesilapan, anda boleh memohon semakan semula (rayuan) melalui Pusat Bantuan dengan menerangkan konteks anda.',
      ],
      allowedExamples: [
        'Mengemukakan rayuan secara sopan yang menjelaskan bahawa video tersebut memaparkan pendidikan keselamatan atau laporan berita berfakta.',
      ],
      prohibitedExamples: [
        'Mencipta akaun baharu berulang kali bagi mengelak semakan atau sekatan yang sedang berjalan (pengelakan sekatan).',
      ],
    },
    {
      id: 'enforcement-sanctions',
      number: '11',
      title: 'Amaran, Sekatan Ciri, Penggantungan dan Pemadaman Akaun',
      subtitle: 'Penguatkuasaan yang adil, berperingkat, seimbang dan konsisten.',
      summary:
        'Setiap pelanggaran ditangani secara adil dan konsisten mengikut tahap keseriusan serta sejarah pelanggaran akaun, daripada nasihat peringatan hingga pemadaman kekal.',
      details: [
        'Tahap 1 — Amaran Rasmi & Pemadaman Kandungan: Dikeluarkan untuk pelanggaran ringan kali pertama; kandungan melanggar disembunyikan atau dipadamkan bersama pemberitahuan sebabnya.',
        'Tahap 2 — Sekatan Ciri Sementara: Had sementara ke atas muat naik video, siaran Live, komen atau sembang (contohnya 24 jam hingga 7 hari).',
        'Tahap 3 — Penggantungan Akaun Sementara: Akaun dinyahaktifkan sementara apabila pelanggaran berterusan selepas amaran diberikan.',
        'Tahap 4 — Pemadaman Akaun Kekal: Dikenakan serta-merta bagi pelanggaran berat (eksploitasi kanak-kanak, ancaman keganasan sebenar, penipuan terancang) atau kesalahan serius berulang.',
      ],
      allowedExamples: [
        'Pengguna yang menerima amaran awal membetulkan muat naik seterusnya dan terus berkarya seperti biasa.',
      ],
      prohibitedExamples: [
        'Mengabaikan beberapa amaran rasmi dan mengulangi spam, ucapan kebencian atau muat naik penipuan yang sama.',
      ],
    },
  ],
};
