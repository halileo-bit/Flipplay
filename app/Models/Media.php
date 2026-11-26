<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Media extends Model
{
    use HasFactory;

    /**
     * Nama tabel di database
     *
     * @var string
     */
    protected $table = 'media';

    /**
     * Atribut yang dapat diisi secara massal
     *
     * @var list<string>
     */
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
    ];

    /**
     * Type casting atribut
     *
     * @return array<string, string>
     */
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

    /**
     * Relasi many-to-many ke entitas User (Pengguna yang menyimpan media ini di koleksinya)
     */
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'media_user')
            ->withPivot('status', 'notes')
            ->withTimestamps();
    }
}
