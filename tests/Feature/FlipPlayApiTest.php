<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class FlipPlayApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(\Database\Seeders\FlipPlaySeeder::class);
    }

    private function loginAs(string $email, string $password = 'password123'): string
    {
        auth('api')->unsetToken();
        $this->app['auth']->forgetGuards();

        $response = $this->postJson('/api/auth/login', [
            'email' => $email,
            'password' => $password,
        ]);

        $response->assertStatus(200);

        return $response->json('token');
    }

    private function authHeader(string $token): array
    {
        auth('api')->unsetToken();
        $this->app['auth']->forgetGuards();

        return ['Authorization' => "Bearer {$token}"];
    }

    public function test_public_can_list_and_search_media(): void
    {
        $listResponse = $this->getJson('/api/media');
        $listResponse->assertStatus(200)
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
                        'thumbnail_path',
                        'thumbnail_url',
                    ],
                ],
                'links',
                'meta',
            ]);

        $searchResponse = $this->getJson('/api/media?title=Cyberpunk');
        $searchResponse->assertStatus(200)
            ->assertJsonFragment(['title' => 'Cyberpunk: Edgerunners'])
            ->assertJsonMissing(['title' => 'Suzume no Tojimari']);
    }

    public function test_public_can_show_media_detail(): void
    {
        $media = Media::where('title', 'Attack on Titan: The Final Chapters')->firstOrFail();

        $response = $this->getJson("/api/media/{$media->id}");

        $response->assertStatus(200)
            ->assertJsonFragment(['title' => $media->title])
            ->assertJsonStructure([
                'data' => [
                    'id',
                    'title',
                    'type',
                    'thumbnail_url',
                    'video_details' => [
                        'duration_minutes',
                        'resolution',
                        'category',
                    ],
                    'saved_by_users',
                ],
            ]);
    }

    public function test_register_defaults_to_user_and_ignores_role_in_payload(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name' => 'Pengguna Baru',
            'email' => 'baru@flipplay.test',
            'password' => 'password123',
            'role' => 'creator',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('user.email', 'baru@flipplay.test')
            ->assertJsonPath('user.role', 'user');

        $this->assertDatabaseHas('users', [
            'email' => 'baru@flipplay.test',
            'role' => 'user',
        ]);
    }

    public function test_login_fails_with_invalid_credentials(): void
    {
        $response = $this->postJson('/api/auth/login', [
            'email' => 'fikri@flipplay.test',
            'password' => 'salah-password',
        ]);

        $response->assertStatus(401)
            ->assertJson(['message' => 'Invalid email or password']);
    }

    public function test_jwt_login_me_and_logout_blacklists_token(): void
    {
        $token = $this->loginAs('fikri@flipplay.test');

        $meResponse = $this->getJson('/api/auth/me', $this->authHeader($token));
        $meResponse->assertStatus(200)
            ->assertJsonPath('user.email', 'fikri@flipplay.test')
            ->assertJsonPath('user.role', 'user');

        $logoutResponse = $this->postJson('/api/auth/logout', [], $this->authHeader($token));
        $logoutResponse->assertStatus(200);

        $afterLogoutResponse = $this->getJson('/api/auth/me', $this->authHeader($token));
        $afterLogoutResponse->assertStatus(401);
    }

    public function test_protected_routes_reject_requests_without_token(): void
    {
        $media = Media::firstOrFail();

        $this->getJson('/api/auth/me')->assertStatus(401);
        $this->postJson('/api/auth/logout')->assertStatus(401);
        $this->getJson('/api/users')->assertStatus(401);
        $this->getJson('/api/users/1/collection')->assertStatus(401);
        $this->getJson('/api/creator/media')->assertStatus(401);
        $this->postJson('/api/creator/media', [])->assertStatus(401);
        $this->postJson("/api/creator/media/{$media->id}/thumbnail", [])->assertStatus(401);
        $this->postJson('/api/media', [])->assertStatus(401);
    }

    public function test_user_role_is_forbidden_from_creator_studio(): void
    {
        $userToken = $this->loginAs('fikri@flipplay.test');
        $media = Media::firstOrFail();

        $this->getJson('/api/creator/media', $this->authHeader($userToken))->assertStatus(403);
        $this->getJson("/api/creator/media/{$media->id}", $this->authHeader($userToken))->assertStatus(403);
        $this->postJson('/api/creator/media', [], $this->authHeader($userToken))->assertStatus(403);
        $this->putJson("/api/creator/media/{$media->id}", ['rating' => 9.9], $this->authHeader($userToken))->assertStatus(403);
        $this->patchJson("/api/creator/media/{$media->id}/publication", ['publication_status' => 'published'], $this->authHeader($userToken))->assertStatus(403);
        $this->deleteJson("/api/creator/media/{$media->id}", [], $this->authHeader($userToken))->assertStatus(403);
        $this->postJson("/api/creator/media/{$media->id}/thumbnail", [], $this->authHeader($userToken))->assertStatus(403);
        $this->postJson('/api/media', [], $this->authHeader($userToken))->assertStatus(403);
    }

    public function test_creator_can_perform_crud_in_creator_studio(): void
    {
        Storage::fake('public');
        $creatorToken = $this->loginAs('creator@flipplay.test');
        $headers = $this->authHeader($creatorToken);

        $this->getJson('/api/creator/media', $headers)->assertStatus(200);

        $createResponse = $this->post('/api/creator/media', [
            'title' => 'Demon Slayer: Kimetsu no Yaiba',
            'type' => 'Video Streaming',
            'genre' => 'Action / Supernatural',
            'release_year' => 2019,
            'rating' => 8.7,
            'is_available' => true,
            'duration_minutes' => 24,
            'resolution' => '1080p Full HD',
            'category' => 'Anime Series',
            'thumbnail' => UploadedFile::fake()->create('demon-slayer.jpg', 200, 'image/jpeg'),
        ], array_merge($headers, ['Accept' => 'application/json']));

        $createResponse->assertStatus(201)
            ->assertJsonFragment(['title' => 'Demon Slayer: Kimetsu no Yaiba'])
            ->assertJsonPath('data.publication_status', 'draft');

        $mediaId = $createResponse->json('data.id');
        $thumbnailPath = $createResponse->json('data.thumbnail_path');
        $this->assertNotNull($thumbnailPath);
        Storage::disk('public')->assertExists($thumbnailPath);

        $this->getJson("/api/creator/media/{$mediaId}", $headers)
            ->assertStatus(200)
            ->assertJsonPath('data.id', $mediaId);

        $this->putJson("/api/creator/media/{$mediaId}", [
            'rating' => 9.5,
            'genre' => 'Updated Genre',
        ], $headers)
            ->assertStatus(200)
            ->assertJsonFragment(['rating' => 9.5])
            ->assertJsonFragment(['genre' => 'Updated Genre']);

        $this->deleteJson("/api/creator/media/{$mediaId}", [], $headers)
            ->assertStatus(200)
            ->assertJsonFragment(['message' => 'Media berhasil dihapus dari sistem FlipPlay.']);

        $this->assertDatabaseMissing('media', ['id' => $mediaId]);
        Storage::disk('public')->assertMissing($thumbnailPath);
    }

    public function test_creator_cannot_create_media_with_empty_or_duplicate_title(): void
    {
        $creatorToken = $this->loginAs('creator@flipplay.test');
        $headers = $this->authHeader($creatorToken);

        $this->postJson('/api/creator/media', [
            'title' => '',
            'type' => 'Video Streaming',
            'genre' => 'Action',
            'release_year' => 2023,
            'rating' => 8.0,
        ], $headers)->assertStatus(422)->assertJsonValidationErrors(['title']);

        $this->postJson('/api/creator/media', [
            'title' => 'Attack on Titan: The Final Chapters',
            'type' => 'Video Streaming',
            'genre' => 'Action',
            'release_year' => 2023,
            'rating' => 9.0,
        ], $headers)->assertStatus(422)->assertJsonValidationErrors(['title']);
    }

    public function test_creator_can_upload_thumbnail_and_receive_public_url(): void
    {
        Storage::fake('public');
        $creatorToken = $this->loginAs('creator@flipplay.test');
        $media = Media::firstOrFail();

        $file = UploadedFile::fake()->create('aot-cover.png', 512, 'image/png');

        $response = $this->post("/api/creator/media/{$media->id}/thumbnail", [
            'thumbnail' => $file,
        ], [
            'Authorization' => "Bearer {$creatorToken}",
            'Accept' => 'application/json',
        ]);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'message',
                'thumbnail_url',
                'data' => ['id', 'thumbnail_path', 'thumbnail_url'],
            ]);

        $path = $response->json('data.thumbnail_path');
        $url = $response->json('thumbnail_url');

        Storage::disk('public')->assertExists($path);
        $this->assertStringContainsString('/storage/' . $path, $url);
    }

    public function test_thumbnail_upload_validates_file_type_size_and_presence(): void
    {
        Storage::fake('public');
        $creatorToken = $this->loginAs('creator@flipplay.test');
        $media = Media::firstOrFail();
        $headers = [
            'Authorization' => "Bearer {$creatorToken}",
            'Accept' => 'application/json',
        ];

        $this->post("/api/creator/media/{$media->id}/thumbnail", [], $headers)
            ->assertStatus(422)
            ->assertJsonValidationErrors(['thumbnail']);

        $this->post("/api/creator/media/{$media->id}/thumbnail", [
            'thumbnail' => UploadedFile::fake()->create('dokumen.pdf', 100, 'application/pdf'),
        ], $headers)
            ->assertStatus(422)
            ->assertJsonValidationErrors(['thumbnail']);

        $this->post("/api/creator/media/{$media->id}/thumbnail", [
            'thumbnail' => UploadedFile::fake()->create('terlalu-besar.jpg', 3000, 'image/jpeg'),
        ], $headers)
            ->assertStatus(422)
            ->assertJsonValidationErrors(['thumbnail']);
    }

    public function test_authenticated_user_can_manage_collection_with_validation(): void
    {
        $user = User::where('email', 'rizky@flipplay.test')->firstOrFail();
        $token = $this->loginAs('rizky@flipplay.test');
        $headers = $this->authHeader($token);

        $media = Media::where('title', 'Cyberpunk: Edgerunners')->firstOrFail();

        $this->getJson("/api/users/{$user->id}/collection", $headers)
            ->assertStatus(200);

        $this->postJson("/api/users/{$user->id}/collection", [
            'media_id' => $media->id,
            'status' => 'Watching',
            'notes' => 'Mulai menonton episode 1',
        ], $headers)
            ->assertStatus(201)
            ->assertJsonFragment(['message' => "Media '{$media->title}' berhasil ditambahkan ke koleksi {$user->name}."]);

        $this->postJson("/api/users/{$user->id}/collection", [
            'media_id' => $media->id,
        ], $headers)
            ->assertStatus(422)
            ->assertJsonFragment(['error' => 'DUPLICATE_MEDIA_COLLECTION']);

        $this->deleteJson("/api/users/{$user->id}/collection/{$media->id}", [], $headers)
            ->assertStatus(200)
            ->assertJsonFragment(['message' => "Media '{$media->title}' berhasil dihapus dari koleksi {$user->name}."]);

        $this->deleteJson("/api/users/{$user->id}/collection/{$media->id}", [], $headers)
            ->assertStatus(404)
            ->assertJsonFragment(['error' => 'MEDIA_NOT_IN_COLLECTION']);
    }

    public function test_cors_allows_frontend_origin_requests(): void
    {
        $preflight = $this->call('OPTIONS', '/api/media', [], [], [], [
            'HTTP_ORIGIN' => 'http://localhost:5173',
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'POST',
            'HTTP_ACCESS_CONTROL_REQUEST_HEADERS' => 'Authorization, Content-Type',
        ]);

        $preflight->assertStatus(204)
            ->assertHeader('Access-Control-Allow-Origin', '*');

        $response = $this->getJson('/api/media', [
            'Origin' => 'http://localhost:5173',
        ]);

        $response->assertStatus(200)
            ->assertHeader('Access-Control-Allow-Origin', '*');
    }

    public function test_creator_studio_publication_workflow_and_catalog_visibility(): void
    {
        $creatorToken = $this->loginAs('creator@flipplay.test');
        $user = User::where('role', 'user')->firstOrFail();
        $initialCollectionCount = $user->media()->count();
        $userToken = $this->loginAs($user->email);

        $createResponse = $this->postJson('/api/creator/media', [
            'title' => 'Frieren Draft Exclusive',
            'type' => 'Video Streaming',
            'genre' => 'Fantasy',
            'release_year' => 2026,
            'rating' => 9.1,
            'is_available' => true,
            'publication_status' => 'published',
        ], $this->authHeader($creatorToken));

        $createResponse->assertStatus(201)
            ->assertJsonPath('data.publication_status', 'draft');

        $mediaId = $createResponse->json('data.id');
        $this->assertDatabaseHas('media', [
            'id' => $mediaId,
            'publication_status' => 'draft',
        ]);

        $this->putJson("/api/creator/media/{$mediaId}", [
            'genre' => 'Adventure / Fantasy',
            'publication_status' => 'published',
        ], $this->authHeader($creatorToken))
            ->assertStatus(200)
            ->assertJsonPath('data.genre', 'Adventure / Fantasy')
            ->assertJsonPath('data.publication_status', 'draft');

        $this->getJson('/api/creator/media?publication_status=draft', $this->authHeader($creatorToken))
            ->assertStatus(200)
            ->assertJsonFragment(['id' => $mediaId]);

        $this->getJson("/api/creator/media/{$mediaId}", $this->authHeader($creatorToken))
            ->assertStatus(200)
            ->assertJsonPath('data.publication_status', 'draft');

        $this->getJson('/api/media?search=Frieren%20Draft%20Exclusive')
            ->assertStatus(200)
            ->assertJsonCount(0, 'data');

        $this->getJson('/api/media?publication_status=draft&search=Frieren%20Draft%20Exclusive')
            ->assertStatus(200)
            ->assertJsonCount(0, 'data');

        $this->getJson("/api/media/{$mediaId}")
            ->assertStatus(404);

        $this->postJson("/api/users/{$user->id}/collection", [
            'media_id' => $mediaId,
            'status' => 'Saved',
        ], $this->authHeader($userToken))
            ->assertStatus(404)
            ->assertJsonFragment(['error' => 'MEDIA_NOT_PUBLISHED']);

        auth('api')->unsetToken();
        $this->app['auth']->forgetGuards();

        $this->patchJson("/api/creator/media/{$mediaId}/publication", [
            'publication_status' => 'published',
        ])->assertStatus(401);

        $this->patchJson("/api/creator/media/{$mediaId}/publication", [
            'publication_status' => 'published',
        ], $this->authHeader($userToken))->assertStatus(403);

        $this->patchJson("/api/creator/media/{$mediaId}/publication", [
            'publication_status' => 'archived',
        ], $this->authHeader($creatorToken))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['publication_status']);

        $this->patchJson("/api/creator/media/{$mediaId}/publication", [
            'publication_status' => 'published',
        ], $this->authHeader($creatorToken))
            ->assertStatus(200)
            ->assertJsonPath('data.publication_status', 'published');

        $this->assertDatabaseHas('media', [
            'id' => $mediaId,
            'publication_status' => 'published',
        ]);

        $this->getJson('/api/media?search=Frieren%20Draft%20Exclusive')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.publication_status', 'published');

        $this->getJson("/api/media/{$mediaId}")
            ->assertStatus(200)
            ->assertJsonPath('data.publication_status', 'published');

        $this->postJson("/api/users/{$user->id}/collection", [
            'media_id' => $mediaId,
            'status' => 'Watching',
        ], $this->authHeader($userToken))
            ->assertStatus(201);

        $collectionAfterPublish = $this->getJson("/api/users/{$user->id}/collection", $this->authHeader($userToken))
            ->assertStatus(200)
            ->assertJsonCount($initialCollectionCount + 1, 'data');

        $idsAfterPublish = collect($collectionAfterPublish->json('data'))->pluck('id')->all();
        $this->assertContains($mediaId, $idsAfterPublish);

        $this->patchJson("/api/creator/media/{$mediaId}/publication", [
            'publication_status' => 'draft',
        ], $this->authHeader($creatorToken))
            ->assertStatus(200)
            ->assertJsonPath('data.publication_status', 'draft');

        $this->getJson('/api/media?search=Frieren%20Draft%20Exclusive')
            ->assertStatus(200)
            ->assertJsonCount(0, 'data');

        $this->getJson("/api/media/{$mediaId}")
            ->assertStatus(404);

        $collectionAfterDraft = $this->getJson("/api/users/{$user->id}/collection", $this->authHeader($userToken))
            ->assertStatus(200)
            ->assertJsonCount($initialCollectionCount, 'data');

        $idsAfterDraft = collect($collectionAfterDraft->json('data'))->pluck('id')->all();
        $this->assertNotContains($mediaId, $idsAfterDraft);

        $this->getJson('/api/creator/media?publication_status=draft', $this->authHeader($creatorToken))
            ->assertStatus(200)
            ->assertJsonFragment(['id' => $mediaId]);
    }
}
