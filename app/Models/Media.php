<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Media extends Model
{
    use HasFactory;

    protected $table = 'media';

    protected $fillable = [
        'title',
        'type',
        'genre',
        'release_year',
        'rating',
        'is_available',
        'duration_minutes',
        'resolution',
        'category',
        'total_pages',
        'author',
        'reading_format',
        'thumbnail_path',
    ];

    protected function casts(): array
    {
        return [
            'release_year' => 'integer',
            'rating' => 'float',
            'is_available' => 'boolean',
            'duration_minutes' => 'integer',
            'total_pages' => 'integer',
        ];
    }

    public function getThumbnailUrlAttribute(): ?string
    {
        if (! $this->thumbnail_path) {
            return null;
        }

        return url('storage/' . ltrim($this->thumbnail_path, '/'));
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'media_user')
            ->withPivot('status', 'notes')
            ->withTimestamps();
    }

    public function photos(): HasMany
    {
        return $this->hasMany(MediaPhoto::class)->latest('id');
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(MediaReview::class)->latest('id');
    }
}
