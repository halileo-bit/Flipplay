<?php

declare(strict_types=1);

namespace FlipPlay;

/**
 * Class User
 * 
 * Kelas yang merepresentasikan pengguna / member pada platform FlipPlay.
 * Memiliki daftar koleksi media favorit (Watchlist / Reading list)
 * serta riwayat aktivitas konsumsi media.
 * 
 * Menerapkan prinsip Encapsulation dan Association terhadap objek Media.
 */
class User
{
    private string $userId;
    private string $name;
    private string $membershipTier;

    /**
     * @var array<string, Media> Koleksi media yang disimpan oleh pengguna
     */
    private array $savedCollection = [];

    /**
     * @var array<string> Riwayat aktivitas pengguna
     */
    private array $activityHistory = [];

    public function __construct(
        string $userId,
        string $name,
        string $membershipTier = "VIP Member"
    ) {
        $this->userId = $userId;
        $this->name = $name;
        $this->membershipTier = $membershipTier;
    }

    // --- Getter Methods ---

    public function getUserId(): string
    {
        return $this->userId;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function getMembershipTier(): string
    {
        return $this->membershipTier;
    }

    /**
     * Menambahkan media ke dalam koleksi pribadi pengguna
     */
    public function addToCollection(Media $media): bool
    {
        if (isset($this->savedCollection[$media->getId()])) {
            return false; // Sudah ada di koleksi
        }

        $this->savedCollection[$media->getId()] = $media;
        return true;
    }

    /**
     * Menghapus media dari koleksi pengguna berdasarkan ID
     */
    public function removeFromCollection(string $mediaId): bool
    {
        if (isset($this->savedCollection[$mediaId])) {
            unset($this->savedCollection[$mediaId]);
            return true;
        }

        return false;
    }

    /**
     * Mendapatkan seluruh media dalam koleksi pribadi pengguna
     * 
     * @return array<Media>
     */
    public function getSavedCollection(): array
    {
        return array_values($this->savedCollection);
    }

    /**
     * Memeriksa apakah media tertentu sudah ada di dalam koleksi
     */
    public function hasInCollection(string $mediaId): bool
    {
        return isset($this->savedCollection[$mediaId]);
    }

    /**
     * Mengakses media (memutar video / membuka bacaan) dan mencatat ke riwayat aktivitas
     */
    public function consumeMedia(Media $media): string
    {
        $logMessage = $media->consume();
        $timestamp = date("Y-m-d H:i:s");
        $this->activityHistory[] = "[{$timestamp}] " . $logMessage;

        return $logMessage;
    }

    /**
     * Mengambil daftar riwayat aktivitas
     * 
     * @return array<string>
     */
    public function getActivityHistory(): array
    {
        return $this->activityHistory;
    }
}
