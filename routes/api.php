<?php

use App\Http\Controllers\MediaController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes - FlipPlay Backend REST API (Modul 4)
|--------------------------------------------------------------------------
|
| Seluruh endpoint API untuk ekosistem FlipPlay didaftarkan di sini.
| Termasuk:
| 1. CRUD Standar Media (index, show, store, update, destroy)
| 2. CRUD Standar Pengguna / User
| 3. Custom Actions Relasi Antartabel (Koleksi Media Pengguna)
|
*/

// --- 1. CRUD Standar Media ---
Route::apiResource('media', MediaController::class)->parameters([
    'media' => 'media',
]);

// --- 2. CRUD Standar Pengguna (User) ---
Route::apiResource('users', UserController::class);

// --- 3. Custom Actions Relasi Koleksi Media Milik Pengguna ---
// Menampilkan koleksi media milik seorang pengguna
Route::get('users/{user}/collection', [UserController::class, 'collection']);

// Menambahkan media ke dalam koleksi pribadi pengguna (dengan validasi anti-duplikasi)
Route::post('users/{user}/collection', [UserController::class, 'addToCollection']);

// Menghapus media dari koleksi pengguna
Route::delete('users/{user}/collection/{media}', [UserController::class, 'removeFromCollection']);
