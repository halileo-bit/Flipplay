<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Media;
use App\Models\User;

class FlipPlaySeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Mengisi database dengan katalog media dan data pengguna sesuai studi kasus FlipPlay Modul 3.
     */
    public function run(): void
    {
        // 1. Seed Pengguna (Users)
        $user1 = User::create([
            'name' => 'Fikri Maulana',
            'email' => 'fikri@flipplay.test',
            'membership_tier' => 'VIP Member',
            'password' => bcrypt('password123'),
        ]);

        $user2 = User::create([
            'name' => 'Alya Putri',
            'email' => 'alya@flipplay.test',
            'membership_tier' => 'Premium Member',
            'password' => bcrypt('password123'),
        ]);

        $user3 = User::create([
            'name' => 'Rizky Pratama',
            'email' => 'rizky@flipplay.test',
            'membership_tier' => 'Free Member',
            'password' => bcrypt('password123'),
        ]);

        // 2. Seed Media (Video Streaming)
        $mediaVideo1 = Media::create([
            'title' => 'Attack on Titan: The Final Chapters',
            'type' => 'Video Streaming',
            'genre' => 'Action / Dark Fantasy',
            'release_year' => 2023,
            'rating' => 9.1,
            'is_available' => true,
            'duration_minutes' => 85,
            'resolution' => '4K Ultra HD',
            'category' => 'Anime Special',
        ]);

        $mediaVideo2 = Media::create([
            'title' => 'Cyberpunk: Edgerunners',
            'type' => 'Video Streaming',
            'genre' => 'Sci-Fi / Action',
            'release_year' => 2022,
            'rating' => 8.6,
            'is_available' => true,
            'duration_minutes' => 24,
            'resolution' => '1080p Full HD',
            'category' => 'Anime Series',
        ]);

        $mediaVideo3 = Media::create([
            'title' => 'Suzume no Tojimari',
            'type' => 'Video Streaming',
            'genre' => 'Adventure / Fantasy',
            'release_year' => 2022,
            'rating' => 8.4,
            'is_available' => true,
            'duration_minutes' => 122,
            'resolution' => '1080p Full HD',
            'category' => 'Anime Movie',
        ]);

        // 3. Seed Media (Digital Reading)
        $mediaReading1 = Media::create([
            'title' => 'Chainsaw Man',
            'type' => 'Digital Reading',
            'genre' => 'Action / Supernatural',
            'release_year' => 2020,
            'rating' => 8.8,
            'is_available' => true,
            'total_pages' => 97,
            'author' => 'Tatsuki Fujimoto',
            'reading_format' => 'Manga',
        ]);

        $mediaReading2 = Media::create([
            'title' => 'Frieren: Beyond Journey\'s End',
            'type' => 'Digital Reading',
            'genre' => 'Fantasy / Drama',
            'release_year' => 2021,
            'rating' => 9.0,
            'is_available' => true,
            'total_pages' => 110,
            'author' => 'Kanehito Yamada',
            'reading_format' => 'Manga',
        ]);

        $mediaReading3 = Media::create([
            'title' => 'Oshi no Ko',
            'type' => 'Digital Reading',
            'genre' => 'Drama / Mystery',
            'release_year' => 2020,
            'rating' => 8.7,
            'is_available' => true,
            'total_pages' => 120,
            'author' => 'Aka Akasaka',
            'reading_format' => 'Manga',
        ]);

        // 4. Seed Relasi Koleksi Many-to-Many (media_user)
        // Fikri Maulana menyimpan 3 media ke koleksi
        $user1->media()->attach([
            $mediaVideo1->id => ['status' => 'Watching', 'notes' => 'Anime favorit tahun ini'],
            $mediaVideo2->id => ['status' => 'Completed', 'notes' => 'Soundtrack keren'],
            $mediaReading1->id => ['status' => 'Reading', 'notes' => 'Sedang membaca chapter terbaru'],
        ]);

        // Alya Putri menyimpan 2 media ke koleksi
        $user2->media()->attach([
            $mediaVideo3->id => ['status' => 'Saved', 'notes' => 'Rencana ditonton akhir pekan'],
            $mediaReading2->id => ['status' => 'Reading', 'notes' => 'Cerita sangat santai dan mendalam'],
        ]);
    }
}
