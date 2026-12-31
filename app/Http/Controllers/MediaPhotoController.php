<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaPhotoRequest;
use App\Http\Resources\MediaPhotoResource;
use App\Models\Media;
use App\Models\MediaPhoto;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;

class MediaPhotoController extends Controller
{
    public function index(Media $media)
    {
        $photos = $media->photos()->with('user')->get();

        return MediaPhotoResource::collection($photos);
    }

    public function store(StoreMediaPhotoRequest $request, Media $media): JsonResponse
    {
        $files = [];
        if ($request->hasFile('photos')) {
            $files = $request->file('photos');
        } elseif ($request->hasFile('photo')) {
            $files = [$request->file('photo')];
        }

        $caption = $request->validated()['caption'] ?? null;
        $userId = auth('api')->id();
        $created = [];

        foreach ($files as $file) {
            $path = $file->store('gallery', 'public');
            $photo = $media->photos()->create([
                'user_id' => $userId,
                'photo_path' => $path,
                'caption' => $caption,
            ]);
            $photo->load('user');
            $created[] = $photo;
        }

        $count = count($created);

        return response()->json([
            'message' => $count === 1
                ? '1 foto galeri berhasil diunggah.'
                : "{$count} foto galeri berhasil diunggah.",
            'data' => MediaPhotoResource::collection(collect($created)),
        ], 201);
    }

    public function destroy(Media $media, MediaPhoto $photo): JsonResponse
    {
        if ((int) $photo->media_id !== (int) $media->id) {
            return response()->json([
                'message' => 'Foto galeri tidak ditemukan pada media ini.',
            ], 404);
        }

        $currentUser = auth('api')->user();
        if ((int) $photo->user_id !== (int) $currentUser->id && $currentUser->role !== 'creator') {
            return response()->json([
                'message' => 'Forbidden: Anda hanya dapat menghapus foto galeri yang Anda unggah sendiri.',
            ], 403);
        }

        if ($photo->photo_path) {
            Storage::disk('public')->delete($photo->photo_path);
        }

        $photo->delete();

        return response()->json([
            'message' => 'Foto galeri berhasil dihapus.',
        ], 200);
    }
}
