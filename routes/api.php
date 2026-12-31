<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
});

Route::apiResource('media', MediaController::class)
    ->only(['index', 'show'])
    ->parameters(['media' => 'media']);

Route::middleware('auth:api')->group(function () {
    Route::prefix('auth')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
    });

    Route::apiResource('users', UserController::class)->only(['index', 'show', 'update']);
    Route::get('users/{user}/collection', [UserController::class, 'collection']);
    Route::post('users/{user}/collection', [UserController::class, 'addToCollection']);
    Route::delete('users/{user}/collection/{media}', [UserController::class, 'removeFromCollection']);

    Route::prefix('creator')
        ->middleware('role:creator')
        ->group(function () {
            Route::apiResource('media', MediaController::class)
                ->parameters(['media' => 'media'])
                ->names('creator.media');

            Route::post('media/{media}/thumbnail', [MediaController::class, 'uploadThumbnail'])
                ->name('creator.media.thumbnail');

            Route::patch('media/{media}/publication', [MediaController::class, 'updatePublication'])
                ->name('creator.media.publication');
            Route::put('media/{media}/publication', [MediaController::class, 'updatePublication'])
                ->name('creator.media.publication.put');
        });

    Route::middleware('role:creator')->group(function () {
        Route::apiResource('media', MediaController::class)
            ->except(['index', 'show'])
            ->parameters(['media' => 'media']);
        Route::apiResource('users', UserController::class)->only(['store', 'destroy']);
    });
});
