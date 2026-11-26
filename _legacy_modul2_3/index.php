<?php

declare(strict_types=1);

/**
 * Entry Point: index.php
 * 
 * Simulasi Prototipe Engine Backend FlipPlay
 * Menerapkan Konsep Object-Oriented Programming (OOP) pada PHP:
 * 1. Class & Object
 * 2. Constructor (__construct)
 * 3. Property & Method
 * 4. Access Modifiers (private, protected, public)
 * 5. Inheritance & Polymorphism (Media -> VideoMedia & ReadingMedia)
 * 6. Type Hinting & Return Type
 * 7. Namespace (FlipPlay)
 */

// Memuat file class
require_once __DIR__ . '/src/Media.php';
require_once __DIR__ . '/src/VideoMedia.php';
require_once __DIR__ . '/src/ReadingMedia.php';
require_once __DIR__ . '/src/Library.php';
require_once __DIR__ . '/src/User.php';

// Mengimpor class dari namespace FlipPlay
use FlipPlay\Media;
use FlipPlay\VideoMedia;
use FlipPlay\ReadingMedia;
use FlipPlay\Library;
use FlipPlay\User;

// --- Helper Functions untuk Format Tampilan CLI ---

function printLine(string $char = "=", int $length = 75): void
{
    echo str_repeat($char, $length) . PHP_EOL;
}

function printHeader(string $title): void
{
    printLine("=");
    echo "  " . strtoupper($title) . PHP_EOL;
    printLine("=");
}

function printSubHeader(string $title): void
{
    echo PHP_EOL;
    printLine("-");
    echo "▶ " . $title . PHP_EOL;
    printLine("-");
}

// =========================================================================
// AWAL SIMULASI BACKEND FLIPPLAY
// =========================================================================

printHeader("FlipPlay Backend Engine - Simulasi Demo Modul 3 (OOP PHP)");
echo "Status Engine : Aktif\n";
echo "Waktu Mulai   : " . date("Y-m-d H:i:s") . "\n";
echo "Namespace     : FlipPlay\n";

// -------------------------------------------------------------------------
// 1. Menambahkan Media ke dalam Library
// -------------------------------------------------------------------------
printSubHeader("1. MENAMBAHKAN MEDIA KE DALAM LIBRARY");

$library = new Library("FlipPlay Global Entertainment Catalog");
echo "Inisialisasi Perpustakaan: " . $library->getName() . PHP_EOL . PHP_EOL;

// Membuat objek VideoMedia (Inheritance dari Media)
$video1 = new VideoMedia(
    id: "VID-001",
    title: "Attack on Titan: The Final Chapters",
    genre: "Action / Dark Fantasy",
    releaseYear: 2023,
    rating: 9.1,
    durationMinutes: 85,
    resolution: "4K Ultra HD",
    category: "Anime Special"
);

$video2 = new VideoMedia(
    id: "VID-002",
    title: "Cyberpunk: Edgerunners",
    genre: "Sci-Fi / Action",
    releaseYear: 2022,
    rating: 8.6,
    durationMinutes: 24,
    resolution: "1080p Full HD",
    category: "Anime Series"
);

$video3 = new VideoMedia(
    id: "VID-003",
    title: "Suzume no Tojimari",
    genre: "Adventure / Fantasy",
    releaseYear: 2022,
    rating: 8.4,
    durationMinutes: 122,
    resolution: "4K Ultra HD",
    category: "Anime Movie"
);

// Membuat objek ReadingMedia (Inheritance dari Media)
$reading1 = new ReadingMedia(
    id: "READ-001",
    title: "Solo Leveling: Ragnarok",
    genre: "Action / Fantasy",
    releaseYear: 2023,
    rating: 8.9,
    totalPages: 210,
    author: "Chugong & Daul",
    readingFormat: "Manhwa / Webtoon"
);

$reading2 = new ReadingMedia(
    id: "READ-002",
    title: "Omniscient Reader's Viewpoint",
    genre: "Psychological / Fantasy",
    releaseYear: 2020,
    rating: 9.2,
    totalPages: 550,
    author: "Sing Shong",
    readingFormat: "Light Novel"
);

$reading3 = new ReadingMedia(
    id: "READ-003",
    title: "One Piece: Egghead Arc",
    genre: "Adventure / Shounen",
    releaseYear: 2024,
    rating: 9.3,
    totalPages: 19,
    author: "Eiichiro Oda",
    readingFormat: "Manga"
);

// Menambahkan semua media ke library
$items = [$video1, $video2, $video3, $reading1, $reading2, $reading3];

foreach ($items as $item) {
    $library->addMedia($item);
    echo sprintf(
        "  [SUCCESS] Berhasil mendaftarkan [%s] '%s' (ID: %s)\n",
        $item->getType(),
        $item->getTitle(),
        $item->getId()
    );
}

echo PHP_EOL . "Total Media terdaftar di Library: " . $library->getTotalMediaCount() . " item." . PHP_EOL;

// -------------------------------------------------------------------------
// 2. Menampilkan Daftar Media yang Tersedia
// -------------------------------------------------------------------------
printSubHeader("2. MENAMPILKAN DAFTAR MEDIA YANG TERSEDIA");

$allMedia = $library->getAvailableMedia();

printf(
    "%-10s | %-16s | %-36s | %-6s | %-10s\n",
    "ID",
    "TIPE MEDIA",
    "JUDUL",
    "RATING",
    "STATUS"
);
printLine("-", 85);

foreach ($allMedia as $media) {
    $statusText = $media->isAvailable() ? "Available" : "Unavailable";
    printf(
        "%-10s | %-16s | %-36s | %-6.1f | %-10s\n",
        $media->getId(),
        $media->getType(),
        strlen($media->getTitle()) > 36 ? substr($media->getTitle(), 0, 33) . '...' : $media->getTitle(),
        $media->getRating(),
        $statusText
    );
}

// -------------------------------------------------------------------------
// 3. Mencari Media Berdasarkan Judul
// -------------------------------------------------------------------------
printSubHeader("3. MENCARI MEDIA BERDASARKAN JUDUL");

$searchKeywords = ["Titan", "Solo", "Naruto"];

foreach ($searchKeywords as $keyword) {
    echo "🔎 Mencari kata kunci: \"{$keyword}\"...\n";
    $searchResults = $library->searchByTitle($keyword);

    if (empty($searchResults)) {
        echo "   -> [TIDAK DITEMUKAN] Tidak ada media yang cocok dengan \"{$keyword}\".\n";
    } else {
        echo "   -> Ditemukan " . count($searchResults) . " media cocok:\n";
        foreach ($searchResults as $result) {
            echo sprintf(
                "      * [%s] %s (Tahun: %d, Rating: %.1f)\n",
                $result->getType(),
                $result->getTitle(),
                $result->getReleaseYear(),
                $result->getRating()
            );
        }
    }
    echo PHP_EOL;
}

// -------------------------------------------------------------------------
// 4. Menampilkan Informasi Detail Suatu Media (Polymorphism)
// -------------------------------------------------------------------------
printSubHeader("4. MENAMPILKAN INFORMASI DETAIL SUATU MEDIA (POLIMORFISME)");

// Menampilkan detail VideoMedia
echo "--- Detail Media 1 (Video) ---\n";
echo $video1->getDetails() . PHP_EOL . PHP_EOL;

// Menampilkan detail ReadingMedia
echo "--- Detail Media 2 (Digital Reading) ---\n";
echo $reading1->getDetails() . PHP_EOL . PHP_EOL;

// -------------------------------------------------------------------------
// 5. Menampilkan Koleksi Media Milik Pengguna (User Management)
// -------------------------------------------------------------------------
printSubHeader("5. MENAMPILKAN KOLEKSI MEDIA MILIK PENGGUNA");

// Membuat objek Pengguna / Member
$user = new User(
    userId: "USR-0891",
    name: "Halim Mubdi",
    membershipTier: "VIP Platinum Pass"
);

echo "Profil Pengguna:\n";
echo "  - User ID    : " . $user->getUserId() . PHP_EOL;
echo "  - Nama       : " . $user->getName() . PHP_EOL;
echo "  - Langganan  : " . $user->getMembershipTier() . PHP_EOL . PHP_EOL;

// Pengguna menambahkan media ke koleksi pribadinya
echo "Menambahkan media ke koleksi pribadi milik " . $user->getName() . "...\n";
$user->addToCollection($video1);
$user->addToCollection($reading1);
$user->addToCollection($video2);

// Mencoba menambahkan lagi untuk menguji proteksi duplikasi
$addedAgain = $user->addToCollection($video1);
if (!$addedAgain) {
    echo "  [INFO] '{$video1->getTitle()}' sudah ada dalam koleksi (duplikasi dicegah).\n";
}

// Menampilkan koleksi pengguna
echo PHP_EOL . "Daftar Koleksi Favorit Milik " . $user->getName() . " (" . count($user->getSavedCollection()) . " item):\n";
foreach ($user->getSavedCollection() as $index => $collectedMedia) {
    echo sprintf(
        "  %d. [%s] %s (%d) - Rating: %.1f/10\n",
        $index + 1,
        $collectedMedia->getType(),
        $collectedMedia->getTitle(),
        $collectedMedia->getReleaseYear(),
        $collectedMedia->getRating()
    );
}

// Simulasi pengguna mengonsumsi media (Play / Read)
echo PHP_EOL . "Simulasi Konsumsi Media oleh Pengguna:\n";
echo "  " . $user->consumeMedia($video1) . PHP_EOL;
echo "  " . $user->consumeMedia($reading1) . PHP_EOL;

// Menampilkan riwayat aktivitas
echo PHP_EOL . "Log Riwayat Aktivitas Pengguna (" . $user->getName() . "):\n";
foreach ($user->getActivityHistory() as $historyLog) {
    echo "  " . $historyLog . PHP_EOL;
}

printSubHeader("SIMULASI SELESAI");
echo "Seluruh ketentuan demo dan alur simulasi FlipPlay telah berhasil dijalankan!\n";
printLine("=");
