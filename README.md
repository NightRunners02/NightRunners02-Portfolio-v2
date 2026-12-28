<div align="center">

# 🌌 NightRunners02 — Personal Developer Portfolio

**Modern, interactive developer portfolio powered by React, TypeScript, Tailwind CSS, Firebase Firestore CMS, Admin Dashboard, and live GitHub Analytics — ready for Vercel deployment.**

![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)
![Framer Motion](https://img.shields.io/badge/Motion-12-0055FF?style=for-the-badge&logo=framer&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Firestore_%26_Auth-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-8B5CF6?style=for-the-badge)

</div>

---

## 📑 Daftar Isi

1. [Tentang Proyek](#-tentang-proyek)
2. [Fitur Utama](#-fitur-utama)
3. [Teknologi yang Digunakan](#-teknologi-yang-digunakan)
4. [Arsitektur & Struktur Proyek](#-arsitektur--struktur-proyek)
5. [Model Data & Keamanan Firebase Firestore](#-model-data--keamanan-firebase-firestore)
6. [Panduan Instalasi Lokal](#-panduan-instalasi-lokal)
7. [Konfigurasi Firebase & Admin Dashboard](#-konfigurasi-firebase--admin-dashboard)
8. [Panduan Deploy ke Vercel](#-panduan-deploy-ke-vercel)
9. [Daftar Pustaka](#-daftar-pustaka)
10. [Lisensi & Kredit](#-lisensi--kredit)

---

## 🧭 Tentang Proyek

**NightRunners02 Portfolio** adalah aplikasi web portofolio pengembang *full-stack* yang dirancang untuk menampilkan perjalanan akademik, keahlian teknis, proyek *open-source* secara langsung dari GitHub, serta saluran komunikasi profesional yang terintegrasi dengan **Firebase Firestore**.

Dilengkapi **Admin Dashboard** yang dapat diakses melalui ikon kunci kecil pada bilah navigasi dan *footer*, pemilik portofolio dapat melakukan autentikasi Google untuk mengelola pesan masuk (*Contact Inbox*) sekaligus menyunting seluruh teks, gambar, tautan, keahlian, lini masa, dan pencapaian halaman utama secara dinamis tanpa perlu mengubah kode sumber atau melakukan *build* ulang.

---

## ✨ Fitur Utama

- **🎨 Antarmuka Glassmorphism Modern & Responsif**: Dukungan tema gelap/terang (*dark/light mode*), animasi gulir halus, latar belakang partikel interaktif, serta tata letak *mobile-first*.
- **🔐 Admin Login & Dashboard Terintegrasi**: Akses cepat melalui ikon gembok kecil di *Navbar* dan *Footer* menggunakan **Firebase Google Authentication** dengan verifikasi akun pemilik (`email_verified`).
- **🛠️ Dynamic Portfolio CMS (Firestore)**: Sunting langsung seluruh bagian utama dari dashboard:
  - *Hero* (badge status, sapaan, nama, daftar *role* ketik otomatis, latar gambar/GIF, tombol CTA)
  - *About* (judul, biografi, foto profil, pendidikan, *areas of focus*)
  - *Skills* (kategori dan daftar keahlian lengkap dengan persentase deterministik)
  - *Projects* & *GitHub Analytics* (judul, deskripsi, dan *username* sumber GitHub)
  - *Timeline* (pengalaman dan pencapaian akademik kronologis)
  - *Achievements* (kartu statistik dengan pilihan ikon)
  - *Contact*, *Brand*, dan *Footer*
- **📬 Formulir Kontak Berbasis Firebase Firestore**: Pengunjung dapat mengirim pesan langsung tanpa login; seluruh pesan disimpan di koleksi `contactMessages` dengan validasi ketat dan dapat ditriase (*new*, *read*, *replied*, *archived*) oleh admin di tab **Inbox**.
- **📊 Integrasi GitHub REST API Langsung**: Menampilkan repositori terbaru/acak, total repositori, total bintang, bahasa pemrograman dominan, dan grafik kontribusi lengkap dengan mekanisme *fallback* saat batas *rate limit* tercapai.
- **⚡ Siap Deploy ke Vercel**: Dilengkapi `vercel.json` dengan *SPA rewrite*, *caching* aset statis berjangka panjang, *security headers*, dan `Cross-Origin-Opener-Policy: same-origin-allow-popups` agar popup Google Sign-In Firebase berjalan mulus.
- **🛡️ Keamanan Berlapis (*Zero-Trust Rules*)**: Aturan keamanan Firestore (`firestore.rules`) memisahkan data publik dan PII pengunjung, memvalidasi tipe/ukuran/skema URL setiap *payload*, serta mencegah *shadow field injection*.

---

## 🛠️ Teknologi yang Digunakan

| Lapisan | Teknologi | Peran |
| --- | --- | --- |
| **Frontend** | React 19, TypeScript 5.8, Vite 6 | SPA modern dengan pengetikan statis & *bundling* cepat |
| **Styling & UI** | Tailwind CSS v4, Motion (Framer Motion), Lucide React | Desain *glassmorphism*, animasi transisi, dan ikon vektor |
| **Backend & BaaS** | Firebase Firestore, Firebase Auth, Express (`server.ts`) | Persistensi CMS, penyimpanan pesan kontak, autentikasi admin, dan rute server opsional |
| **API Eksternal** | GitHub REST API, `ghchart.rshah.org` | Data repositori, analitik akun, dan visualisasi grafik kontribusi |
| **Deployment** | Vercel (`vercel.json`) | Hosting CDN global dengan *security headers* dan *SPA routing* |
| **Quality & Security** | ESLint, `@firebase/eslint-plugin-security-rules`, `tsx` | Audit statis *security rules* dan verifikasi kontrak keamanan |

---

## 📂 Arsitektur & Struktur Proyek

```text
├── public / assets/                 # Aset statis pendukung
├── server/
│   └── gemini.ts                    # Utilitas server-side Gemini API (membaca process.env.GEMINI_API_KEY)
├── src/
│   ├── components/
│   │   ├── About.tsx                # Profil, pendidikan, dan bidang fokus (terhubung CMS)
│   │   ├── Achievements.tsx         # Kartu pencapaian & metrik (terhubung CMS)
│   │   ├── AdminDashboardModal.tsx  # Dashboard admin (Inbox + Editor CMS semua bagian)
│   │   ├── Contact.tsx              # Formulir kontak terhubung Firestore + tombol Owner Inbox
│   │   ├── ErrorBoundary.tsx        # Penanganan error React runtime
│   │   ├── Footer.tsx               # Footer dinamis + ikon kecil login admin
│   │   ├── GitHubAnalytics.tsx      # Statistik langsung & grafik kontribusi GitHub
│   │   ├── Hero.tsx                 # Bagian utama + efek typewriter (terhubung CMS)
│   │   ├── Navigation.tsx           # Navbar responsif, toggle tema, + ikon kecil login admin
│   │   ├── ParticlesBackground.tsx  # Latar belakang partikel interaktif
│   │   ├── Projects.tsx             # Etalase repositori GitHub terbaru & acak
│   │   ├── Skills.tsx               # Kategori keahlian & progress bar (terhubung CMS)
│   │   └── Timeline.tsx             # Lini masa pengalaman (terhubung CMS)
│   ├── contexts/
│   │   └── SiteContentContext.tsx   # Provider React untuk sinkronisasi CMS & status auth admin
│   ├── lib/
│   │   ├── contactSchema.ts         # Konstanta validasi & sanitasi formulir kontak
│   │   └── siteContentSchema.ts     # Skema default, sanitasi, & validasi konten CMS
│   ├── firebase.ts                  # Inisialisasi Firebase, Firestore DB, Auth, & error handler
│   ├── App.tsx                      # Root layout & integrasi provider
│   ├── index.css                    # Gaya global & konfigurasi Tailwind v4
│   └── main.tsx                     # Titik masuk React dengan ErrorBoundary
├── firebase-applet-config.json      # Konfigurasi klien web Firebase
├── firebase-blueprint.json          # Cetak biru skema data Firestore (IR)
├── firestore.rules                  # Aturan keamanan Firestore produksi
├── firestore.rules.test.ts          # Uji kontrak keamanan (Dirty Dozen payloads)
├── security_spec.md                 # Spesifikasi invarian & skenario serangan
├── vercel.json                      # Konfigurasi routing, caching, & headers untuk Vercel
├── eslint.config.js                 # Konfigurasi ESLint untuk audit firestore.rules
├── server.ts                        # Entry point server Express + Vite middleware
└── package.json                     # Dependensi & skrip build/lint/dev
```

---

## 🔒 Model Data & Keamanan Firebase Firestore

### Koleksi `contactMessages/{messageId}`
Menyimpan pesan yang dikirim pengunjung melalui formulir **Contact**.
- **Akses `create`**: Terbuka untuk pengunjung publik dengan validasi ketat (*whitelist* 7 *field*, format email valid, batas panjang teks, `status == 'new'`, serta *server timestamp* `request.time`).
- **Akses `get`, `list`, `update`, `delete`**: **Hanya admin terverifikasi** (`request.auth.token.email_verified == true && request.auth.token.email == 'funxyle@gmail.com'`). Pengunjung maupun akun Google lain tidak dapat membaca data PII pesan.

### Koleksi `siteContent/main`
Menyimpan seluruh konten tampilan utama portofolio (CMS).
- **Akses `get`**: Publik hanya untuk dokumen tunggal `main` (tanpa data sensitif; `list` dinonaktifkan).
- **Akses `create`, `update`, `delete`**: **Hanya admin terverifikasi**, dengan validasi struktur tiap bagian, batas ukuran *string* dan *array*, validasi skema URL aman (mencegah `javascript:`), serta pencatatan `updatedAt == request.time` dan `updatedBy == request.auth.uid`.

### Koleksi `siteRatings/{ratingId}`
Menyimpan rating bintang 5 dan ulasan pengunjung secara permanen tanpa data dummy.
- **Akses `create`**: Terbuka untuk semua pengunjung **tanpa perlu login** (validasi `rating` integer 1–5, nama 2–80 karakter atau *Anonymous*, komentar ≤ 1000 karakter, serta `adminReply` wajib kosong).
- **Akses `get` & `list`**: Publik (tidak menyimpan email/PII) dengan pembatasan kueri `limit <= 100`.
- **Akses `update` & `delete`**: **Hanya admin terverifikasi** untuk menulis, mengubah, atau menghapus `adminReply` (nilai `rating`, `name`, `comment`, dan `createdAt` bersifat *immutable*).

### Verifikasi Aturan Keamanan
```bash
# Audit statis aturan Firestore menggunakan ESLint security plugin
npx eslint firestore.rules

# Jalankan pengujian kontrak keamanan ("Dirty Dozen")
npx tsx firestore.rules.test.ts
```

> **Catatan Keamanan**: Sebelum mempublikasikan aplikasi secara luas, disarankan untuk meninjau ulang `firestore.rules` dan mempertimbangkan perlindungan tambahan seperti Firebase App Check / rate limiting untuk formulir kontak publik.

---

## 🚀 Panduan Instalasi Lokal

### Prasyarat
- [Node.js](https://nodejs.org/) v20 atau lebih baru
- Akun [Firebase](https://firebase.google.com/) (Firestore & Authentication Google aktif)

### Langkah Instalasi

```bash
# 1. Kloning repositori
git clone https://github.com/NightRunners02/portfolio-v2.git
cd portfolio-v2

# 2. Instal dependensi
npm install

# 3. Salin contoh variabel lingkungan (opsional jika menggunakan server.ts / Gemini API)
cp .env.example .env

# 4. Jalankan server pengembangan
npm run dev
```

Aplikasi akan tersedia di `http://localhost:3000`.

### Skrip Penting

| Perintah | Deskripsi |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan Express + Vite middleware (`tsx server.ts`) |
| `npm run build` | Membangun aset produksi ke direktori `dist/` |
| `npm run preview` | Meninjau hasil build produksi secara lokal |
| `npm run lint` | Menjalankan pemeriksaan tipe TypeScript (`tsc --noEmit`) |

---

## 🔑 Konfigurasi Firebase & Admin Dashboard

1. Pastikan file `firebase-applet-config.json` mengarah ke proyek Firebase dan `firestoreDatabaseId` Anda.
2. Aktifkan **Google Sign-In** pada menu **Firebase Console → Authentication → Sign-in method**.
3. Pastikan `firestore.rules` telah di-deploy ke database Firestore yang digunakan.
4. Untuk masuk ke **Admin Dashboard**, klik ikon **gembok kecil** (`🔒`) di sebelah kanan bilah navigasi atau di *footer*, lalu login menggunakan akun Google pemilik portofolio (`funxyle@gmail.com`).
5. Setelah masuk, ikon berubah menjadi **perisai aktif** (`🛡️`) dan Anda dapat:
   - Membuka tab **Inbox** untuk membaca, memfilter, mengubah status, atau menghapus pesan kontak.
   - Membuka tab **Hero / About / Skills / Projects / GitHub / Timeline / Achievements / Contact / Brand & Footer** untuk menyunting tampilan utama, lalu klik **Save Changes** agar perubahan langsung tersimpan di Firestore dan tampil ke seluruh pengunjung.

---

## ☁️ Panduan Deploy ke Vercel

Proyek ini sudah menyertakan file [`vercel.json`](./vercel.json) yang dioptimalkan untuk Vite + Firebase Auth.

1. *Push* repositori ini ke GitHub/GitLab/Bitbucket.
2. Masuk ke [Vercel Dashboard](https://vercel.com/dashboard), pilih **Add New → Project**, lalu impor repositori.
3. Konfigurasi build terdeteksi otomatis dari `vercel.json`:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Tambahkan *environment variable* jika menggunakan endpoint server opsional:
   - `GEMINI_API_KEY`: disimpan hanya di sisi server (jangan gunakan awalan `VITE_`).
5. Klik **Deploy**.
6. **Penting untuk Google Login Firebase**: Setelah mendapatkan domain Vercel (misalnya `https://nama-proyek.vercel.app`), buka **Firebase Console → Authentication → Settings → Authorized domains**, lalu tambahkan domain Vercel Anda agar popup login Google berfungsi tanpa error `auth/unauthorized-domain`.

---

## 📚 Daftar Pustaka

1. Meta Platforms, Inc. (2025). *React Documentation (v19)*. Diakses dari https://react.dev/
2. Microsoft Corporation. (2025). *TypeScript Handbook & Language Reference*. Diakses dari https://www.typescriptlang.org/docs/
3. Evan You & Vite Contributors. (2025). *Vite: Next Generation Frontend Tooling*. Diakses dari https://vite.dev/guide/
4. Tailwind Labs, Inc. (2025). *Tailwind CSS Documentation (v4)*. Diakses dari https://tailwindcss.com/docs
5. Motion Division. (2025). *Motion for React Documentation*. Diakses dari https://motion.dev/docs/react
6. Google LLC. (2025). *Firebase Documentation — Cloud Firestore & Web SDK*. Diakses dari https://firebase.google.com/docs/firestore
7. Google LLC. (2025). *Firebase Authentication for Web (Google Sign-In)*. Diakses dari https://firebase.google.com/docs/auth/web/google-signin
8. Google LLC. (2025). *Cloud Firestore Security Rules Reference*. Diakses dari https://firebase.google.com/docs/firestore/security/get-started
9. Vercel Inc. (2025). *Vercel Project Configuration (`vercel.json`) Documentation*. Diakses dari https://vercel.com/docs/projects/project-configuration
10. GitHub, Inc. (2025). *GitHub REST API Documentation*. Diakses dari https://docs.github.com/en/rest
11. Lucide Contributors. (2025). *Lucide Icons Documentation*. Diakses dari https://lucide.dev/
12. MDN Web Docs. (2025). *Cross-Origin-Opener-Policy (COOP) HTTP Header*. Mozilla Foundation. Diakses dari https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cross-Origin-Opener-Policy

---

## 📄 Lisensi & Kredit

Didistribusikan di bawah **Lisensi MIT**. Bebas digunakan, dimodifikasi, dan dikembangkan kembali dengan tetap mencantumkan atribusi penulis asli.

<div align="center">

**Dirancang & Dibangun oleh [NightRunners02](https://github.com/NightRunners02)**

[![GitHub Profile](https://img.shields.io/badge/GitHub-NightRunners02-181717?style=flat-square&logo=github)](https://github.com/NightRunners02)

</div>
