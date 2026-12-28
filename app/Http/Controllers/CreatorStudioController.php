<?php

namespace App\Http\Controllers;

use App\Models\Media;
use App\Http\Requests\MediaRequest;
use App\Http\Resources\MediaResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class CreatorStudioController extends Controller
{
    public function index(Request $request)
    {
        return MediaResource::collection(
            Media::where('creator_id', $request->user()->id)->latest()->paginate(10)
        );
    }

    public function store(MediaRequest $request)
    {
        $data = $request->validated();
        if ($request->hasFile('file')) {
            $data['file_path'] = $request->file('file')->store('media', 'public');
        }
        unset($data['file']);
        $data['creator_id'] = $request->user()->id;

        $media = Media::create($data);
        return (new MediaResource($media))->response()->setStatusCode(201);
    }

    public function update(MediaRequest $request, Media $medium)
    {
        abort_unless($medium->creator_id === $request->user()->id, 403, 'Anda bukan pemilik media ini.');

        $data = $request->validated();
        if ($request->hasFile('file')) {
            if ($medium->file_path) Storage::disk('public')->delete($medium->file_path);
            $data['file_path'] = $request->file('file')->store('media', 'public');
        }
        unset($data['file']);
        $medium->update($data);

        return new MediaResource($medium->fresh());
    }

    public function destroy(Request $request, Media $medium)
    {
        abort_unless($medium->creator_id === $request->user()->id, 403, 'Anda bukan pemilik media ini.');
        if ($medium->file_path) Storage::disk('public')->delete($medium->file_path);
        $medium->delete();

        return response()->json(['message' => 'Media berhasil dihapus dari Creator Studio.']);
    }
}
