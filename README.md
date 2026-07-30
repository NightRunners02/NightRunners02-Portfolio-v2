# 🌌 Portofolio Pribadi NightRunners02

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer-Black?style=for-the-badge&logo=framer&logoColor=blue)

Selamat datang di repositori resmi portofolio pengembang pribadi saya! Proyek ini adalah aplikasi web modern, sangat responsif, dan interaktif yang dirancang untuk memamerkan perjalanan, keterampilan teknis, dan proyek saya yang mencakup **Rekayasa Perangkat Lunak, Ilmu Data, dan AI/ML**.

---

## ✨ Fitur

- **🚀 Bagian Hero Interaktif:** Kesan pertama yang mencolok dengan tipografi animasi, tata letak responsif, dan latar belakang partikel yang menarik.
- **📱 Desain Sepenuhnya Responsif:** Dibuat dengan cermat untuk semua ukuran layar. Menampilkan tata letak grid 2x2 khusus yang dioptimalkan untuk perangkat seluler dan navigasi seluler yang mulus.
- **📊 Integrasi GitHub Langsung:** Secara otomatis mengambil dan menampilkan data repositori GitHub real-time dan analitik akun menggunakan GitHub REST API. Termasuk penanganan data cadangan saat batas nilai API (rate limit) tercapai.
- **✨ Animasi Lanjutan:** Transisi halaman yang lancar, bilah kemajuan terkait gulir (scroll progress bar), dan animasi masuk bertahap yang didukung oleh Framer Motion.
- **💼 Garis Waktu Pengalaman Mendetail:** Etalase kronologis dari latar belakang pendidikan (Teknik Informatika) dan upaya profesional, khususnya dalam Ilmu Data dan Riset NLP.
- **🛠️ Etalase Keterampilan Dinamis:** Keterampilan teknis yang dikategorikan (Frontend, Backend, AI/ML, Ilmu Data) divisualisasikan dengan bilah kemajuan beranimasi.
- **🎨 UI Glassmorphism Modern:** Estetika yang bersih dan canggih memanfaatkan Tailwind CSS, kartu kaca tembus pandang (glass cards), dan palet warna ungu yang kohesif.

---

## 🛠️ Teknologi yang Digunakan (Tech Stack)

Proyek ini dibangun dengan teknologi web modern untuk memastikan kinerja, pengalaman pengembang, dan skalabilitas yang optimal:

### **Frontend**
*   **[React 18](https://react.dev/)** - Pustaka UI Inti (Komponen Fungsional & Hooks)
*   **[TypeScript](https://www.typescriptlang.org/)** - Pengetikan statis untuk kode yang kuat
*   **[Vite](https://vitejs.dev/)** - Alat pembuat dan server pengembangan secepat kilat

### **Gaya & Animasi**
*   **[Tailwind CSS](https://tailwindcss.com/)** - Kerangka kerja CSS utilitas pertama untuk pengembangan UI yang cepat
*   **[Framer Motion](https://www.framer.com/motion/)** - Pustaka animasi siap produksi untuk React
*   **[Lucide React](https://lucide.dev/)** - Ikonografi yang indah & konsisten

### **API**
*   **[GitHub REST API](https://docs.github.com/en/rest)** - Digunakan untuk mengambil data repositori langsung dan statistik pengguna.

---

## 📂 Struktur Proyek

```text
├── src/
│   ├── components/            # Komponen UI yang dapat digunakan kembali
│   │   ├── About.tsx          # Bagian tentang saya & pendidikan
│   │   ├── Contact.tsx        # Formulir kontak dan tautan sosial
│   │   ├── Footer.tsx         # Footer halaman
│   │   ├── GitHubAnalytics.tsx# Pelacak statistik GitHub langsung
│   │   ├── Hero.tsx           # Bagian pendaratan utama
│   │   ├── Navigation.tsx     # Navbar atas yang responsif & menu seluler
│   │   ├── ParticlesBackground.tsx # Latar belakang interaktif
│   │   ├── Projects.tsx       # Etalase repositori GitHub (grid dinamis)
│   │   └── Skills.tsx         # Keterampilan teknis dengan bilah kemajuan
│   │   └── Timeline.tsx       # Garis waktu pengalaman
│   ├── App.tsx                # Komponen aplikasi utama & pembungkus tata letak
│   ├── main.tsx               # Titik masuk
│   ├── index.css              # Gaya global & konfigurasi Tailwind
├── index.html                 # Templat HTML
├── package.json               # Metadata proyek dan dependensi
├── tailwind.config.js         # Konfigurasi Tailwind
├── tsconfig.json              # Konfigurasi TypeScript
└── vite.config.ts             # Konfigurasi Vite
```

---

## 🚀 Mulai Menggunakan

Untuk mendapatkan salinan lokal dan menjalankannya, ikuti langkah-langkah sederhana ini:

### Prasyarat
Pastikan Anda telah menginstal [Node.js](https://nodejs.org/) di mesin Anda.

### Instalasi

1. **Kloning repositori**
   ```bash
   git clone https://github.com/NightRunners02/portfolio-v2.git
   ```
2. **Navigasi ke direktori proyek**
   ```bash
   cd portfolio-v2
   ```
3. **Instal dependensi**
   ```bash
   npm install
   ```
4. **Mulai server pengembangan**
   ```bash
   npm run dev
   ```
5. **Buka browser Anda**
   Navigasi ke `http://localhost:3000` untuk melihat aplikasi.

---

## 🔧 Membangun untuk Produksi

Untuk membuat versi produksi yang dioptimalkan:

```bash
npm run build
```
Ini akan menghasilkan direktori `dist/` yang berisi aset yang diperkecil dan dioptimalkan siap untuk diterapkan.

Untuk melihat pratinjau versi produksi secara lokal:
```bash
npm run preview
```

---

## 💡 Implementasi Kunci

*   **Bilah Kemajuan Gulir:** Bilah kemajuan tetap di bagian atas area pandang yang melacak posisi gulir pengguna, diimplementasikan menggunakan hook `useScroll` dan `useSpring` dari Framer Motion.
*   **Degradasi API yang Anggun:** Komponen `Projects` dan `GitHubAnalytics` menyertakan penanganan kesalahan yang kuat. Jika batas nilai API GitHub tercapai, aplikasi dengan anggun kembali ke sekumpulan data dummy yang telah ditentukan sebelumnya, memastikan UI tetap terisi dan berfungsi.
*   **Grid Mobile-First:** UI secara ekstensif menggunakan awalan responsif Tailwind (`md:`, `lg:`) untuk merestrukturisasi data padat (seperti grid keterampilan 2x2 di perangkat seluler) menjadi tata letak yang lebih luas di monitor desktop.

---

## 📄 Lisensi

Didistribusikan di bawah Lisensi MIT. Lihat `LICENSE` untuk informasi lebih lanjut.

---
*Dirancang & Dibangun oleh [NightRunners02](https://github.com/NightRunners02)*
