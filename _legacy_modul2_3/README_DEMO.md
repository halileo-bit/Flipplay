# 🎬 FlipPlay Backend Engine - Demo Modul 3 (OOP PHP)

Proyek ini adalah prototipe engine backend sederhana untuk studi kasus **FlipPlay** yang dikembangkan menggunakan bahasa pemrograman **PHP** dengan paradigma **Object-Oriented Programming (OOP)**. Simulasi dijalankan melalui command-line interface (CLI) / terminal.

---

## 📌 Pemenuhan Seluruh Ketentuan Demo

| No | Ketentuan Demo | Penerapan dalam Kode |
| :--- | :--- | :--- |
| 1 | **Minimal tiga class** | Terdapat **5 class**: `Media` (Abstract), `VideoMedia`, `ReadingMedia`, `Library`, dan `User`. |
| 2 | **Menerapkan constructor (`__construct`)** | Setiap class memiliki `__construct()`. Subclass memanggil `parent::__construct()`. |
| 3 | **Memiliki property dan method** | Setiap class memiliki atribut data relevan dan method getter/setter serta logika bisnis. |
| 4 | **Access modifier secara tepat** | `protected` pada atribut kelas induk, `private` pada atribut khusus/enkapsulasi, dan `public` pada interface method. |
| 5 | **Inheritance & struktur class yang rapi** | `VideoMedia` dan `ReadingMedia` mewarisi class `Media` dengan implementasi Polimorfisme (`getDetails()`, `consume()`, `getType()`). |
| 6 | **Type hinting dan return type** | Seluruh parameter method dan tipe kembalian didefinisikan secara ketat (`declare(strict_types=1)`). |
| 7 | **Namespace untuk organisasi class** | Menggunakan namespace `namespace FlipPlay;` pada seluruh class di folder `src/`. |
| 8 | **File utama `index.php` sebagai entry point** | File [`index.php`](file:///e:/Programing%20Coding/Web%20K/modul3/tugas/index.php) menjalankan seluruh alur simulasi secara otomatis. |

---

## 📂 Struktur File

```text
tugas/
├── src/
│   ├── Media.php         # Abstract Base Class (Induk Media FlipPlay)
│   ├── VideoMedia.php    # Subclass Media Video (Anime/Movie/Series)
│   ├── ReadingMedia.php  # Subclass Media Bacaan (Manga/Light Novel)
│   ├── Library.php       # Class pengelola katalog media utama
│   └── User.php          # Class pengelola profil & koleksi pengguna
├── index.php             # Entry point simulasi backend via CLI
└── README_DEMO.md        # Panduan dan dokumentasi demo
```

---

## 🔄 Alur Simulasi yang Dijalankan

Simulasi pada [`index.php`](file:///e:/Programing%20Coding/Web%20K/modul3/tugas/index.php) mencakup 5 tahapan yang diminta:
1. **Menambahkan media ke dalam library**: Registrasi konten video streaming dan bacaan digital ke dalam katalog library.
2. **Menampilkan daftar media yang tersedia**: Menampilkan tabel seluruh media aktif beserta tipe, judul, rating, dan status.
3. **Mencari media berdasarkan judul**: Pencarian kata kunci (berhasil maupun skenario saat tidak ditemukan).
4. **Menampilkan informasi detail suatu media**: Menampilkan detail spesifik polimorfik antara media video vs media bacaan.
5. **Menampilkan koleksi media milik pengguna**: Menambah ke watchlist pribadi, mencegah duplikasi, menampilkan koleksi, simulasi konsumsi media (play/read), serta pencatatan log riwayat aktivitas.

---

## ▶️ Cara Menjalankan Simulasi

Jalankan perintah berikut di terminal:

```bash
php index.php
```
