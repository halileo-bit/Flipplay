<?php

declare(strict_types=1);

namespace FlipPlay;

/**
 * Class Library
 * 
 * Kelas pengelola katalog media utama FlipPlay (Media Library Engine).
 * Bertanggung jawab menyimpan, menyaring, mencari, dan mengelola entitas Media.
 * 
 * Menerapkan prinsip Encapsulation dan Association (Dependency terhadap objek Media).
 */
class Library
{
    private string $name;

    /**
     * @var array<Media> Koleksi objek Media yang tersimpan
     */
    private array $mediaList = [];

    public function __construct(string $name = "FlipPlay Central Library")
    {
        $this->name = $name;
    }

    public function getName(): string
    {
        return $this->name;
    }

    /**
     * Menambahkan media baru ke dalam katalog perpustakaan
     */
    public function addMedia(Media $media): void
    {
        $this->mediaList[$media->getId()] = $media;
    }

    /**
     * Mengambil seluruh daftar media
     * 
     * @return array<Media>
     */
    public function getAllMedia(): array
    {
        return array_values($this->mediaList);
    }

    /**
     * Mengambil daftar media yang sedang berstatus tersedia
     * 
     * @return array<Media>
     */
    public function getAvailableMedia(): array
    {
        return array_values(array_filter($this->mediaList, fn(Media $m) => $m->isAvailable()));
    }

    /**
     * Mencari media berdasarkan kecocokan kata kunci pada judul (case-insensitive)
     * 
     * @return array<Media>
     */
    public function searchByTitle(string $keyword): array
    {
        $keyword = trim(strtolower($keyword));
        if ($keyword === '') {
            return [];
        }

        $results = [];
        foreach ($this->mediaList as $media) {
            if (str_contains(strtolower($media->getTitle()), $keyword)) {
                $results[] = $media;
            }
        }

        return $results;
    }

    /**
     * Mencari satu objek media spesifik berdasarkan ID
     */
    public function findMediaById(string $id): ?Media
    {
        return $this->mediaList[$id] ?? null;
    }

    /**
     * Mengembalikan jumlah total media dalam library
     */
    public function getTotalMediaCount(): int
    {
        return count($this->mediaList);
    }
}
