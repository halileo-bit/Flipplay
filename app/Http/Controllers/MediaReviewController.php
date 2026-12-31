<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaReviewRequest;
use App\Http\Resources\MediaReviewResource;
use App\Models\Media;
use App\Models\MediaReview;
use Illuminate\Http\JsonResponse;

class MediaReviewController extends Controller
{
    public function index(Media $media)
    {
        $reviews = $media->reviews()->with('user')->get();
        $count = $reviews->count();

        return MediaReviewResource::collection($reviews)->additional([
            'meta' => [
                'reviews_count' => $count,
                'average_review_rating' => $count > 0 ? round((float) $reviews->avg('rating'), 1) : null,
            ],
        ]);
    }

    public function store(StoreMediaReviewRequest $request, Media $media): JsonResponse
    {
        $user = auth('api')->user();

        if ($media->reviews()->where('user_id', $user->id)->exists()) {
            return response()->json([
                'message' => 'Anda sudah menulis ulasan untuk media ini.',
                'error' => 'DUPLICATE_MEDIA_REVIEW',
                'errors' => [
                    'comment' => ['Anda sudah menulis ulasan untuk media ini.'],
                ],
            ], 422);
        }

        $review = $media->reviews()->create([
            'user_id' => $user->id,
            'rating' => $request->validated()['rating'],
            'comment' => $request->validated()['comment'],
        ]);

        $review->load('user');

        return response()->json([
            'message' => 'Ulasan Anda berhasil ditambahkan.',
            'data' => new MediaReviewResource($review),
        ], 201);
    }

    public function update(StoreMediaReviewRequest $request, Media $media, MediaReview $review): JsonResponse
    {
        if ((int) $review->media_id !== (int) $media->id) {
            return response()->json([
                'message' => 'Ulasan tidak ditemukan pada media ini.',
            ], 404);
        }

        if ((int) $review->user_id !== (int) auth('api')->id()) {
            return response()->json([
                'message' => 'Forbidden: Anda hanya dapat mengubah ulasan milik sendiri.',
            ], 403);
        }

        $review->update($request->validated());
        $review->load('user');

        return response()->json([
            'message' => 'Ulasan berhasil diperbarui.',
            'data' => new MediaReviewResource($review),
        ], 200);
    }

    public function destroy(Media $media, MediaReview $review): JsonResponse
    {
        if ((int) $review->media_id !== (int) $media->id) {
            return response()->json([
                'message' => 'Ulasan tidak ditemukan pada media ini.',
            ], 404);
        }

        $currentUser = auth('api')->user();
        if ((int) $review->user_id !== (int) $currentUser->id && $currentUser->role !== 'creator') {
            return response()->json([
                'message' => 'Forbidden: Anda tidak berhak menghapus ulasan ini.',
            ], 403);
        }

        $review->delete();

        return response()->json([
            'message' => 'Ulasan berhasil dihapus.',
        ], 200);
    }
}
