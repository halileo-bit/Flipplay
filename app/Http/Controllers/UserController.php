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
    public function index(Request $request)
    {
        $users = User::withCount('media')
            ->latest('id')
            ->paginate($request->query('per_page', 10));

        return UserResource::collection($users);
    }

    public function show(User $user): UserResource
    {
        return new UserResource($user->load('media'));
    }

    public function store(StoreUserRequest $request)
    {
        $user = new User([
            'name' => $request->name,
            'email' => $request->email,
            'membership_tier' => $request->input('membership_tier', 'VIP Member'),
            'password' => $request->input('password', 'password123'),
        ]);
        $user->role = 'user';
        $user->save();

        return (new UserResource($user))
            ->response()
            ->setStatusCode(201);
    }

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

    public function destroy(User $user): JsonResponse
    {
        $user->delete();

        return response()->json([
            'message' => 'Pengguna berhasil dihapus dari sistem FlipPlay.',
        ], 200);
    }

    public function collection(User $user)
    {
        $collection = $user->media()
            ->where('publication_status', 'published')
            ->latest('media_user.created_at')
            ->paginate(10);

        return MediaResource::collection($collection);
    }

    public function addToCollection(AddMediaToCollectionRequest $request, User $user): JsonResponse
    {
        $mediaId = $request->validated()['media_id'];
        $media = Media::findOrFail($mediaId);

        if ($media->publication_status !== 'published') {
            return response()->json([
                'message' => 'Konten belum dipublikasikan ke katalog FlipPlay.',
                'error' => 'MEDIA_NOT_PUBLISHED',
            ], 404);
        }

        if ($user->media()->where('media_id', $mediaId)->exists()) {
            return response()->json([
                'message' => 'Media sudah ada di dalam koleksi pengguna ini.',
                'error' => 'DUPLICATE_MEDIA_COLLECTION',
            ], 422);
        }

        $user->media()->attach($mediaId, [
            'status' => $request->input('status', 'Saved'),
            'notes' => $request->input('notes'),
        ]);

        return response()->json([
            'message' => "Media '{$media->title}' berhasil ditambahkan ke koleksi {$user->name}.",
            'data' => new UserResource($user->load('media')),
        ], 201);
    }

    public function removeFromCollection(User $user, Media $media): JsonResponse
    {
        if (!$user->media()->where('media_id', $media->id)->exists()) {
            return response()->json([
                'message' => 'Media ini tidak ditemukan di dalam koleksi pengguna.',
                'error' => 'MEDIA_NOT_IN_COLLECTION',
            ], 404);
        }

        $user->media()->detach($media->id);

        return response()->json([
            'message' => "Media '{$media->title}' berhasil dihapus dari koleksi {$user->name}.",
        ], 200);
    }
}
