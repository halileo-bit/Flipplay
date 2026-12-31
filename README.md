# 🎬 FlipPlay — REST API (Laravel 12) & Frontend Integration

## 📌 Deskripsi Proyek

**FlipPlay** adalah aplikasi web full-stack portal manajemen katalog hiburan untuk konten **Video Streaming** (anime, film, serial) dan **Digital Reading** (manga dan bacaan digital), yang memadukan pengelolaan katalog kreator dengan fitur komunitas ala IMDb seperti **galeri foto adegan** dan **ulasan pengguna ber-rating (1–10)**.

Aplikasi ini dibangun menggunakan arsitektur terpisah (*decoupled*):
- **Backend REST API (Laravel 12)**: Menyediakan endpoint autentikasi **JWT (`Bearer Token`)**, pembatasan hak akses berbasis peran (**RBAC** untuk `user` dan `creator`), validasi terstruktur melalui Form Request & API Resource, penyimpanan relasional MySQL (*users*, *media*, *media_user*, *media_photos*, *media_reviews*), unggah file cover & galeri ke storage publik, serta dukungan **CORS**.
- **Frontend SPA (Vite + Vanilla ES Modules)**: Antarmuka web satu halaman (*Single Page Application*) yang responsif dan interaktif untuk menjelajahi katalog, mengelola koleksi tontonan/bacaan pribadi, mengunggah dan menelusuri foto galeri dalam *Lightbox*, menulis ulasan beserta rating, serta mengelola konten katalog melalui **Creator Studio**.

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
│   ├── migrations/                        # Tabel users, media, media_user, media_photos, media_reviews, role, thumbnail_path
│   └── seeders/FlipPlaySeeder.php         # Seeder akun demo (creator & user), katalog awal, koleksi, dan contoh ulasan
├── routes/api.php                         # Definisi seluruh endpoint REST API (31 route)
├── frontend/                              # Aplikasi Frontend SPA (Vite + Vanilla ES Modules)
│   ├── .env.example                       # Contoh konfigurasi VITE_API_BASE_URL
│   ├── index.html                         # Entry HTML semantik & modal dialog native
│   ├── package.json                       # Script dev/build Vite
│   └── src/                               # Config, auth, api wrapper, router, navbar, components, pages
├── .env.example                           # Contoh konfigurasi environment backend Laravel
├── FlipPlay_API.postman_collection.json   # Koleksi Postman (Folder 1–6) untuk pengujian seluruh endpoint API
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
7. Buat symbolic link storage agar file thumbnail cover dan foto galeri dapat diakses melalui URL publik (`/storage/...`):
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
| **Creator Studio** | `creator@flipplay.test` | `password123` | `creator` | Akses penuh ke **Creator Studio** (CRUD media, upload cover), moderasi hapus foto galeri & ulasan siapa saja, serta Koleksi Saya. |
| **Fikri Maulana** | `fikri@flipplay.test` | `password123` | `user` | Pengguna biasa; dapat menjelajahi katalog, mengelola Koleksi Saya, mengunggah & menghapus foto galerinya sendiri, serta menulis/mengedit/menghapus ulasan miliknya. |
| **Alya Putri** | `alya@flipplay.test` | `password123` | `user` | Pengguna biasa dengan koleksi media dan contoh ulasan awal. |
| **Rizky Pratama** | `rizky@flipplay.test` | `password123` | `user` | Pengguna biasa tanpa koleksi dan ulasan awal (cocok untuk uji tambah koleksi/ulasan dari nol). |

---

## ✨ Daftar Fitur yang Diimplementasikan & Cara Penggunaannya

### 1. Katalog Media Interaktif, Pencarian & Filter
- **Deskripsi**: Halaman utama (`/`) menampilkan daftar seluruh media lengkap dengan cover/poster, badge tipe (`Video Streaming` / `Digital Reading`), genre, rating katalog, tahun rilis, status ketersediaan, jumlah foto galeri, serta jumlah & rata-rata rating ulasan pengguna.
- **Cara Menggunakan**:
  1. Buka **`http://localhost:5173`** (dapat diakses publik tanpa login).
  2. Gunakan kolom **Cari Judul Media** dan/atau dropdown **Filter Tipe** lalu klik **Cari** untuk menyaring daftar, atau **Muat Ulang** untuk mengatur ulang filter.
  3. Klik langsung **cover/poster**, **judul media**, atau tombol **Detail & Galeri** pada kartu mana pun untuk membuka modal detail lengkap media tersebut.

### 2. Autentikasi JWT & Pembatasan Peran (RBAC)
- **Deskripsi**: Sistem registrasi, login, dan logout berbasis token **JWT** (`Authorization: Bearer <token>`), lengkap dengan pemutusan sesi (*token blacklist*) saat logout dan pembatasan halaman/endpoint antara `user` dan `creator`.
- **Cara Menggunakan**:
  1. Klik **Register** (`/register`) untuk membuat akun baru (secara otomatis mendapat role `user`), atau klik **Login** (`/login`) menggunakan salah satu akun demo di atas.
  2. Token dan data pengguna tersimpan di sesi browser sehingga navbar menyesuaikan menu (**Koleksi Saya** untuk semua user login, ditambah **Creator Studio** khusus `creator`).
  3. Klik **Logout** pada navbar untuk mengakhiri sesi dan mem-blacklist token aktif.

### 3. Koleksi Media Pribadi (`Koleksi Saya`) dengan Status & Catatan
- **Deskripsi**: Setiap pengguna login dapat menyimpan media favorit ke daftar koleksinya, menandai progres melalui **Status Koleksi**, serta menambahkan **Catatan/Notes** pribadi tanpa duplikasi.
- **Cara Menggunakan**:
  1. Di halaman **Katalog**, klik **Simpan ke Koleksi** pada kartu media yang diinginkan.
  2. Pilih status (`Saved`, `Watching`, `Reading`, atau `Completed`) dan isi **Catatan / Notes** (opsional, maksimal 255 karakter), lalu klik **Simpan ke Koleksi**.
  3. Buka menu **Koleksi Saya** (`/collection`) untuk melihat seluruh media tersimpan beserta status dan catatannya; klik cover/judul/tombol **Detail & Galeri** untuk melihat detailnya, atau klik **Hapus dari Koleksi** untuk menghapus dengan konfirmasi.

### 4. Galeri Foto ala IMDb & Lightbox Viewer
- **Deskripsi**: Setiap media memiliki bagian **Photos** bergaya mozaik ala IMDb (2 foto besar di baris atas dan 3 foto di baris bawah, tombol **Lihat Semua** bila foto lebih dari 5, serta penampil layar penuh **Lightbox** dengan strip thumbnail). Baik `user` biasa maupun `creator` yang sudah login dapat ikut menyumbangkan foto dari tontonan/bacaannya.
- **Cara Menggunakan**:
  1. Buka detail media mana pun lalu gulir ke bagian **Photos**.
  2. **Menonton/Melihat Galeri**: Klik foto mana saja untuk membukanya di **Lightbox**. Gunakan tombol **← Sebelumnya** / **Berikutnya →**, tombol panah keyboard (`←` / `→`), strip thumbnail di bawah foto, atau tautan **Buka Gambar Asli**. Jika foto berjumlah lebih dari 5, klik **Lihat Semua** untuk membuka seluruh grid foto.
  3. **Menambah Foto (Login sebagai `user` atau `creator`)**: Klik tombol **`+ Add photo`**, pilih 1 hingga 10 file gambar sekaligus (`jpg`, `jpeg`, `png`, `webp`, maks 2 MB per file), isi keterangan/caption opsional, lihat pratinjau lokal, lalu klik **Unggah ke Galeri**.
  4. **Menghapus Foto**: Klik tombol **`×`** pada pojok kanan atas foto (atau **Hapus Foto Ini** di Lightbox). Role `user` hanya dapat menghapus foto unggahannya sendiri, sedangkan `creator` dapat menghapus foto siapa saja.

### 5. Ulasan Pengguna dengan Rating (1–10)
- **Deskripsi**: Pengguna yang sudah login (`user` maupun `creator`) dapat memberikan penilaian angka **1–10** beserta komentar ulasan pada setiap media (maksimal 1 ulasan per pengguna per media), mengedit ulasan sendiri, dan menghitung rata-rata rating ulasan secara otomatis.
- **Cara Menggunakan**:
  1. Buka detail media lalu gulir ke bagian **Ulasan Pengguna** (pengunjung tanpa login tetap dapat membaca seluruh ulasan).
  2. Login sebagai `user` atau `creator`, klik tombol **`+ Tulis Ulasan`**, pilih **Rating Anda (1 - 10)**, tulis komentar (3–1000 karakter), lalu klik **Kirim Ulasan**.
  3. Untuk mengubah ulasan sendiri, klik **Edit Ulasan** lalu **Simpan Perubahan**. Untuk menghapus, klik **Hapus** (tersedia untuk pemilik ulasan dan `creator`).

### 6. Creator Studio (CRUD Konten & Upload Cover)
- **Deskripsi**: Panel pengelolaan katalog khusus role **`creator`** (`/creator-studio`) untuk menambah, mengubah, mengunggah/mengganti cover/thumbnail media, memantau jumlah foto galeri serta ulasan, dan menghapus media beserta file penyimpanannya.
- **Cara Menggunakan**:
  1. Login menggunakan `creator@flipplay.test` (`password123`), lalu buka menu **Creator Studio**.
  2. **Tambah Konten Baru**: Isi formulir metadata media (otomatis menyesuaikan field *Video Streaming* atau *Digital Reading*), sertakan file **Cover / Thumbnail** (opsional), lalu klik **Tambah Konten ke FlipPlay**.
  3. **Upload / Ganti Cover Cepat**: Klik **Upload Cover** pada salah satu baris media, pilih file gambar (`jpg`, `jpeg`, `png`, `webp`, maks 2 MB), cek pratinjau lokal, lalu klik **Unggah Cover**.
  4. **Edit & Hapus Konten**: Klik **Edit** untuk memperbarui detail media atau mengganti cover, **Galeri & Detail** untuk membuka pratinjau detail/galeri/ulasan, dan **Hapus** untuk menghapus media beserta cover dan foto galerinya dari storage.

---

## 📡 Dokumentasi Endpoint API

Base URL lokal: `http://127.0.0.1:8000/api`

| Method | Endpoint | Auth | Role | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Tidak | Semua | Registrasi akun baru (otomatis mendapat role `user`). |
| `POST` | `/api/auth/login` | Tidak | Semua | Autentikasi email & password, mengembalikan token JWT, `expires_in`, dan data user beserta `role`. |
| `GET` | `/api/auth/me` | Bearer JWT | `user`, `creator` | Mengambil profil pengguna yang sedang login dari token JWT. |
| `POST` | `/api/auth/logout` | Bearer JWT | `user`, `creator` | Keluar dari sesi dan mem-blacklist token JWT aktif. |
| `GET` | `/api/media` | Tidak | Semua | Menampilkan daftar katalog media FlipPlay (mendukung filter `?title=`, `?search=`, `?type=`, `?genre=`, `?is_available=`). |
| `GET` | `/api/media/{media}` | Tidak | Semua | Menampilkan detail satu media beserta daftar pengguna yang menyimpannya (`whenLoaded`), galeri foto, dan ulasan pengguna. |
| `GET` | `/api/media/{media}/photos` | Tidak | Semua | Menampilkan daftar foto galeri milik satu media. |
| `POST` | `/api/media/{media}/photos` | Bearer JWT | `user`, `creator` | Mengunggah satu atau beberapa foto galeri media (`photos[]`/`photo`, maks 2 MB per foto) beserta `caption` opsional. |
| `DELETE` | `/api/media/{media}/photos/{photo}` | Bearer JWT | Pemilik foto, `creator` | Menghapus foto galeri milik sendiri (atau foto siapa saja jika login sebagai `creator`) sekaligus file fisiknya di storage. |
| `GET` | `/api/media/{media}/reviews` | Tidak | Semua | Menampilkan daftar ulasan pengguna beserta rata-rata rating ulasan untuk satu media. |
| `POST` | `/api/media/{media}/reviews` | Bearer JWT | `user`, `creator` | Menulis ulasan baru (`rating` 1–10 dan `comment`) pada suatu media (maksimal 1 ulasan per pengguna per media). |
| `PUT/PATCH` | `/api/media/{media}/reviews/{review}` | Bearer JWT | Pemilik ulasan | Memperbarui rating dan isi ulasan milik sendiri. |
| `DELETE` | `/api/media/{media}/reviews/{review}` | Bearer JWT | Pemilik ulasan, `creator` | Menghapus ulasan milik sendiri, atau menghapus ulasan siapa saja jika login sebagai `creator`. |
| `GET` | `/api/users` | Bearer JWT | `user`, `creator` | Menampilkan daftar pengguna beserta jumlah koleksi masing-masing. |
| `GET` | `/api/users/{user}` | Bearer JWT | `user`, `creator` | Menampilkan detail profil pengguna beserta koleksi medianya. |
| `PUT/PATCH` | `/api/users/{user}` | Bearer JWT | `user`, `creator` | Memperbarui data profil pengguna. |
| `GET` | `/api/users/{user}/collection` | Bearer JWT | `user`, `creator` | Menampilkan koleksi media pribadi milik pengguna tertentu. |
| `POST` | `/api/users/{user}/collection` | Bearer JWT | `user`, `creator` | Menambahkan media ke koleksi pribadi pengguna (menolak duplikat dengan HTTP `422`). |
| `DELETE` | `/api/users/{user}/collection/{media}` | Bearer JWT | `user`, `creator` | Menghapus media dari koleksi pengguna (HTTP `404` jika media tidak ada di koleksi). |
| `GET` | `/api/creator/media` | Bearer JWT | `creator` | Menampilkan daftar media di halaman Creator Studio. |
| `POST` | `/api/creator/media` | Bearer JWT | `creator` | Menambahkan media baru ke katalog (mendukung `FormData` dan upload file `thumbnail`). |
| `GET` | `/api/creator/media/{media}` | Bearer JWT | `creator` | Menampilkan detail media di Creator Studio. |
| `PUT/PATCH` | `/api/creator/media/{media}` | Bearer JWT | `creator` | Memperbarui data media di Creator Studio. |
| `DELETE` | `/api/creator/media/{media}` | Bearer JWT | `creator` | Menghapus media beserta file thumbnail dan foto galerinya dari disk `public`. |
| `POST` | `/api/creator/media/{media}/thumbnail` | Bearer JWT | `creator` | Mengunggah atau mengganti file cover/thumbnail media (`jpg`, `jpeg`, `png`, `webp`, maks 2 MB) menggunakan `FormData`. |
| `POST` | `/api/media` | Bearer JWT | `creator` | Menambahkan media baru (dibatasi khusus `creator`). |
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

### 2. Pengujian API via Postman
1. Buka aplikasi **Postman**.
2. Klik **Import** dan pilih file [`FlipPlay_API.postman_collection.json`](FlipPlay_API.postman_collection.json).
3. Variabel `{{baseUrl}}` default mengarah ke `http://127.0.0.1:8000/api`.
4. Jalankan request pada folder **1. Autentikasi JWT** untuk mengisi otomatis variabel `{{userToken}}` dan `{{creatorToken}}`, lalu uji endpoint Public, Protected Collection, Creator Studio, **5. Galeri Foto Media (IMDb Style)**, dan **6. Ulasan & Rating Pengguna**.

### 3. Build Frontend Production Check
```bash
cd frontend
npm run build
```
