## SakuKampus — Pencatat Keuangan Pribadi Mahasiswa

SakuKampus adalah aplikasi web pencatat keuangan pribadi yang dirancang khusus untuk membantu mahasiswa mengelola uang saku bulanan, mengontrol batas anggaran, memantau laju pengeluaran harian (*burn rate*), serta mencegah pemborosan melalui analisis data empiris.

## Latar Belakang Masalah

Mahasiswa sering kali kesulitan mengendalikan keuangan bulanan karena pengeluaran harian berskala kecil (seperti makan, kopi/jajanan, transportasi, dan kebutuhan kuliah) menumpuk tanpa disadari. Selain itu, pencatatan manual atau aplikasi keuangan umum jarang memberikan peringatan dini mengenai seberapa cepat uang bulanan akan habis sebelum akhir bulan maupun membandingkannya dengan pola pengeluaran riil mahasiswa.

## Fitur yang Tersedia Sesuai Spesifikasi

Catat Pemasukan & Pengeluaran (MVP Gratis)

Form cepat dengan toggle Pengeluaran / Pemasukan, format nominal Rupiah otomatis, tombol nominal cepat (+15rb, +25rb, +50rb, +100rb), tanggal, dan catatan.
Riwayat transaksi lengkap dengan filter tipe (Semua, Pengeluaran, Pemasukan), filter kategori, pencarian catatan, navigasi antar bulan, serta tombol hapus.
Data contoh mahasiswa otomatis terisi saat pertama dibuka, dan tersedia tombol Muat Data Contoh / Kosongkan Data di footer.

Kategori Khusus Mahasiswa

Pengeluaran: Makan & Minum, Kost & Utilitas, Transportasi, Kuliah & Buku, Hiburan & Nongkrong, Kebutuhan Lainnya.
Pemasukan: Uang Saku / Orang Tua, Beasiswa, Freelance / Part-time, Pemasukan Lainnya.

Batas Anggaran Bulanan

Progress bar visual dengan indikator status otomatis (Aman Terkendali, Mendekati Batas, Melebihi Batas).
Menampilkan nominal terpakai, batas bulanan, sisa anggaran, dan estimasi aman per hari hingga akhir bulan.
Tombol Atur Batas dengan pilihan cepat (Rp 1 jt – Rp 2,5 jt).

Ringkasan Grafik Sederhana

Grafik Donat (Kategori): Proporsi pengeluaran per kategori berbasis SVG interaktif (hover untuk melihat detail di tengah donat, klik kategori untuk memfilter riwayat transaksi).
Grafik Batang (Arus Kas): Perbandingan Pemasukan vs Pengeluaran serta pengeluaran mingguan (Mgg 1 – Mgg 4).

Model Pendapatan Freemium (Gratis vs Pro Mahasiswa)

Tampilan awal berada pada Paket Gratis (MVP) dengan fitur inti terbuka penuh.
Fitur Pro Mahasiswa (Rp 19.000/bulan atau Rp 149.000/tahun, hemat 35%) ditampilkan dengan badge PRO & preview terkunci, meliputi: Export CSV, Target Tabungan Mahasiswa, Batas Anggaran per Kategori, dan Kategori Kustom.
Tersedia tombol Coba Simulasi Pro (Demo) di modal maupun bagian paket bawah agar Anda bisa menguji langsung semua fitur premium (termasuk unduh file .csv nyata) tanpa memerlukan backend atau payment gateway.
