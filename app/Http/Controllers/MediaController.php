<?php

namespace App\Http\Controllers;

use App\Models\Media;
use App\Http\Resources\MediaResource;
use Illuminate\Http\JsonResponse;

class MediaController extends Controller
{
    public function index()
    {
        return MediaResource::collection(Media::with('creator')->latest()->paginate(10));
    }

    public function show(Media $medium)
    {
        $medium->load(['users', 'creator']);
        return new MediaResource($medium);
    }

    public function destroy(Media $medium): JsonResponse
    {
        // Penghapusan media dilakukan pemilik melalui Creator Studio.
        return response()->json(['message' => 'Gunakan endpoint Creator Studio untuk menghapus media.'], 403);
    }
}
