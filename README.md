# 🎬 FlipPlay REST API - Demo Modul 4 (Laravel 12)

Repositori ini adalah implementasi backend **FlipPlay REST API** yang dibangun menggunakan **Laravel 12**, melanjutkan arsitektur Object-Oriented Programming (OOP) dari Modul 3. Pada modul ini, entitas FlipPlay dihubungkan ke basis data relasional melalui **Eloquent ORM**, menyediakan antarmuka API lengkap dengan migrasi, validasi (Form Request), API Resource, dan aksi kustom relasi antartabel.

---

## 📌 Pemenuhan Seluruh Ketentuan Demo

| No | Ketentuan Demo | Penerapan dalam Proyek | Status |
| :---: | :--- | :--- | :---: |
| 1 | **Repositori GitHub & Proyek Laravel** | Proyek diinisialisasi menggunakan **Laravel 12** dengan struktur Git branch `main`. | ✅ Terpenuhi |
| 2 | **Minimal Dua Entitas Relasi Eloquent** | Entitas `Media` dan `User` (Pengguna) dihubungkan dengan relasi Many-to-Many (`belongsToMany`) melalui pivot table `media_user` untuk merepresentasikan koleksi media milik pengguna. | ✅ Terpenuhi |
| 3 | **Migration dengan Struktur Benar** | Disediakan migrasi `users`, `media`, dan pivot table `media_user` dengan foreign key, cascade on delete, serta unique constraint `['user_id', 'media_id']` untuk mencegah duplikasi. | ✅ Terpenuhi |
| 4 | **Controller CRUD Standar Media** | `MediaController` menerapkan 5 method CRUD standar: `index()`, `show()`, `store()`, `update()`, dan `destroy()`. | ✅ Terpenuhi |
| 5 | **Form Request Validation** | Menerapkan `StoreMediaRequest`, `UpdateMediaRequest`, dan `AddMediaToCollectionRequest` dengan validasi ketat (judul wajib diisi, unik tidak boleh duplikat, rentang rating, dsb.). | ✅ Terpenuhi |
| 6 | **API Resource JSON Konsisten** | Menerapkan `MediaResource` dan `UserResource` yang menggunakan method `whenLoaded()` untuk memuat data relasi secara selektif dan rapi. | ✅ Terpenuhi |
| 7 | **Seluruh Endpoint di routes/api.php** | Didaftarkan di `routes/api.php` dan terverifikasi 100% pada `php artisan route:list`. | ✅ Terpenuhi |
| 8 | **Minimal Satu Custom Action Relasi** | Menyediakan aksi kustom di `UserController`: menambahkan media ke koleksi (`addToCollection`), melihat koleksi (`collection`), dan menghapus media dari koleksi (`removeFromCollection`). | ✅ Terpenuhi |
| 9 | **Pengujian Lengkap (Happy Path & Skenario Gagal)** | Diuji melalui **Automated Feature Tests (13 skenario, 102 assertions)** serta disediakan file **Postman Collection JSON** siap pakai. | ✅ Terpenuhi |

---

## 🏗️ Struktur Basis Data & Relasi Eloquent

```text
+-------------------+             +-----------------------+             +--------------------+
|       users       |             |      media_user       |             |       media        |
+-------------------+             +-----------------------+             +--------------------+
| id (PK)           |<----------->| user_id (FK)          |<----------->| id (PK)            |
| name              |  1       N  | media_id (FK)         |  N       1  | title (UNIQUE)     |
| email (UNIQUE)    |             | status                |             | type               |
| membership_tier   |             | notes                 |             | genre              |
| password          |             | created_at            |             | release_year       |
| created_at        |             +-----------------------+             | rating             |
+-------------------+             UNIQUE(user_id, media_id)             | is_available       |
                                                                        | duration_minutes   |
                                                                        | resolution         |
                                                                        | category           |
                                                                        | total_pages        |
                                                                        | author             |
                                                                        | reading_format     |
                                                                        | created_at         |
                                                                        +--------------------+
```

### Relasi Model:
- **`App\Models\User`**:
  ```php
  public function media(): BelongsToMany
  {
      return $this->belongsToMany(Media::class, 'media_user')
          ->withPivot('status', 'notes')
          ->withTimestamps();
  }
  ```
- **`App\Models\Media`**:
  ```php
  public function users(): BelongsToMany
  {
      return $this->belongsToMany(User::class, 'media_user')
          ->withPivot('status', 'notes')
          ->withTimestamps();
  }
  ```

---

## 📡 Daftar Endpoint API

Base URL lokal: `http://127.0.0.1:8000/api`

### 1. Entitas Media (Katalog Media)
| Method | Endpoint | Deskripsi | Skenario Uji |
| :--- | :--- | :--- | :--- |
| `GET` | `/media` | Menampilkan seluruh media (paginasi) | Happy Path |
| `GET` | `/media?title=Cyberpunk` | Mencari media berdasarkan judul (filter index) | Happy Path |
| `GET` | `/media/{id}` | Menampilkan detail media beserta user yang mengoleksi | Happy Path (`whenLoaded`) |
| `POST` | `/media` | Menambahkan media baru | Happy Path (`201 Created`) |
| `POST` | `/media` (title kosong) | Validasi judul wajib diisi | Skenario Gagal (`422 Unprocessable`) |
| `POST` | `/media` (title duplikat) | Validasi judul tidak boleh duplikat | Skenario Gagal (`422 Unprocessable`) |
| `PUT` | `/media/{id}` | Memperbarui data media | Happy Path (`200 OK`) |
| `DELETE`| `/media/{id}` | Menghapus media dari katalog | Happy Path (`200 OK`) |

### 2. Entitas User & Koleksi Media (Custom Action Relasi)
| Method | Endpoint | Deskripsi | Skenario Uji |
| :--- | :--- | :--- | :--- |
| `GET` | `/users` | Menampilkan seluruh member FlipPlay | Happy Path |
| `GET` | `/users/{id}` | Menampilkan detail member dan koleksi medianya | Happy Path (`whenLoaded`) |
| `POST` | `/users` | Menambahkan member baru | Happy Path (`201 Created`) |
| `GET` | `/users/{id}/collection` | **Custom Action**: Menampilkan koleksi media milik user | Happy Path (`200 OK`) |
| `POST` | `/users/{id}/collection` | **Custom Action**: Menambahkan media ke koleksi pribadi | Happy Path (`201 Created`) |
| `POST` | `/users/{id}/collection` | Validasi: Mencegah penambahan media yang sama 2x | Skenario Gagal (`422 / 400`) |
| `DELETE`| `/users/{id}/collection/{mediaId}` | **Custom Action**: Menghapus media dari koleksi user | Happy Path (`200 OK`) |
| `DELETE`| `/users/{id}/collection/{mediaId}` | Menghapus media yang tidak ada di koleksi user | Skenario Gagal (`404 Not Found`) |

---

## 🚀 Panduan Menjalankan Proyek

### 1. Clone & Setup Dependensi
```bash
composer install
```

### 2. Setup Environment & Generate Key
Salin `.env.example` jika belum ada `.env`:
```bash
cp .env.example .env
php artisan key:generate
```

### 3. Migrasi & Seeder Basis Data
Jalankan migrasi dan seeder untuk memuat data awal FlipPlay (Anime, Manga, dan Member):
```bash
php artisan migrate:fresh --seed
```

### 4. Menjalankan Server Lokal
```bash
php artisan serve
```
Server akan aktif di: `http://127.0.0.1:8000`

---

## 🧪 Panduan Pengujian

### A. Pengujian Otomatis (PHPUnit / Feature Test)
Jalankan test suite bawaan proyek:
```bash
php artisan test --filter=FlipPlayApiTest
```
Semua 13 skenario pengujian (termasuk validasi form request, skenario gagal duplikat, dan custom actions) akan dieksekusi dengan hasil `PASS` (102 assertions).

### B. Pengujian Menggunakan Postman
1. Buka aplikasi **Postman**.
2. Klik tombol **Import**.
3. Pilih berkas [`FlipPlay_API.postman_collection.json`](file:///c:/modul4web/tugas/FlipPlay_API.postman_collection.json) yang ada di root repositori ini.
4. Seluruh folder request sudah tersusun rapi:
   - `1. Media (Katalog Media)`
   - `2. Users & Koleksi Media (Custom Actions)`
5. Jalankan satu per satu atau jalankan sekaligus menggunakan fitur **Run collection**.

---

## 📦 Push ke Repositori GitHub

Untuk menghubungkan ke repositori GitHub pribadi Anda:
```bash
# 1. Tambahkan remote repository github Anda
git remote add origin https://github.com/USERNAME_ANDA/NAMA_REPOSITORI.git

# 2. Stage dan Commit seluruh berkas
git add .
git commit -m "feat: complete FlipPlay REST API Modul 4 with Laravel 12"

# 3. Push ke branch main
git push -u origin main
```
