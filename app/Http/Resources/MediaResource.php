<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MediaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'type' => $this->type,
            'genre' => $this->genre,
            'release_year' => $this->release_year,
            'rating' => (float) $this->rating,
            'is_available' => (bool) $this->is_available,
            'thumbnail_path' => $this->thumbnail_path,
            'thumbnail_url' => $this->thumbnail_url,
            'video_details' => $this->when(
                $this->type === 'Video Streaming' || $this->duration_minutes !== null,
                [
                    'duration_minutes' => $this->duration_minutes,
                    'resolution' => $this->resolution,
                    'category' => $this->category,
                ]
            ),
            'reading_details' => $this->when(
                $this->type === 'Digital Reading' || $this->total_pages !== null,
                [
                    'total_pages' => $this->total_pages,
                    'author' => $this->author,
                    'reading_format' => $this->reading_format,
                ]
            ),
            'collection_meta' => $this->whenPivotLoaded('media_user', function () {
                return [
                    'status' => $this->pivot->status,
                    'notes' => $this->pivot->notes,
                    'added_at' => $this->pivot->created_at?->toIso8601String(),
                ];
            }),
            'saved_by_users' => UserResource::collection($this->whenLoaded('users')),
            'photos_count' => $this->whenCounted('photos'),
            'photos' => MediaPhotoResource::collection($this->whenLoaded('photos')),
            'reviews_count' => $this->whenCounted('reviews'),
            'average_review_rating' => $this->when(
                $this->relationLoaded('reviews') || array_key_exists('reviews_avg_rating', $this->resource->getAttributes()),
                function () {
                    if ($this->relationLoaded('reviews')) {
                        return $this->reviews->count() > 0
                            ? round((float) $this->reviews->avg('rating'), 1)
                            : null;
                    }

                    return $this->reviews_avg_rating !== null
                        ? round((float) $this->reviews_avg_rating, 1)
                        : null;
                }
            ),
            'reviews' => MediaReviewResource::collection($this->whenLoaded('reviews')),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
