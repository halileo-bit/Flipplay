<?php

declare(strict_types=1);

namespace FlipPlay;

/**
 * Class ReadingMedia
 * 
 * Kelas turunan (Child Class) dari Media yang merepresentasikan konten bacaan digital,
 * seperti Manga, Light Novel, Komik, atau E-Book pada FlipPlay.
 * 
 * Menerapkan prinsip Inheritance, Encapsulation, dan Method Overriding (Polymorphism).
 */
class ReadingMedia extends Media
{
    // Private properties khusus untuk entitas Bacaan Digital
    private int $totalPages;
    private string $author;
    private string $readingFormat;

    /**
     * Constructor ReadingMedia
     * Memanggil parent constructor dari kelas Media dan menginisialisasi properti spesifik Reading
     */
    public function __construct(
        string $id,
        string $title,
        string $genre,
        int $releaseYear,
        float $rating,
        int $totalPages,
        string $author,
        string $readingFormat = "Manga",
        bool $isAvailable = true
    ) {
        // Pemanggilan constructor kelas induk
        parent::__construct($id, $title, $genre, $releaseYear, $rating, $isAvailable);

        $this->totalPages = $totalPages;
        $this->author = $author;
        $this->readingFormat = $readingFormat;
    }

    // --- Getter Methods ---

    public function getTotalPages(): int
    {
        return $this->totalPages;
    }

    public function getAuthor(): string
    {
        return $this->author;
    }

    public function getReadingFormat(): string
    {
        return $this->readingFormat;
    }

    // --- Implementasi Abstract Methods (Polymorphism) ---

    public function getType(): string
    {
        return "Digital Reading";
    }

    public function getDetails(): string
    {
        $statusStr = $this->isAvailable ? "Tersedia" : "Sedang Tidak Tersedia";
        return sprintf(
            "[%s] %s\n" .
            "  - ID          : %s\n" .
            "  - Penulis     : %s\n" .
            "  - Format      : %s\n" .
            "  - Genre       : %s\n" .
            "  - Tahun Rilis : %d\n" .
            "  - Rating      : %.1f/10\n" .
            "  - Jumlah Hal  : %d Halaman\n" .
            "  - Status      : %s",
            $this->getType(),
            $this->title,
            $this->id,
            $this->author,
            $this->readingFormat,
            $this->genre,
            $this->releaseYear,
            $this->rating,
            $this->totalPages,
            $statusStr
        );
    }

    public function consume(): string
    {
        return "📖 Membuka {$this->readingFormat} '{$this->title}' oleh {$this->author} ({$this->totalPages} halaman)...";
    }
}
