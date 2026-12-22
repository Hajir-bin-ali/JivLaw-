# JivLaw — Platform Media Sosial Video Pendek Futuristik

**JivLaw** adalah platform media sosial video pendek vertikal 9:16 berdesain **Holographic Glass & Aurora Rainbow**, dirancang untuk kelancaran tinggi di perangkat Android, iOS, tablet, maupun desktop, serta siap dipasang sebagai Progressive Web App (PWA).

## Fitur Utama

- **Pembuka & Onboarding Halus**: Splash screen animasi kristal hologram JivLaw, slide pengenalan interaktif, serta akses masuk/daftar.
- **Autentikasi Lengkap**: Daftar email, login password ter-hash (`bcryptjs`), verifikasi email, lupa & reset password, sesi persisten, serta dukungan Google OAuth Supabase apabila dikonfigurasi.
- **Beranda Video Feed 9:16**: Pemutaran otomatis berbasis viewport (IntersectionObserver), satu video aktif pada satu waktu, tab *Live*, *Untuk Anda*, dan *Mengikuti*, tombol **Bintang Suka** dengan efek partikel bintang/kupu-kupu/bunga, komentar berulir, simpan, bagikan, unduh dengan watermark JivLaw, serta kontrol audio mute/unmute.
- **Halaman Temukan**: Pencarian real-time untuk akun, video, hashtag, dan musik, lengkap dengan riwayat pencarian yang dapat dihapus dan filter kategori.
- **Kamera & Editor Video**: Akses kamera depan/belakang rasio 9:16 melalui Browser MediaDevices API (tanpa zoom paksa), dukungan unggah galeri, durasi 15d–5m, timer, kecepatan, trim awal/akhir, teks & subtitle, filter aurora, dan pengaturan audio.
- **Live Streaming**: Preview kamera langsung, filter visual, multi-guest panel, komentar & hadiah virtual realtime via WebSocket, serta ringkasan siaran. *(Catatan: Relay CDN RTMP/HLS eksternal memerlukan konfigurasi provider streaming di `.env`.)*
- **Inbox & Notifikasi Realtime**: Pesan pribadi teks/gambar/video/emoji secara realtime via WebSocket, status baca, balasan pesan, dan daftar notifikasi terintegrasi.
- **Profil, Dompet DEMO, JivLaw Shop & Pengaturan**: Profil kreator lengkap, dompet koin simulasi berlabel **DEMO**, katalog JivLaw Shop dengan status pesanan jujur (menunggu payment gateway), serta pengaturan tema Aurora Gelap / Pearl Terang, bahasa, privasi, dan riwayat.

## Instalasi Lokal

1. Salin berkas konfigurasi:
   ```bash
   cp .env.example .env
   ```
2. Pasang dependensi:
   ```bash
   npm install
   ```
3. Jalankan server pengembangan (Express + WebSocket + Vite pada port 3000):
   ```bash
   npm run dev
   ```
4. Buka `http://localhost:3000` di peramban.

## Koneksi Supabase (Opsional untuk Produksi Skala Besar)

1. Buat proyek baru di [Supabase](https://supabase.com).
2. Buka **SQL Editor** dan jalankan seluruh isi berkas `supabase/schema.sql`.
3. Isi variabel berikut pada `.env` (atau Environment Variables Vercel):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Aktifkan Google OAuth di *Authentication → Providers* pada dashboard Supabase jika ingin memakai tombol Masuk dengan Google.

## Deployment ke Vercel / Produksi

1. Hubungkan repositori ke GitHub lalu impor di Vercel atau platform Node.js.
2. Untuk build statis frontend: `npm run build`.
3. Untuk server penuh (API + WebSocket): jalankan `npm run build` diikuti `npm start`.
4. Pastikan variabel lingkungan dari `.env.example` telah dikonfigurasi tanpa menyertakan `SUPABASE_SERVICE_ROLE_KEY` ke sisi klien (`VITE_*`).
