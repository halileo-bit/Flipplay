<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Media;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\AddMediaToCollectionRequest;
use App\Http\Resources\UserResource;
use App\Http\Resources\MediaResource;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class UserController extends Controller
{
    /**
     * Menampilkan daftar seluruh pengguna FlipPlay beserta jumlah koleksinya.
     */
    public function index(Request $request)
    {
        $users = User::withCount('media')
            ->latest('id')
            ->paginate($request->query('per_page', 10));

        return UserResource::collection($users);
    }

    /**
     * Menampilkan detail pengguna beserta seluruh koleksi media yang dimilikinya.
     */
    public function show(User $user): UserResource
    {
        return new UserResource($user->load('media'));
    }

    /**
     * Membuat data pengguna baru di sistem FlipPlay.
     */
    public function store(StoreUserRequest $request)
    {
        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'membership_tier' => $request->input('membership_tier', 'VIP Member'),
            'password' => bcrypt($request->input('password', 'password123')),
        ]);

        return (new UserResource($user))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Memperbarui informasi profil pengguna.
     */
    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'email' => 'sometimes|required|email|max:255|unique:users,email,' . $user->id,
            'membership_tier' => 'nullable|string|max:50',
        ]);

        $user->update($validated);

        return new UserResource($user);
    }

    /**
     * Menghapus akun pengguna dari sistem.
     */
    public function destroy(User $user): JsonResponse
    {
        $user->delete();

        return response()->json([
            'message' => 'Pengguna berhasil dihapus dari sistem FlipPlay.',
        ], 200);
    }

    /**
     * CUSTOM ACTION: Menampilkan daftar koleksi media yang dimiliki seorang pengguna.
     * GET /api/users/{user}/collection
     */
    public function collection(User $user)
    {
        $collection = $user->media()->latest('media_user.created_at')->paginate(10);

        return MediaResource::collection($collection);
    }

    /**
     * CUSTOM ACTION: Menambahkan media ke dalam koleksi pribadi pengguna.
     * POST /api/users/{user}/collection
     *
     * Dilengkapi validasi pencegahan duplikasi: jika media sudah ada di koleksi pengguna,
     * sistem akan menolak dan mengembalikan HTTP 422 Unprocessable Entity.
     */
    public function addToCollection(AddMediaToCollectionRequest $request, User $user): JsonResponse
    {
        $mediaId = $request->validated()['media_id'];
        $media = Media::findOrFail($mediaId);

        // Validasi: Cek apakah media sudah ada di koleksi pengguna
        if ($user->media()->where('media_id', $mediaId)->exists()) {
            return response()->json([
                'message' => 'Media sudah ada di dalam koleksi pengguna ini.',
                'error' => 'DUPLICATE_MEDIA_COLLECTION',
            ], 422);
        }

        // Tambahkan relasi ke pivot table media_user
        $user->media()->attach($mediaId, [
            'status' => $request->input('status', 'Saved'),
            'notes' => $request->input('notes'),
        ]);

        return response()->json([
            'message' => "Media '{$media->title}' berhasil ditambahkan ke koleksi {$user->name}.",
            'data' => new UserResource($user->load('media')),
        ], 201);
    }

    /**
     * CUSTOM ACTION: Menghapus media dari koleksi pengguna.
     * DELETE /api/users/{user}/collection/{media}
     */
    public function removeFromCollection(User $user, Media $media): JsonResponse
    {
        // Pastikan media memang ada dalam koleksi pengguna ini
        if (!$user->media()->where('media_id', $media->id)->exists()) {
            return response()->json([
                'message' => 'Media ini tidak ditemukan di dalam koleksi pengguna.',
                'error' => 'MEDIA_NOT_IN_COLLECTION',
            ], 404);
        }

        // Lepaskan relasi antartabel
        $user->media()->detach($media->id);

        return response()->json([
            'message' => "Media '{$media->title}' berhasil dihapus dari koleksi {$user->name}.",
        ], 200);
    }
}
