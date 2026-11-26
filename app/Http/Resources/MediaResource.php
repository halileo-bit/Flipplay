<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MediaResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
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

            // Detail spesifik konten Video Streaming
            'video_details' => $this->when(
                $this->type === 'Video Streaming' || $this->duration_minutes !== null,
                [
                    'duration_minutes' => $this->duration_minutes,
                    'resolution' => $this->resolution,
                    'category' => $this->category,
                ]
            ),

            // Detail spesifik konten Digital Reading
            'reading_details' => $this->when(
                $this->type === 'Digital Reading' || $this->total_pages !== null,
                [
                    'total_pages' => $this->total_pages,
                    'author' => $this->author,
                    'reading_format' => $this->reading_format,
                ]
            ),

            // Informasi pivot jika dipanggil melalui relasi koleksi pengguna
            'collection_meta' => $this->whenPivotLoaded('media_user', function () {
                return [
                    'status' => $this->pivot->status,
                    'notes' => $this->pivot->notes,
                    'added_at' => $this->pivot->created_at?->toIso8601String(),
                ];
            }),

            // Relasi pengguna yang mengoleksi media ini (whenLoaded)
            'saved_by_users' => UserResource::collection($this->whenLoaded('users')),

            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
