<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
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
            'name' => $this->name,
            'email' => $this->email,
            'membership_tier' => $this->membership_tier,

            // Relasi daftar media dalam koleksi pengguna (whenLoaded)
            'media_collection' => MediaResource::collection($this->whenLoaded('media')),
            'collection_count' => $this->whenCounted('media'),

            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
