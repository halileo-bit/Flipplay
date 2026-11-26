# FlipPlay - The Vibe Grid (Landing Page & Dynamic Fetch API)

Proyek web **FlipPlay** yang mengintegrasikan layanan hiburan (Streaming Video & Digital Reading) dengan fitur utama **"The Vibe Grid"** untuk menampilkan katalog media interaktif secara dinamis menggunakan **Fetch API** dari Public API (**Jikan API / MyAnimeList v4**).

---

## 📌 Pemenuhan Seluruh Ketentuan Tugas

| No | Ketentuan Tugas | Penerapan dalam Kode |
| :--- | :--- | :--- |
| 1 | **Minimal dua event handling** | 1. Event `input` pada input search (`#searchInput`) untuk pencarian real-time.<br>2. Event `click` pada tombol filter Aura (`.aura-btn`) dan tombol Retry (`#retryBtn`).<br>3. Event `submit` pada form kontak. |
| 2 | **Pengambilan data menggunakan Fetch API** | Fungsi `fetchMediaData()` mengambil data dari `https://api.jikan.moe/v4/anime?limit=24`. |
| 3 | **Render data ke dalam bentuk card** | Ditampilkan dalam bentuk **Grid Card responsif** (`#gridContainer`) lengkap dengan gambar poster, tipe, rating, episode, genre, dan sinopsis. |
| 4 | **Loading state saat data diambil** | Elemen `#loadingState` dengan spinner animasi memutar (`animate-spin`) dan teks status. |
| 5 | **Error message apabila pengambilan data gagal** | Elemen `#errorState` dengan pesan peringatan error, tombol coba lagi (**Retry**), dan tombol **Muat Data Cadangan** (jika koneksi terblokir/timeout). |
| 6 | **Search atau filter sederhana** | **Unified Search** (filter judul real-time) dan **Aura-Based Discovery** (*Semua*, *High Energy*, *Melancholy*, *Binge Mode*). |
| 7 | **Penggunaan Template Literal** | Menggunakan tanda backtick (`` `...` ``) di dalam fungsi `renderCardsToGrid()` untuk merender kartu HTML dinamis. |
| 8 | **Minimal satu Array Method** | Menggunakan `.filter()` untuk menyaring data pencarian & aura, serta `.map()` untuk merender card dan memproses daftar genre. |

---

## 📁 Struktur File
```
tugas/
├── dist/
│   └── output.css     # CSS hasil compile Tailwind
├── src/
│   └── input.css      # Directive Tailwind (@tailwind base, dll.)
├── index.html         # HTML Semantik + JavaScript interaktif
├── package.json       # Script npm & tailwindcss
├── tailwind.config.js # Konfigurasi Tailwind
└── README.md          # Dokumentasi proyek
```

---

## 🚀 Cara Menjalankan
1. Buka langsung file `index.html` di browser (atau gunakan ekstensi **Live Server** di VS Code).
2. Data anime akan dimuat secara otomatis dari Jikan API.
3. Ketikkan judul pada kolom pencarian atau klik tombol Aura untuk melihat filter bekerja secara real-time.
4. Jika ingin meng-compile ulang Tailwind CSS:
   ```bash
   npm run build
   ```
