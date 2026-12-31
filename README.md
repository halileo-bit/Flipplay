# 🎬 FlipPlay — REST API (Laravel 12) & Frontend Integration

## 📌 Deskripsi Proyek

**FlipPlay** adalah aplikasi web full-stack portal manajemen katalog hiburan untuk konten **Video Streaming** (anime, film, serial) dan **Digital Reading** (manga dan bacaan digital), yang memungkinkan pengunjung menelusuri katalog hiburan yang sudah dipublikasikan, pengguna mengelola daftar tontonan/bacaan pribadinya, dan kreator mengelola konten, status publikasi (`Draft` / `Published`), serta cover thumbnail melalui dashboard **Creator Studio**.

Aplikasi ini dibangun menggunakan arsitektur terpisah (*decoupled*):
- **Backend REST API (Laravel 12)**: Menyediakan endpoint autentikasi **JWT (`Bearer Token`)**, pembatasan hak akses berbasis peran (**RBAC** untuk `user` dan `creator`), manajemen publikasi konten (`draft` dan `published`) yang ditetapkan oleh backend, validasi terstruktur melalui Form Request & API Resource, penyimpanan relasional MySQL (*users*, *media*, *media_user*), unggah file cover/thumbnail ke storage publik, serta dukungan **CORS**.
- **Frontend SPA (Vite + Vanilla ES Modules)**: Antarmuka web satu halaman (*Single Page Application*) yang responsif untuk menjelajahi katalog, melihat detail media beserta daftar penyimpannya, mengelola koleksi tontonan/bacaan pribadi lengkap dengan status dan catatan, serta mengelola konten dan status publikasinya melalui **Creator Studio**.

---

## 📁 Struktur Proyek

```text
Flipplay/
├── app/                                   # Controller, Model Eloquent, Form Request, Resource, Middleware
├── config/
│   ├── auth.php                           # Konfigurasi guard JWT ('api')
│   ├── cors.php                           # Konfigurasi CORS untuk akses cross-origin frontend
│   └── jwt.php                            # Konfigurasi JWT Auth
├── database/
│   ├── migrations/                        # Tabel users, media, media_user, role, thumbnail_path, publication_status
│   └── seeders/FlipPlaySeeder.php         # Seeder akun demo (creator & user), katalog awal, dan contoh koleksi
├── routes/api.php                         # Definisi seluruh endpoint REST API (25 route)
├── frontend/                              # Aplikasi Frontend SPA (Vite + Vanilla ES Modules)
│   ├── .env.example                       # Contoh konfigurasi VITE_API_BASE_URL
│   ├── index.html                         # Entry HTML semantik & modal dialog native
│   ├── package.json                       # Script dev/build Vite
│   └── src/                               # Config, auth, api wrapper, router, navbar, components, pages
├── .env.example                           # Contoh konfigurasi environment backend Laravel
├── FlipPlay_API.postman_collection.json   # Koleksi Postman untuk pengujian seluruh endpoint API
└── README.md                              # Dokumentasi proyek
```

---

## 🚀 Langkah Instalasi, Konfigurasi, dan Menjalankan Proyek

Pastikan **PHP 8.2+**, **Composer**, **MySQL** (misalnya melalui XAMPP), serta **Node.js & npm** sudah terpasang dan aktif.

### 1. Instalasi & Konfigurasi Backend (Laravel 12)

1. Masuk ke folder root proyek:
   ```bash
   cd Flipplay
   ```
2. Install dependensi PHP:
   ```bash
   composer install
   ```
3. Salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
4. Sesuaikan konfigurasi database MySQL, URL aplikasi, CORS, dan JWT di dalam file `.env` (pastikan database `flipplay` sudah dibuat terlebih dahulu di MySQL / phpMyAdmin):
   ```env
   APP_URL=http://127.0.0.1:8000

   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=flipplay
   DB_USERNAME=root
   DB_PASSWORD=

   CORS_ALLOWED_ORIGINS=*
   JWT_ALGO=HS256
   ```
5. Generate application key dan JWT secret (jika `APP_KEY` atau `JWT_SECRET` di `.env` masih kosong):
   ```bash
   php artisan key:generate
   php artisan jwt:secret
   ```
6. Jalankan migrasi tabel dan seeder data awal:
   ```bash
   php artisan migrate:fresh --seed
   ```
7. Buat symbolic link storage agar file thumbnail yang diunggah dapat diakses melalui URL publik (`/storage/...`):
   ```bash
   php artisan storage:link
   ```
8. Jalankan server backend Laravel:
   ```bash
   php artisan serve
   ```
   Backend aktif di: **`http://127.0.0.1:8000`** (API base URL: `http://127.0.0.1:8000/api`).

---

### 2. Instalasi, Konfigurasi & Menjalankan Frontend (Vite SPA)

1. Buka terminal baru dan masuk ke folder `frontend`:
   ```bash
   cd Flipplay/frontend
   ```
2. Install dependensi frontend:
   ```bash
   npm install
   ```
3. Salin `frontend/.env.example` menjadi `frontend/.env`:
   ```bash
   cp .env.example .env
   ```
   Pastikan isi `frontend/.env` mengarah ke URL REST API backend Laravel:
   ```env
   VITE_API_BASE_URL=http://127.0.0.1:8000/api
   ```
4. Jalankan server pengembangan Vite:
   ```bash
   npm run dev
   ```
   Frontend aktif di: **`http://localhost:5173`** (atau alamat port Vite yang tampil di terminal).

---

## 🔐 Akun Demo (`user` dan `creator`)

Database seeder menyediakan 4 akun demo berikut (password untuk semua akun: **`password123`**):

| Nama | Email | Password | Role | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| **Creator Studio** | `creator@flipplay.test` | `password123` | `creator` | Memiliki akses penuh ke halaman **Creator Studio** (CRUD, manajemen publikasi `Draft`/`Published` & upload cover) serta Koleksi Saya. |
| **Fikri Maulana** | `fikri@flipplay.test` | `password123` | `user` | Pengguna biasa; dapat menjelajahi katalog dan mengelola koleksi pribadi (tidak dapat mengakses Creator Studio). |
| **Alya Putri** | `alya@flipplay.test` | `password123` | `user` | Pengguna biasa dengan koleksi media awal. |
| **Rizky Pratama** | `rizky@flipplay.test` | `password123` | `user` | Pengguna biasa tanpa koleksi awal (cocok untuk uji tambah koleksi dari nol). |

---

## ✨ Daftar Fitur yang Diimplementasikan & Cara Penggunaannya

### 1. Katalog Media, Pencarian & Detail Konten
- **Deskripsi**: Halaman utama (`/`) menampilkan daftar seluruh media lengkap dengan cover/thumbnail, badge tipe (`Video Streaming` / `Digital Reading`), genre, rating, tahun rilis, status ketersediaan, serta modal detail yang memuat informasi lengkap (*video details* / *reading details*), URL file API, dan daftar pengguna yang menyimpan media tersebut.
- **Cara Menggunakan**:
  1. Buka **`http://localhost:5173`** (dapat diakses publik tanpa login).
  2. Gunakan kolom **Cari Judul Media** dan/atau dropdown **Filter Tipe** lalu klik **Cari** untuk menyaring daftar, atau klik **Muat Ulang** untuk mengatur ulang filter.
  3. Klik tombol **Detail** pada kartu media mana pun untuk melihat informasi lengkap dan daftar penyimpannya.

### 2. Autentikasi JWT & Pembatasan Peran (RBAC)
- **Deskripsi**: Sistem registrasi, login, dan logout berbasis token **JWT** (`Authorization: Bearer <token>`), lengkap dengan pemutusan sesi (*token blacklist*) saat logout dan pembatasan halaman SPA maupun endpoint API antara role `user` dan `creator`.
- **Cara Menggunakan**:
  1. Klik **Register** (`/register`) untuk membuat akun baru (otomatis mendapat role `user`), atau klik **Login** (`/login`) menggunakan salah satu akun demo di atas.
  2. Token dan data pengguna tersimpan di sesi browser sehingga navbar menyesuaikan menu (**Koleksi Saya** untuk semua user login, ditambah **Creator Studio** khusus `creator`).
  3. Klik **Logout** pada navbar untuk mengakhiri sesi dan mem-blacklist token aktif.

### 3. Koleksi Media Pribadi (`Koleksi Saya`) dengan Status & Catatan
- **Deskripsi**: Setiap pengguna yang sudah login dapat menyimpan media favorit ke daftar koleksinya, menandai progres melalui **Status Koleksi**, serta menambahkan **Catatan/Notes** pribadi (dengan validasi anti-duplikasi HTTP `422`).
- **Cara Menggunakan**:
  1. Di halaman **Katalog**, klik **Simpan ke Koleksi** pada kartu media yang diinginkan.
  2. Pilih status (`Saved`, `Watching`, `Reading`, atau `Completed`) dan isi **Catatan / Notes** (opsional, maksimal 255 karakter), lalu klik **Simpan ke Koleksi**.
  3. Buka menu **Koleksi Saya** (`/collection`) untuk melihat seluruh media tersimpan beserta status dan catatannya; klik **Detail** untuk melihat detail media, atau **Hapus dari Koleksi** untuk menghapus dengan dialog konfirmasi.

### 4. Creator Studio (CRUD Konten, Upload Cover & Manajemen Publikasi)
- **Deskripsi**: Panel pengelolaan katalog khusus role **`creator`** (`/creator-studio`) untuk menambah konten, mengelola status publikasi (`draft` dan `published`), mengubah data, mengunggah/mengganti cover/thumbnail (`jpg`, `jpeg`, `png`, `webp`, maks 2 MB) dengan `FormData`, serta menghapus media.
- **Aturan Publikasi Konten**:
  - Setiap konten baru yang dibuat otomatis disetel oleh backend menjadi **`draft`** (`publication_status = 'draft'`).
  - Konten **`draft`** tetap tersimpan di database dan dapat dikelola/pratinjau di **Creator Studio**, namun tidak muncul di katalog publik (`GET /api/media`), mengembalikan `404` pada detail publik (`GET /api/media/{media}`), dan tidak dapat ditambahkan ke koleksi user.
  - Perubahan status publikasi (`draft` ↔ `published`) hanya diizinkan untuk role **`creator`** melalui endpoint khusus publikasi (`PATCH /api/creator/media/{media}/publication`).
- **Cara Menggunakan**:
  1. Login menggunakan `creator@flipplay.test` (`password123`), lalu buka menu **Creator Studio**.
  2. **Tambah Konten Baru**: Isi formulir metadata media, sertakan file **Cover / Thumbnail** (opsional), lalu klik **Tambah Konten ke FlipPlay**. Konten otomatis masuk daftar Creator Studio dengan badge **`Draft`**.
  3. **Kelola Publikasi (`Publish` / `Set Draft`)**: Gunakan dropdown **Filter Status** (`Semua Status`, `Draft`, `Published`) untuk menyaring konten, lalu klik **`Publish`** agar konten tayang di katalog publik FlipPlay atau **`Set Draft`** untuk menarik kembali konten dari katalog publik.
  4. **Upload Cover, Detail, Edit & Hapus**: Klik **Upload Cover** untuk unggah cepat gambar cover, **Detail** untuk pratinjau lengkap termasuk status publikasinya, **Edit** untuk memperbarui metadata, atau **Hapus** untuk menghapus media beserta file cover-nya dari disk `public`.

---

## 📡 Dokumentasi Endpoint API

Base URL lokal: `http://127.0.0.1:8000/api`

| Method | Endpoint | Auth | Role | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Tidak | Semua | Registrasi akun baru (otomatis mendapat role `user`). |
| `POST` | `/api/auth/login` | Tidak | Semua | Autentikasi email & password, mengembalikan token JWT, `expires_in`, dan data user beserta `role`. |
| `GET` | `/api/auth/me` | Bearer JWT | `user`, `creator` | Mengambil profil pengguna yang sedang login dari token JWT. |
| `POST` | `/api/auth/logout` | Bearer JWT | `user`, `creator` | Keluar dari sesi dan mem-blacklist token JWT aktif. |
| `GET` | `/api/media` | Tidak | Semua | Menampilkan katalog media FlipPlay berstatus **`published`** (mendukung filter `?title=`, `?search=`, `?type=`, `?genre=`, `?is_available=`). |
| `GET` | `/api/media/{media}` | Tidak | Semua | Menampilkan detail media **`published`** beserta daftar penyimpannya (mengembalikan `404` jika masih **`draft`**). |
| `GET` | `/api/users` | Bearer JWT | `user`, `creator` | Menampilkan daftar pengguna beserta jumlah koleksi masing-masing. |
| `GET` | `/api/users/{user}` | Bearer JWT | `user`, `creator` | Menampilkan detail profil pengguna beserta koleksi medianya. |
| `PUT/PATCH` | `/api/users/{user}` | Bearer JWT | `user`, `creator` | Memperbarui data profil pengguna. |
| `GET` | `/api/users/{user}/collection` | Bearer JWT | `user`, `creator` | Menampilkan koleksi media pribadi milik pengguna tertentu (hanya menampilkan konten **`published`**). |
| `POST` | `/api/users/{user}/collection` | Bearer JWT | `user`, `creator` | Menambahkan media **`published`** ke koleksi pribadi pengguna (duplikat `422`, konten `draft` `404`). |
| `DELETE` | `/api/users/{user}/collection/{media}` | Bearer JWT | `user`, `creator` | Menghapus media dari koleksi pengguna (HTTP `404` jika media tidak ada di koleksi). |
| `GET` | `/api/creator/media` | Bearer JWT | `creator` | Menampilkan seluruh media di Creator Studio (`draft` dan `published`, mendukung filter `?publication_status=draft\|published`). |
| `POST` | `/api/creator/media` | Bearer JWT | `creator` | Menambahkan media baru dengan status awal otomatis **`draft`** dari backend (mendukung `FormData` dan upload `thumbnail`). |
| `GET` | `/api/creator/media/{media}` | Bearer JWT | `creator` | Menampilkan detail media di Creator Studio (termasuk konten berstatus **`draft`**). |
| `PUT/PATCH` | `/api/creator/media/{media}` | Bearer JWT | `creator` | Memperbarui metadata media di Creator Studio (tanpa mengubah `publication_status`). |
| `PATCH/PUT` | `/api/creator/media/{media}/publication` | Bearer JWT | `creator` | Mengubah `publication_status` konten (`draft` ↔ `published`; `422` jika status tidak valid, `403` untuk role `user`). |
| `DELETE` | `/api/creator/media/{media}` | Bearer JWT | `creator` | Menghapus media beserta file thumbnail-nya dari disk `public`. |
| `POST` | `/api/creator/media/{media}/thumbnail` | Bearer JWT | `creator` | Mengunggah atau mengganti file cover/thumbnail media (`jpg`, `jpeg`, `png`, `webp`, maks 2 MB) menggunakan `FormData`. |
| `POST` | `/api/media` | Bearer JWT | `creator` | Menambahkan media baru (status awal **`draft`**, dibatasi khusus `creator`). |
| `PUT/PATCH` | `/api/media/{media}` | Bearer JWT | `creator` | Memperbarui media (dibatasi khusus `creator`). |
| `DELETE` | `/api/media/{media}` | Bearer JWT | `creator` | Menghapus media (dibatasi khusus `creator`). |
| `POST` | `/api/users` | Bearer JWT | `creator` | Membuat user baru oleh `creator`. |
| `DELETE` | `/api/users/{user}` | Bearer JWT | `creator` | Menghapus akun user oleh `creator`. |

---

## 🧪 Pengujian

### 1. Pengujian Backend Otomatis (PHPUnit)
```bash
php artisan test
```

### 2. Pengujian API via Postman/Bruno
1. Buka aplikasi **Postman/Bruno**.
2. Klik **Import** dan pilih file [`FlipPlay_API.postman_collection.json`](FlipPlay_API.postman_collection.json).
3. Variabel `{{baseUrl}}` default mengarah ke `http://127.0.0.1:8000/api`.
4. Jalankan request pada folder **1. Autentikasi JWT** untuk mengisi otomatis variabel `{{userToken}}` dan `{{creatorToken}}`, lalu uji endpoint Public, Protected Collection, dan **4. Creator Studio** (termasuk skenario manajemen publikasi `4.12`–`4.16`: penolakan detail draft `404`, publish/unpublish via `PATCH`, penolakan role `user` `403`, serta validasi `422`).

### 3. Build Frontend Production Check
```bash
cd frontend
npm run build
```
