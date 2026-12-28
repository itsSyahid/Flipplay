<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\UserCollectionController;
use App\Http\Controllers\CreatorStudioController;

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    Route::middleware('auth:api')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('refresh', [AuthController::class, 'refresh']);
        Route::post('logout', [AuthController::class, 'logout']);
    });
});

// Katalog media dapat dilihat publik.
Route::get('media', [MediaController::class, 'index']);
Route::get('media/{medium}', [MediaController::class, 'show']);

// Koleksi hanya dapat diakses oleh pemilik akun yang sedang login.
Route::middleware('auth:api')->group(function () {
    Route::get('/my/collection', function (\Illuminate\Http\Request $request) {
        return \App\Http\Resources\MediaResource::collection(
            $request->user()->media()->with('creator')->latest('media.created_at')->paginate(10)
        );
    });
    Route::post('/my/collection/{media}', function (\Illuminate\Http\Request $request, \App\Models\Media $media) {
        $request->user()->media()->syncWithoutDetaching([$media->id]);
        return response()->json(['message' => 'Media ditambahkan ke koleksi.'], 201);
    });
    Route::delete('/my/collection/{media}', function (\Illuminate\Http\Request $request, \App\Models\Media $media) {
        $request->user()->media()->detach($media->id);
        return response()->json(['message' => 'Media dihapus dari koleksi.']);
    });

    Route::middleware('role:creator')->prefix('creator/studio')->group(function () {
        Route::get('media', [CreatorStudioController::class, 'index']);
        Route::post('media', [CreatorStudioController::class, 'store']);
        Route::match(['put', 'patch'], 'media/{medium}', [CreatorStudioController::class, 'update']);
        Route::delete('media/{medium}', [CreatorStudioController::class, 'destroy']);
    });
});
