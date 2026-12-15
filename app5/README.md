# 🏠 KosSpace

### Kelola Kos Lebih Praktis. Semua dalam Satu Tempat.

**KosSpace** adalah aplikasi berbasis web (SaaS) untuk membantu pemilik rumah kos mengelola operasional properti secara lebih praktis, terstruktur, dan efisien.

Dengan KosSpace, pemilik kos dapat mengelola kamar, penghuni, tagihan, pembayaran, pemeliharaan, dan keuangan melalui satu dashboard.

🌐 **Live Demo:** https://kosspace-software-manajemen-kos-anda.netlify.app/

- Jika baru menggunakan kosspace maka anda harus daftar akun dulu dengan meng klik (daftar sekarang) pada website
- Website ini benar-benar bisa menyimpan data anda, jadi jangan khawatir jika halaman ter refresh. Anda bisa login kembali menggunakan akun yang sudah di daftarkan.
- Website ini menggunakan fungsi satu akun hanya bisa mengelola 1 kos, jadi apabila anda mau mengelola kos lain anda harus mendaftar menggunakan email baru.
- Website ini telah memakai database dari supabase. Jadi tidak perlu khawatir data antara akun 1 dan 2 akan tercampur.
---

## ✨ Fitur

- 📊 **Dashboard** — Ringkasan informasi dan kondisi bisnis kos.
- 🏢 **Manajemen Kamar** — Mengelola kamar, harga sewa, dan fasilitas.
- 👥 **Manajemen Penghuni** — Mengelola data penghuni, masa sewa, dan status tinggal.
- 🧾 **Manajemen Tagihan** — Membuat dan mengelola tagihan penghuni.
- 💳 **Pembayaran** — Mencatat pembayaran tagihan.
- 🔧 **Pemeliharaan** — Mencatat laporan kerusakan dan biaya perbaikan.
- 💰 **Keuangan** — Mencatat pemasukan dan pengeluaran.
- 🔐 **Autentikasi** — Registrasi, login, dan logout menggunakan Supabase Auth.
- 🛡️ **Keamanan Data** — Menggunakan Row Level Security (RLS) untuk membatasi akses data setiap pengguna.

---

## 🛠️ Teknologi

| Teknologi | Kegunaan |
|---|---|
| HTML5 | Struktur aplikasi |
| CSS3 | Tampilan dan desain |
| JavaScript | Logika dan interaksi |
| Supabase | Backend, database, autentikasi |
| PostgreSQL | Sistem database |
| Netlify | Hosting dan deployment |

---

## 📂 Struktur Proyek

```text
KosSpace/
│
├── index.html
├── style.css
├── script.js
├── script-backup.js
├── supabase-config.example.js
├── .gitignore
└── README.md
```

---

## 🚀 Cara Menjalankan Proyek

### 1. Clone Repository

### 2. Masuk ke Folder Proyek

```bash
cd KosSpace
```

### 3. Buat Proyek Supabase Sendiri

KosSpace menggunakan Supabase sebagai backend. Oleh karena itu, setiap developer yang ingin menjalankan proyek ini wajib memiliki proyek Supabase sendiri.

Langkah-langkah:

1. Buat akun di [Supabase](https://supabase.com/).
2. Buat proyek Supabase baru.
3. Siapkan database dan tabel sesuai kebutuhan KosSpace.
4. Buka menu **Project Settings → API Keys**.
5. Salin **Project URL** dan **Publishable Key** milik proyek Supabase kamu sendiri.

**Penting:** Jangan menggunakan API Key milik developer asli KosSpace.

### 4. Konfigurasi Supabase

Bukaa `supabase-config.js` dan masukkan kredensial Supabase milikmu sendiri.

Contoh format konfigurasi:

```javascript
const SUPABASE_URL = "MASUKKAN_PROJECT_URL";
const SUPABASE_KEY = "MASUKKAN_PUBLISHABLE_KEY";
```

Sesuaikan nama variabel dan formatnya dengan struktur konfigurasi yang digunakan dalam kode aplikasi.

### 5. Jalankan Aplikasi

Buka folder proyek menggunakan Visual Studio Code.

Jalankan file `index.html` menggunakan ekstensi Live Server atau server lokal lainnya.

---

## 🔐 Keamanan dan Konfigurasi API

Setiap pengguna repository ini bertanggung jawab atas konfigurasi Supabase miliknya sendiri.

Beberapa hal yang perlu diperhatikan:

- Gunakan Supabase Project URL milik sendiri.
- Gunakan Supabase Publishable Key milik sendiri.
- Aktifkan dan konfigurasi Row Level Security (RLS).
- Jangan pernah memasukkan Secret Key atau Service Role Key ke dalam frontend.
- Jangan mengunggah file `supabase-config.js` yang berisi konfigurasi pribadi ke repository publik.
- Jangan membagikan password database atau kredensial rahasia lainnya.

File `supabase-config.js` sengaja tidak ditulis dengan API Key asli dalam repository karena setiap pengguna harus mengonfigurasikannya sendiri.

---

## 🌱 Rencana Pengembangan

KosSpace masih terus dikembangkan. Beberapa rencana pengembangan ke depan:

- Penyempurnaan fitur pengelolaan kos.
- Peningkatan keamanan dan performa aplikasi.
- Pengembangan sistem langganan (subscription).
- Integrasi payment gateway.
- Fitur dukungan atau donasi untuk kreator.
- Pengembangan fitur berdasarkan kebutuhan pengguna.

---

## 🎯 Tujuan Proyek

KosSpace dibuat untuk membantu pemilik rumah kos, khususnya pemilik kos skala kecil dan menengah, dalam mengelola bisnis kos secara lebih mudah melalui teknologi digital.

Harapannya, KosSpace dapat menjadi solusi pengelolaan kos yang bermanfaat bagi pemilik kos di Indonesia.

---

## 👨‍💻 Developer

**KosSpace** dikembangkan secara independen oleh Nesa Amelia sebagai proyek SaaS untuk pengelolaan rumah kos.

Dibangun dengan semangat belajar, berinovasi, dan menciptakan solusi digital yang bermanfaat.

---

## ⭐ Dukungan

Jika kamu merasa proyek ini bermanfaat:

- Berikan ⭐ Star pada repository ini.
- Bagikan kepada orang yang membutuhkan.
- Berikan masukan atau laporkan bug melalui Issues.

Terima kasih telah mengunjungi repository KosSpace!

**KosSpace — Kelola Kos Lebih Praktis.**
