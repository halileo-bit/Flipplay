<?php

declare(strict_types=1);

namespace FlipPlay;

/**
 * Abstract Class Media
 * 
 * Kelas induk (Parent Class / Abstract Base Class) yang merepresentasikan
 * entitas umum media hiburan pada ekosistem FlipPlay.
 * 
 * Menerapkan prinsip Abstraction, Encapsulation, dan Polymorphism.
 */
abstract class Media
{
    // Protected properties agar dapat diakses oleh kelas turunan (inheritance)
    protected string $id;
    protected string $title;
    protected string $genre;
    protected int $releaseYear;
    protected float $rating;
    protected bool $isAvailable;

    /**
     * Constructor untuk inisialisasi properti dasar Media
     */
    public function __construct(
        string $id,
        string $title,
        string $genre,
        int $releaseYear,
        float $rating,
        bool $isAvailable = true
    ) {
        $this->id = $id;
        $this->title = $title;
        $this->genre = $genre;
        $this->releaseYear = $releaseYear;
        $this->rating = $rating;
        $this->isAvailable = $isAvailable;
    }

    // --- Getter & Setter Methods dengan Type Hinting & Return Type ---

    public function getId(): string
    {
        return $this->id;
    }

    public function getTitle(): string
    {
        return $this->title;
    }

    public function getGenre(): string
    {
        return $this->genre;
    }

    public function getReleaseYear(): int
    {
        return $this->releaseYear;
    }

    public function getRating(): float
    {
        return $this->rating;
    }

    public function isAvailable(): bool
    {
        return $this->isAvailable;
    }

    public function setAvailability(bool $isAvailable): void
    {
        $this->isAvailable = $isAvailable;
    }

    // --- Abstract Methods yang wajib diimplementasikan oleh kelas turunan ---

    /**
     * Mengembalikan kategori tipe spesifik media (misal: Video Streaming / Digital Reading)
     */
    abstract public function getType(): string;

    /**
     * Mengembalikan informasi detail spesifik dari media
     */
    abstract public function getDetails(): string;

    /**
     * Mensimulasikan konsumsi media (memutar video atau membuka bacaan)
     */
    abstract public function consume(): string;
}
