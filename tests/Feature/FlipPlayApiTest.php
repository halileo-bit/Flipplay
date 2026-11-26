<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\Media;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

class FlipPlayApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Siapkan data awal
        $this->seed(\Database\Seeders\FlipPlaySeeder::class);
    }

    /** 1. Menampilkan daftar seluruh media yang tersedia di FlipPlay */
    public function test_can_list_all_media(): void
    {
        $response = $this->getJson('/api/media');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => [
                        'id',
                        'title',
                        'type',
                        'genre',
                        'release_year',
                        'rating',
                        'is_available',
                    ]
                ],
                'links',
                'meta',
            ]);
    }

    /** 2. Mencari media berdasarkan judul (query filter pada endpoint index) */
    public function test_can_search_media_by_title(): void
    {
        $response = $this->getJson('/api/media?title=Cyberpunk');

        $response->assertStatus(200)
            ->assertJsonFragment(['title' => 'Cyberpunk: Edgerunners'])
            ->assertJsonMissing(['title' => 'Suzume no Tojimari']);
    }

    /** 3. Menambahkan media baru ke dalam sistem (Happy Path) */
    public function test_can_create_new_media_successfully(): void
    {
        $payload = [
            'title' => 'Demon Slayer: Kimetsu no Yaiba',
            'type' => 'Video Streaming',
            'genre' => 'Action / Supernatural',
            'release_year' => 2019,
            'rating' => 8.7,
            'is_available' => true,
            'duration_minutes' => 24,
            'resolution' => '1080p Full HD',
            'category' => 'Anime Series',
        ];

        $response = $this->postJson('/api/media', $payload);

        $response->assertStatus(201)
            ->assertJsonFragment(['title' => 'Demon Slayer: Kimetsu no Yaiba'])
            ->assertJsonFragment(['type' => 'Video Streaming']);

        $this->assertDatabaseHas('media', ['title' => 'Demon Slayer: Kimetsu no Yaiba']);
    }

    /** 4. Skenario Gagal: Menambahkan media dengan judul kosong */
    public function test_cannot_create_media_with_empty_title(): void
    {
        $payload = [
            'title' => '',
            'type' => 'Video Streaming',
            'genre' => 'Action',
            'release_year' => 2023,
            'rating' => 8.0,
        ];

        $response = $this->postJson('/api/media', $payload);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['title']);
    }

    /** 5. Skenario Gagal: Menambahkan media dengan judul duplikat */
    public function test_cannot_create_media_with_duplicate_title(): void
    {
        $payload = [
            'title' => 'Attack on Titan: The Final Chapters', // Sudah ada dari seeder
            'type' => 'Video Streaming',
            'genre' => 'Action',
            'release_year' => 2023,
            'rating' => 9.0,
        ];

        $response = $this->postJson('/api/media', $payload);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['title']);
    }

    /** 6. Menampilkan detail satu media beserta pengguna yang memasukkannya ke koleksi */
    public function test_can_show_media_detail_with_users_who_saved_it(): void
    {
        $media = Media::where('title', 'Attack on Titan: The Final Chapters')->first();

        $response = $this->getJson("/api/media/{$media->id}");

        $response->assertStatus(200)
            ->assertJsonFragment(['title' => $media->title])
            ->assertJsonStructure([
                'data' => [
                    'id',
                    'title',
                    'type',
                    'video_details' => [
                        'duration_minutes',
                        'resolution',
                        'category',
                    ],
                    'saved_by_users',
                ]
            ]);
    }

    /** 7. Memperbarui media (Update) */
    public function test_can_update_media(): void
    {
        $media = Media::first();

        $response = $this->putJson("/api/media/{$media->id}", [
            'rating' => 9.5,
            'genre' => 'Updated Genre',
        ]);

        $response->assertStatus(200)
            ->assertJsonFragment(['rating' => 9.5])
            ->assertJsonFragment(['genre' => 'Updated Genre']);
    }

    /** 8. Menghapus media dari katalog sistem */
    public function test_can_delete_media(): void
    {
        $media = Media::create([
            'title' => 'Media to Delete',
            'type' => 'Digital Reading',
            'genre' => 'Test',
            'release_year' => 2024,
            'rating' => 7.0,
        ]);

        $response = $this->deleteJson("/api/media/{$media->id}");

        $response->assertStatus(200)
            ->assertJsonFragment(['message' => 'Media berhasil dihapus dari sistem FlipPlay.']);

        $this->assertDatabaseMissing('media', ['id' => $media->id]);
    }

    /** 9. Custom Action: Menampilkan koleksi media yang dimiliki seorang pengguna */
    public function test_can_get_user_media_collection(): void
    {
        $user = User::where('email', 'fikri@flipplay.test')->first();

        $response = $this->getJson("/api/users/{$user->id}/collection");

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => [
                        'id',
                        'title',
                        'type',
                        'collection_meta',
                    ]
                ]
            ]);
    }

    /** 10. Custom Action: Menambahkan media ke koleksi pribadi pengguna (Happy Path) */
    public function test_can_add_media_to_user_collection(): void
    {
        $user = User::where('email', 'rizky@flipplay.test')->first(); // Belum punya koleksi
        $media = Media::where('title', 'Cyberpunk: Edgerunners')->first();

        $response = $this->postJson("/api/users/{$user->id}/collection", [
            'media_id' => $media->id,
            'status' => 'Watching',
            'notes' => 'Mulai menonton episode 1',
        ]);

        $response->assertStatus(201)
            ->assertJsonFragment(['message' => "Media '{$media->title}' berhasil ditambahkan ke koleksi {$user->name}."]);

        $this->assertDatabaseHas('media_user', [
            'user_id' => $user->id,
            'media_id' => $media->id,
            'status' => 'Watching',
        ]);
    }

    /** 11. Skenario Gagal: Menambahkan media yang sama dua kali ke koleksi pengguna yang sama */
    public function test_cannot_add_same_media_twice_to_user_collection(): void
    {
        $user = User::where('email', 'fikri@flipplay.test')->first();
        // Fikri sudah punya media 'Attack on Titan: The Final Chapters' dari seeder
        $media = $user->media()->first();

        $response = $this->postJson("/api/users/{$user->id}/collection", [
            'media_id' => $media->id,
        ]);

        $response->assertStatus(422)
            ->assertJsonFragment(['error' => 'DUPLICATE_MEDIA_COLLECTION']);
    }

    /** 12. Custom Action: Menghapus media dari koleksi pengguna (Happy Path) */
    public function test_can_remove_media_from_user_collection(): void
    {
        $user = User::where('email', 'fikri@flipplay.test')->first();
        $media = $user->media()->first();

        $response = $this->deleteJson("/api/users/{$user->id}/collection/{$media->id}");

        $response->assertStatus(200)
            ->assertJsonFragment(['message' => "Media '{$media->title}' berhasil dihapus dari koleksi {$user->name}."]);

        $this->assertDatabaseMissing('media_user', [
            'user_id' => $user->id,
            'media_id' => $media->id,
        ]);
    }

    /** 13. Skenario Gagal: Menghapus media yang tidak ada di koleksi pengguna */
    public function test_cannot_remove_media_not_in_user_collection(): void
    {
        $user = User::where('email', 'rizky@flipplay.test')->first(); // Rizky tidak punya media ini
        $media = Media::where('title', 'Suzume no Tojimari')->first();

        $response = $this->deleteJson("/api/users/{$user->id}/collection/{$media->id}");

        $response->assertStatus(404)
            ->assertJsonFragment(['error' => 'MEDIA_NOT_IN_COLLECTION']);
    }
}
