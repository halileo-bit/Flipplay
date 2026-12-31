<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MediaPhoto extends Model
{
    use HasFactory;

    protected $table = 'media_photos';

    protected $fillable = [
        'media_id',
        'user_id',
        'photo_path',
        'caption',
    ];

    protected function casts(): array
    {
        return [
            'media_id' => 'integer',
            'user_id' => 'integer',
        ];
    }

    public function getPhotoUrlAttribute(): ?string
    {
        if (! $this->photo_path) {
            return null;
        }

        return url('storage/' . ltrim($this->photo_path, '/'));
    }

    public function media(): BelongsTo
    {
        return $this->belongsTo(Media::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
