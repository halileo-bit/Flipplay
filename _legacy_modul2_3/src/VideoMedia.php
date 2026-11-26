<?php

declare(strict_types=1);

namespace FlipPlay;

/**
 * Class VideoMedia
 * 
 * Kelas turunan (Child Class) dari Media yang merepresentasikan konten video,
 * seperti Serial Anime, Film, atau Seri TV pada FlipPlay.
 * 
 * Menerapkan prinsip Inheritance, Encapsulation, dan Method Overriding (Polymorphism).
 */
class VideoMedia extends Media
{
    // Private properties khusus untuk entitas Video
    private int $durationMinutes;
    private string $resolution;
    private string $category;

    /**
     * Constructor VideoMedia
     * Memanggil parent constructor dari kelas Media dan menginisialisasi properti spesifik Video
     */
    public function __construct(
        string $id,
        string $title,
        string $genre,
        int $releaseYear,
        float $rating,
        int $durationMinutes,
        string $resolution = "1080p Full HD",
        string $category = "Anime Series",
        bool $isAvailable = true
    ) {
        // Pemanggilan constructor kelas induk
        parent::__construct($id, $title, $genre, $releaseYear, $rating, $isAvailable);

        $this->durationMinutes = $durationMinutes;
        $this->resolution = $resolution;
        $this->category = $category;
    }

    // --- Getter Methods ---

    public function getDurationMinutes(): int
    {
        return $this->durationMinutes;
    }

    public function getResolution(): string
    {
        return $this->resolution;
    }

    public function getCategory(): string
    {
        return $this->category;
    }

    // --- Implementasi Abstract Methods (Polymorphism) ---

    public function getType(): string
    {
        return "Video Streaming";
    }

    public function getDetails(): string
    {
        $statusStr = $this->isAvailable ? "Tersedia" : "Sedang Tidak Tersedia";
        return sprintf(
            "[%s] %s\n" .
            "  - ID          : %s\n" .
            "  - Kategori    : %s\n" .
            "  - Genre       : %s\n" .
            "  - Tahun Rilis : %d\n" .
            "  - Rating      : %.1f/10\n" .
            "  - Durasi      : %d Menit\n" .
            "  - Kualitas    : %s\n" .
            "  - Status      : %s",
            $this->getType(),
            $this->title,
            $this->id,
            $this->category,
            $this->genre,
            $this->releaseYear,
            $this->rating,
            $this->durationMinutes,
            $this->resolution,
            $statusStr
        );
    }

    public function consume(): string
    {
        return "▶ Memutar {$this->category} '{$this->title}' pada resolusi {$this->resolution} (Durasi: {$this->durationMinutes} menit)...";
    }
}
