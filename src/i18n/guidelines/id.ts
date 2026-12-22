import type { CommunityGuidelinesTranslation } from '../types';

export const communityGuidelinesId: CommunityGuidelinesTranslation = {
  heroBadge: 'Standar Keamanan Komunitas Global',
  heroOfficialUpdate: 'Pembaruan Resmi JivLaw',
  heroTitle: 'Panduan Komunitas JivLaw',
  heroDescription:
    'Panduan ini disusun untuk menjaga JivLaw tetap menjadi ruang berkarya yang aman, inklusif, kreatif, dan menghormati hukum serta hak seluruh pengguna. Semua aturan diterapkan secara adil, transparan, dan konsisten bagi seluruh kreator maupun penonton.',
  menuDesc: 'Aturan keamanan konten, pelaporan, moderasi, dan sanksi komunitas',
  searchPlaceholder: 'Cari topik aturan (mis. hak cipta, siaran langsung, banding, spam)...',
  searchAria: 'Cari topik Panduan Komunitas',
  clearSearchAria: 'Hapus pencarian',
  quickNavHeading: 'Navigasi Cepat ({count} Kategori)',
  emptySearchTitle: 'Topik tidak ditemukan',
  emptySearchHint:
    'Coba kata kunci lain seperti "kekerasan", "hak cipta", "laporan", atau "sanksi".',
  showAllCategoriesBtn: 'Tampilkan Semua Kategori',
  sectionPrefix: 'BAGIAN',
  allowedExamplesTitle: 'Contoh yang Diperbolehkan',
  prohibitedExamplesTitle: 'Contoh Pelanggaran',
  footerCommitment:
    'Dengan menggunakan layanan JivLaw, seluruh pengguna berkomitmen menjaga etika komunitas, menghormati sesama kreator, serta mematuhi ketentuan hukum yang berlaku.',
  backToTopBtn: 'Kembali ke Atas',
  defaultBackLabel: 'Kembali',
  backToProfileBtn: 'Kembali ke Profil',
  backToSettingsBtn: 'Kembali ke Pengaturan',
  sections: [
    {
      id: 'allowed-vs-prohibited',
      number: '01',
      title: 'Konten yang Diperbolehkan dan Tidak Diperbolehkan',
      subtitle: 'Standar utama kreativitas, keamanan publik, dan integritas komunitas JivLaw.',
      summary:
        'JivLaw mendorong ekspresi kreatif yang autentik, informatif, menghibur, dan saling menghargai. Setiap konten yang dipublikasikan tidak boleh membahayakan keselamatan fisik, psikologis, maupun keamanan hukum pengguna lain.',
      details: [
        'Konten edukasi, seni, musik, komedi, kuliner, vlog harian, olahraga, dan ulasan produk sangat dianjurkan selama mematuhi hukum yang berlaku.',
        'Konten yang mempromosikan tindakan berbahaya terhadap diri sendiri, disinformasi medis/kedaruratan yang membahayakan nyawa, atau barang terlarang akan diturunkan.',
      ],
      allowedExamples: [
        'Video tutorial kreatif, edukasi literasi digital, tarian, atau liputan acara komunitas lokal.',
        'Konten hiburan dan tantangan aman yang tidak menyebabkan cedera atau kerusakan fasilitas umum.',
      ],
      prohibitedExamples: [
        'Tantangan berbahaya (choking challenge, berkendara ugal-ugalan, atau bermain api di area berisiko).',
        'Klaim pengobatan palsu yang melarang penanganan medis darurat atau penyebaran hoaks bencana.',
      ],
    },
    {
      id: 'harassment-violence',
      number: '02',
      title: 'Pelecehan, Perundungan, Ancaman, dan Kekerasan',
      subtitle: 'Perlindungan terhadap martabat manusia dan keselamatan pribadi.',
      summary:
        'JivLaw melarang segala bentuk perundungan (bullying), pelecehan terarah, intimidasi, doxxing, pemerasan, serta glorifikasi kekerasan atau tindakan menyakiti diri sendiri.',
      details: [
        'Dilarang menyerang individu atau kreator lain secara berulang melalui video, Duet/Stitch bernada menghina, komentar, maupun pesan pribadi.',
        'Penyebaran data pribadi sensitif tanpa izin (alamat rumah, nomor identitas, data perbankan, atau nomor telepon pribadi) merupakan pelanggaran berat.',
        'Konten yang menampilkan kekerasan ekstrem, penyiksaan hewan, atau dorongan bunuh diri tidak diperbolehkan.',
      ],
      allowedExamples: [
        'Kritik konstruktif terhadap karya publik, kebijakan, atau fenomena sosial tanpa serangan personal atau ancaman.',
        'Kampanye kesadaran kesehatan mental serta dukungan pemulihan bagi penyintas perundungan.',
      ],
      prohibitedExamples: [
        'Mengancam keselamatan fisik seseorang di kolom komentar atau mengajak pengikut menyerbu akun korban (brigading).',
        'Membocorkan alamat tempat tinggal atau nomor pribadi pengguna lain tanpa persetujuan (doxxing).',
      ],
    },
    {
      id: 'sexual-content',
      number: '03',
      title: 'Pornografi dan Konten Seksual Terlarang',
      subtitle: 'Menjaga ruang publik JivLaw aman bagi seluruh audiens umum.',
      summary:
        'Konten pornografi eksplisit, aktivitas seksual, fetisisme seksual, layanan prostitusi, serta penyebaran materi intim tanpa persetujuan (termasuk rekayasa AI/deepfake) dilarang keras di JivLaw.',
      details: [
        'Ketelanjangan eksplisit dan penggambaran aktivitas seksual dilarang di seluruh video, foto profil, sampul video, maupun siaran langsung.',
        'Pelarangan mencakup ajakan atau tautan menuju layanan seksual berbayar maupun konten eksplisit pihak ketiga.',
        'Penyebaran gambar atau video intim seseorang tanpa izin (non-consensual intimate imagery) berujung penghapusan akun permanen.',
      ],
      allowedExamples: [
        'Materi edukasi kesehatan reproduksi yang disampaikan secara ilmiah dan non-eksplisit.',
        'Dokumentasi seni rupa klasik, olahraga air, atau mode berpakaian wajar dalam konteks publik.',
      ],
      prohibitedExamples: [
        'Video atau gambar ketelanjangan eksplisit, adegan seksual, atau suara/teks erotis eksplisit.',
        'Promosi jasa pendampingan seksual di bio profil, caption, atau pesan langsung (Inbox).',
      ],
    },
    {
      id: 'child-safety',
      number: '04',
      title: 'Perlindungan Anak dan Keselamatan Pengguna',
      subtitle: 'Kebijakan nol toleransi demi keamanan anak di bawah umur.',
      summary:
        'JivLaw menerapkan kebijakan nol toleransi (zero tolerance) terhadap segala bentuk eksploitasi, pelecehan seksual anak (CSAE/CSAM), grooming, maupun konten yang membahayakan anak di bawah umur.',
      details: [
        'Setiap materi yang melibatkan seksualisasi anak di bawah umur—termasuk gambar, animasi, teks, atau tautan—akan langsung dihapus dan dilaporkan kepada otoritas berwenang sesuai hukum.',
        'Dilarang menghubungi anak di bawah umur untuk membujuk, memeras, atau meminta materi pribadi.',
        'Anak dan remaja tidak boleh terlibat dalam konten yang menampakkan bahaya fisik, konsumsi zat terlarang, atau eksploitasi komersial.',
      ],
      allowedExamples: [
        'Konten keluarga, aktivitas belajar, bakat seni/musik anak yang aman dengan pengawasan orang tua.',
        'Edukasi keselamatan digital bagi orang tua dan remaja untuk mencegah kejahatan siber.',
      ],
      prohibitedExamples: [
        'Segala bentuk materi eksploitasi anak, komentar bernada seksual terhadap anak di bawah umur, atau upaya grooming di Inbox.',
        'Merekam anak melakukan aksi fisik berisiko tinggi demi mencari tayangan atau hadiah.',
      ],
    },
    {
      id: 'hate-speech',
      number: '05',
      title: 'Ujaran Kebencian dan Diskriminasi',
      subtitle: 'Menghargai keberagaman suku, agama, ras, gender, dan latar belakang.',
      summary:
        'Kami tidak menoleransi ujaran kebencian yang merendahkan martabat, menstereotipkan secara berbahaya, atau menghasut kekerasan terhadap individu maupun kelompok berdasarkan identitas terlindungi.',
      details: [
        'Atribut terlindungi meliputi suku, ras, agama, keyakinan, kebangsaan, gender, disabilitas fisik/mental, usia, dan kondisi medis.',
        'Dilarang menggunakan hinaan, dehumanisasi, penyangkalan tragedi kemanusiaan, atau simbol organisasi kebencian/ekstremis.',
      ],
      allowedExamples: [
        'Diskusi sejarah, dialog lintas budaya, atau edukasi hak asasi manusia secara berimbang dan damai.',
        'Karya seni atau liputan jurnalistik yang mendokumentasikan upaya melawan diskriminasi tanpa mempromosikan kebencian.',
      ],
      prohibitedExamples: [
        'Menyebut kelompok etnis atau agama tertentu dengan istilah yang merendahkan atau menyamakan mereka dengan bahaya sosial.',
        'Menghasut pengucilan, pengusiran, atau kekerasan terhadap penyandang disabilitas maupun kelompok minoritas.',
      ],
    },
    {
      id: 'fraud-spam-illegal',
      number: '06',
      title: 'Penipuan, Spam, dan Aktivitas Ilegal',
      subtitle: 'Melindungi pengguna dari kejahatan finansial, phishing, dan manipulasi sistem.',
      summary:
        'JivLaw melarang penipuan finansial, tautan phishing, perjudian ilegal, perdagangan barang terlarang, spam otomatis, serta manipulasi metrik keterlibatan.',
      details: [
        'Transaksi Jivlo Market, dompet Koin, dan hadiah kreator wajib berjalan melalui fitur resmi dan jujur.',
        'Dilarang menggunakan bot, skrip otomatis, atau akun ganda untuk memanipulasi jumlah tontonan, suka, komentar, atau pengikut.',
        'Promosi perjudian online ilegal, narkotika, senjata ilegal, maupun layanan peretasan dilarang mutlak.',
      ],
      allowedExamples: [
        'Promosi usaha UMKM, karya digital, atau jasa legal di Jivlo Market dengan deskripsi dan harga yang jujur.',
        'Berbagi tautan portofolio atau toko resmi milik sendiri secara wajar tanpa spam massal.',
      ],
      prohibitedExamples: [
        'Mengirim tautan palsu bertema "Klaim Koin JivLaw Gratis" untuk mencuri data login pengguna.',
        'Mempromosikan situs judi, skema investasi penggandaan uang instan, atau membanjiri komentar secara berulang.',
      ],
    },
    {
      id: 'copyright-impersonation',
      number: '07',
      title: 'Pelanggaran Hak Cipta dan Penyalahgunaan Identitas',
      subtitle: 'Menghormati karya orisinal kreator serta keaslian setiap akun.',
      summary:
        'Hormati hak kekayaan intelektual kreator lain dan jangan pernah meniru identitas orang lain, figur publik, merek, maupun staf resmi JivLaw.',
      details: [
        'Unggah hanya video, audio, dan gambar yang Anda buat sendiri atau telah Anda peroleh hak penggunaannya (termasuk melalui katalog suara resmi & fitur Duet/Stitch JivLaw).',
        'Akun tidak boleh menggunakan nama, foto, atau bio yang menyesatkan seolah-olah merupakan akun resmi milik pihak lain atau perwakilan JivLaw.',
        'Akun parodi atau penggemar wajib menyatakan statusnya secara jelas pada bio sehingga tidak membingungkan pengguna.',
      ],
      allowedExamples: [
        'Menggunakan fitur Duet, Stitch, atau audio resmi JivLaw dengan memberikan kredit kepada kreator asal.',
        'Akun komunitas penggemar yang menuliskan label "Akun Penggemar" secara jelas di profil.',
      ],
      prohibitedExamples: [
        'Mengunduh video kreator lain lalu mengunggahnya ulang sebagai karya pribadi setelah menghapus atribusi.',
        'Memakai nama "Admin Resmi JivLaw" untuk meminta kode OTP WhatsApp atau kata sandi pengguna.',
      ],
    },
    {
      id: 'live-and-interaction',
      number: '08',
      title: 'Aturan Siaran Langsung dan Interaksi Pengguna',
      subtitle: 'Standar aman saat berinteraksi real-time melalui Live, Komentar, dan Inbox.',
      summary:
        'Siaran langsung (Live), kolom komentar, dan pesan Inbox harus menjadi ruang interaksi yang ramah, aman, dan bebas dari eksploitasi maupun gangguan.',
      details: [
        'Host Live bertanggung jawab memoderasi siarannya, termasuk membisukan (mute) atau mengeluarkan penonton yang melakukan pelecehan atau spam.',
        'Dilarang melakukan siaran langsung sambil mengemudi atau melakukan aktivitas yang membahayakan keselamatan diri dan orang lain.',
        'Dilarang menjanjikan imbalan palsu atau memaksa penonton mengirim Koin/Hadiah melalui tekanan emosional atau penipuan.',
      ],
      allowedExamples: [
        'Sesi tanya jawab kreator, pertunjukan musik akustik, diskusi komunitas, atau demonstrasi memasak secara langsung.',
        'Host menggunakan fitur moderasi penonton untuk menjaga kenyamanan obrolan Live.',
      ],
      prohibitedExamples: [
        'Mengadakan Live dengan konten menipu seperti "Kirim hadiah untuk mengundi hadiah utama palsu".',
        'Mengirim pesan spam berulang atau pelecehan di Inbox pengguna yang menolak berinteraksi.',
      ],
    },
    {
      id: 'how-to-report',
      number: '09',
      title: 'Cara Melaporkan Video, Komentar, dan Akun',
      subtitle: 'Langkah cepat membantu menjaga komunitas JivLaw tetap aman dan terpercaya.',
      summary:
        'Setiap pengguna dapat melaporkan konten atau perilaku yang melanggar langsung dari aplikasi secara rahasia. Identitas pelapor tidak akan dibagikan kepada pihak terlapor.',
      details: [
        'Melaporkan Video: Pada halaman Feed atau pemutar video, ketuk tombol Bagikan / Opsi Lainnya lalu pilih ikon Laporkan (Bendera), pilih jenis pelanggaran, dan kirim.',
        'Melaporkan Komentar: Buka laci komentar pada video terkait, pilih opsi Laporkan pada komentar yang melanggar agar masuk antrean peninjauan.',
        'Melaporkan atau Memblokir Akun: Buka halaman Profil pengguna yang bersangkutan, lalu ketuk ikon Laporkan (Bendera) untuk melaporkan akun atau ikon Blokir untuk menghentikan interaksi seketika.',
      ],
      allowedExamples: [
        'Melaporkan video penipuan tautan palsu atau komentar ujaran kebencian dengan memilih kategori pelanggaran yang sesuai.',
        'Menggunakan fitur Blokir di Profil atau Pengaturan untuk langsung menghentikan pesan atau akses dari akun pengganggu.',
      ],
      prohibitedExamples: [
        'Menyalahgunakan fitur laporan secara massal dan palsu untuk menjatuhkan akun kreator pesaing tanpa adanya pelanggaran.',
      ],
    },
    {
      id: 'moderation-and-appeals',
      number: '10',
      title: 'Sistem Moderasi, Peninjauan Laporan, dan Banding',
      subtitle: 'Proses penegakan transparan berbasis keamanan berlapis dan peninjauan manusia.',
      summary:
        'JivLaw menerapkan arsitektur keamanan tiga lapis yang menggabungkan sistem deteksi otomatis untuk pencegahan dini, moderator manusia untuk evaluasi konteks, serta audit pengawasan kebijakan.',
      details: [
        'Sistem otomatis membantu menandai potensi spam, phishing, atau konten berisiko agar cepat diperiksa, namun sanksi akun permanen selalu melalui verifikasi kebijakan dan peninjauan manusia yang tercatat dalam audit log.',
        'Setiap laporan dari pengguna ditinjau secara objektif berdasarkan bukti, konteks edukatif/jurnalistik, dan rekam jejak akun.',
        'Hak Banding: Jika konten Anda diturunkan atau akun dibatasi dan Anda yakin terjadi kekeliruan, Anda berhak mengajukan peninjauan ulang (banding) melalui Pusat Bantuan dengan menjelaskan konteks karya Anda.',
      ],
      allowedExamples: [
        'Mengajukan banding yang sopan dengan menyertakan penjelasan bahwa video merupakan edukasi keselamatan atau berita faktual.',
      ],
      prohibitedExamples: [
        'Membuat akun baru berulang kali untuk menghindari peninjauan atau sanksi yang sedang berlangsung (ban evasion).',
      ],
    },
    {
      id: 'enforcement-sanctions',
      number: '11',
      title: 'Peringatan, Pembatasan Fitur, Penangguhan, hingga Penghapusan Akun',
      subtitle: 'Penerapan sanksi yang adil, terukur, proporsional, dan konsisten.',
      summary:
        'Setiap pelanggaran ditindak secara adil dan konsisten sesuai tingkat keparahan serta riwayat pelanggaran akun, mulai dari edukasi hingga penghapusan permanen.',
      details: [
        'Tingkat 1 — Peringatan Resmi & Penghapusan Konten: Diberikan pada pelanggaran ringan pertama; konten yang melanggar disembunyikan atau dihapus disertai notifikasi alasan pelanggaran.',
        'Tingkat 2 — Pembatasan Fitur Sementara: Pembatasan akses mengunggah video, siaran langsung (Live), mengirim komentar, atau chat sementara waktu (misalnya 24 jam hingga 7 hari).',
        'Tingkat 3 — Penangguhan Akun Sementara: Akun dinonaktifkan sementara apabila pelanggaran terus berulang setelah peringatan diberikan.',
        'Tingkat 4 — Penghapusan Akun Permanen: Diterapkan langsung untuk pelanggaran sangat berat (CSAE, ancaman kekerasan nyata, penipuan terorganisir) atau pelanggaran berat berulang.',
      ],
      allowedExamples: [
        'Pengguna yang menerima peringatan tingkat awal memperbaiki konten berikutnya dan tetap dapat berkarya secara normal.',
      ],
      prohibitedExamples: [
        'Mengabaikan beberapa kali peringatan resmi lalu mengulangi unggahan spam, ujaran kebencian, atau penipuan serupa.',
      ],
    },
  ],
};
