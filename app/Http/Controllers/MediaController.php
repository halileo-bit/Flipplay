<?php

namespace App\Http\Controllers;

use App\Models\Media;
use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaPublicationRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Requests\UploadMediaThumbnailRequest;
use App\Http\Resources\MediaResource;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    public function index(Request $request)
    {
        $isCreatorStudio = $request->routeIs('creator.*');
        $query = Media::query();

        if (! $isCreatorStudio) {
            $query->published();
        } elseif ($request->filled('publication_status')) {
            $query->where('publication_status', $request->query('publication_status'));
        }

        if ($request->filled('title')) {
            $query->where('title', 'like', '%' . $request->query('title') . '%');
        } elseif ($request->filled('search')) {
            $query->where('title', 'like', '%' . $request->query('search') . '%');
        }

        if ($request->filled('type')) {
            $query->where('type', $request->query('type'));
        }

        if ($request->filled('genre')) {
            $query->where('genre', 'like', '%' . $request->query('genre') . '%');
        }

        if ($request->has('is_available')) {
            $query->where('is_available', filter_var($request->query('is_available'), FILTER_VALIDATE_BOOLEAN));
        }

        $perPage = (int) $request->query('per_page', 10);
        $media = $query->latest('id')->paginate($perPage);

        return MediaResource::collection($media);
    }

    public function show(Request $request, Media $media): MediaResource|JsonResponse
    {
        if (! $request->routeIs('creator.*') && $media->publication_status !== 'published') {
            return response()->json([
                'message' => 'Konten belum dipublikasikan ke katalog FlipPlay.',
            ], 404);
        }

        return new MediaResource($media->load('users'));
    }

    public function store(StoreMediaRequest $request)
    {
        $data = collect($request->validated())->except(['thumbnail', 'publication_status'])->all();

        if ($request->hasFile('thumbnail')) {
            $data['thumbnail_path'] = $this->storeThumbnail($request->file('thumbnail'));
        }

        $media = new Media($data);
        $media->publication_status = 'draft';
        $media->save();

        return (new MediaResource($media))
            ->response()
            ->setStatusCode(201);
    }

    public function update(UpdateMediaRequest $request, Media $media): MediaResource
    {
        $data = collect($request->validated())->except(['thumbnail', 'publication_status'])->all();

        if ($request->hasFile('thumbnail')) {
            $data['thumbnail_path'] = $this->storeThumbnail(
                $request->file('thumbnail'),
                $media->thumbnail_path
            );
        }

        $media->update($data);

        return new MediaResource($media);
    }

    public function destroy(Media $media): JsonResponse
    {
        if ($media->thumbnail_path) {
            Storage::disk('public')->delete($media->thumbnail_path);
        }

        $media->delete();

        return response()->json([
            'message' => 'Media berhasil dihapus dari sistem FlipPlay.',
        ], 200);
    }

    public function uploadThumbnail(UploadMediaThumbnailRequest $request, Media $media): JsonResponse
    {
        $path = $this->storeThumbnail(
            $request->file('thumbnail'),
            $media->thumbnail_path
        );

        $media->update(['thumbnail_path' => $path]);

        return response()->json([
            'message' => 'Thumbnail media berhasil diunggah.',
            'thumbnail_url' => $media->thumbnail_url,
            'data' => new MediaResource($media),
        ], 200);
    }

    public function updatePublication(UpdateMediaPublicationRequest $request, Media $media): JsonResponse
    {
        $status = $request->validated()['publication_status'];
        $media->publication_status = $status;
        $media->save();

        return response()->json([
            'message' => $status === 'published'
                ? "Konten '{$media->title}' berhasil dipublikasikan ke katalog FlipPlay."
                : "Konten '{$media->title}' dikembalikan ke status draft dan disembunyikan dari katalog.",
            'data' => new MediaResource($media),
        ], 200);
    }

    private function storeThumbnail(UploadedFile $file, ?string $oldPath = null): string
    {
        if ($oldPath) {
            Storage::disk('public')->delete($oldPath);
        }

        return $file->store('thumbnails', 'public');
    }
}
