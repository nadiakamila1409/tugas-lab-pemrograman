# 🚀 PeluangKita — Portal Info Magang, Lomba & Beasiswa

**Live Demo Website:** https://peluangmahasiswa.netlify.app/

**PeluangKita** adalah aplikasi web interaktif yang dirancang untuk mempermudah mahasiswa dalam mencari, menyaring, memantau batas waktu pendaftaran (*deadline*), dan menyimpan berbagai informasi magang, kompetisi/lomba, serta beasiswa dalam satu portal terpusat. Website ini dibangun dengan tampilan modern dan responsif agar nyaman diakses melalui laptop maupun smartphone.

---

## 🎯 Tujuan Website Ini Dibuat
Informasi peluang seperti magang, lomba, dan beasiswa sering kali tersebar di banyak grup chat dan media sosial sehingga mudah terlewat oleh mahasiswa. **PeluangKita** dibuat untuk:
1. **Memusatkan informasi** magang, lomba, dan beasiswa dalam satu halaman yang rapi dan terstruktur.
2. **Mempercepat pencarian peluang** yang sesuai kebutuhan melalui fitur filter kategori, sistem pelaksanaan (`Remote`, `Hybrid`, `Offline`), serta pengurutan berdasarkan *deadline* terdekat.
3. **Membantu mahasiswa tidak ketinggalan *deadline*** dengan adanya indikator hitung mundur sisa hari dan fitur *bookmark* (simpan peluang).
4. **Menyediakan alur pengelolaan data yang sederhana** melalui Panel Admin terproteksi sehingga pembaruan informasi dapat dilakukan secara teratur.

---

## ✨ Fitur Utama
- **Pencarian & Filter Multi-Kriteria:**
  - Pencarian *real-time* berdasarkan judul, penyelenggara, lokasi, deskripsi, atau tag (seperti `#Paid`, `#BUMN`, `#Fully Funded`).
  - Filter berdasarkan kategori (`Magang`, `Lomba`, `Beasiswa`) dan sistem pelaksanaan (`Remote / Online`, `Hybrid`, `Offline / On-site`).
  - Pengurutan daftar berdasarkan *Deadline Terdekat*, *Terbaru Ditambahkan*, atau *Judul A–Z*.
- **Indikator Countdown Deadline:** Menampilkan sisa hari menuju penutupan pendaftaran secara otomatis beserta penanda warna untuk peluang yang segera tutup ($\le 7$ hari).
- **Statistik Cepat:** Ringkasan jumlah total peluang, peluang yang masih buka, peluang yang segera tutup, dan jumlah peluang tersimpan.
- **Bookmark / Simpan Peluang:** Pengunjung dapat menyimpan peluang favorit untuk dilihat kembali dengan cepat.
- **Dark Mode / Light Mode:** Pilihan tema gelap dan terang yang preferensinya tersimpan otomatis di browser.
- **Salin Info & Export CSV:** Tombol sekali klik untuk menyalin ringkasan dan link pendaftaran, serta fitur unduh seluruh daftar peluang ke file `.csv`.
- **Backup Data JSON (Admin):** Memungkinkan admin mengunduh cadangan seluruh data peluang dalam format `.json`.

---

## 🔐 Akses Panel Admin
Untuk menjaga agar pengelolaan data (tambah, edit, hapus, dan *reset* data demo) tidak bisa diakses sembarang orang, Panel Admin dilengkapi halaman login:

- **Username:** `admin`
- **Password:** `adminpeluangmahasiswa`

**Hak Akses Admin setelah login:**
- Menambahkan informasi magang, lomba, atau beasiswa baru beserta tag dan link pendaftaran.
- Mengedit (`✏️`) dan menghapus (`🗑️`) kartu peluang yang sudah tayang.
- Mengunduh cadangan data dalam format **JSON** (`Backup JSON`).
- Mengembalikan data ke daftar awal (`Reset Data Demo`).
- Sesi login tersimpan di `sessionStorage`, sehingga otomatis terkunci kembali saat tab browser ditutup atau saat menekan tombol **Logout Admin**.

---

## 🛠️ Teknologi yang Digunakan
- **Frontend:** HTML5, CSS3 (Flexbox, CSS Grid, Custom Properties), dan Vanilla JavaScript
- **Penyimpanan Client-Side:** `localStorage` (data peluang, bookmark, preferensi tema) & `sessionStorage` (sesi login admin)
- **Konfigurasi & Hosting:** `netlify.toml` & `_redirects`, di-deploy secara publik melalui **Netlify**

---
