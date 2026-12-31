# 🎬 FlipPlay — REST API (Laravel 12) & Frontend Integration

Proyek **FlipPlay** adalah aplikasi web full-stack manajemen katalog hiburan (*Video Streaming* & *Digital Reading*) yang terdiri dari **Backend REST API (Laravel 12 + JWT + RBAC + File Upload + CORS)** dan **Frontend SPA (Vite + Modular JavaScript)**.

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
│   ├── migrations/                        # Tabel users, media, media_user, role, thumbnail_path
│   └── seeders/FlipPlaySeeder.php         # Seeder akun demo (creator & user) serta katalog awal
├── routes/api.php                         # Definisi seluruh endpoint REST API
├── frontend/                              # Aplikasi Frontend SPA (Vite + Vanilla ES Modules)
│   ├── .env.example                       # Contoh konfigurasi VITE_API_BASE_URL
│   ├── index.html                         # Entry HTML semantik & modal dialog native
│   ├── package.json                       # Script dev/build Vite
│   └── src/                               # Config, auth, api wrapper, router, navbar, pages
├── .env.example                           # Contoh konfigurasi environment backend Laravel
├── FlipPlay_API.postman_collection.json   # Koleksi Postman untuk pengujian endpoint API
└── README.md                              # Dokumentasi proyek
```

---

## 🔐 Akun Demo (`user` dan `creator`)

Database seeder menyediakan akun demo berikut (password untuk semua akun: **`password123`**):

| Nama | Email | Password | Role | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| **Creator Studio** | `creator@flipplay.test` | `password123` | `creator` | Memiliki akses penuh ke halaman **Creator Studio** (CRUD & upload cover) serta Koleksi Saya. |
| **Fikri Maulana** | `fikri@flipplay.test` | `password123` | `user` | Pengguna biasa; dapat menjelajahi katalog dan mengelola koleksi pribadi (tidak dapat mengakses Creator Studio). |
| **Alya Putri** | `alya@flipplay.test` | `password123` | `user` | Pengguna biasa dengan koleksi media awal. |
| **Rizky Pratama** | `rizky@flipplay.test` | `password123` | `user` | Pengguna biasa tanpa koleksi awal. |

---

## 🚀 Cara Menjalankan Proyek

### 1. Menjalankan Backend (Laravel 12)

Pastikan PHP 8.2+, Composer, dan MySQL (misalnya melalui XAMPP) sudah aktif.

1. Masuk ke folder root proyek:
   ```bash
   cd Flipplay
   ```
2. Install dependensi PHP (jika belum):
   ```bash
   composer install
   ```
3. Salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
   Sesuaikan koneksi MySQL pada `.env` (default: database `flipplay`, user `root`, password kosong). Pastikan database `flipplay` sudah dibuat di MySQL.
4. Generate application key dan JWT secret (jika masih kosong di `.env`):
   ```bash
   php artisan key:generate
   php artisan jwt:secret
   ```
5. Jalankan migrasi dan seeder database:
   ```bash
   php artisan migrate:fresh --seed
   ```
6. Buat symbolic link storage agar file thumbnail yang diunggah dapat diakses melalui URL publik:
   ```bash
   php artisan storage:link
   ```
7. Jalankan server backend Laravel:
   ```bash
   php artisan serve
   ```
   Backend aktif di: **`http://127.0.0.1:8000`** (API base URL: `http://127.0.0.1:8000/api`).

---

### 2. Menjalankan Frontend (Vite SPA)

Pastikan Node.js dan npm sudah terpasang.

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
   Isi default `frontend/.env`:
   ```env
   VITE_API_BASE_URL=http://127.0.0.1:8000/api
   ```
4. Jalankan server pengembangan Vite:
   ```bash
   npm run dev
   ```
   Frontend aktif di: **`http://localhost:5173`** (atau alamat port Vite yang tampil di terminal).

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
4. Jalankan request pada folder **1. Autentikasi JWT** untuk mengisi otomatis variabel `{{userToken}}` dan `{{creatorToken}}`, lalu uji endpoint Public, Protected Collection, dan Creator Studio.

### 3. Build Frontend Production Check
```bash
cd frontend
npm run build
```
