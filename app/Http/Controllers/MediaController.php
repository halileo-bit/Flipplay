<?php

namespace App\Http\Controllers;

use App\Models\Media;
use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Resources\MediaResource;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class MediaController extends Controller
{
    /**
     * Menampilkan daftar seluruh media yang tersedia di FlipPlay.
     * Mendukung query filter pencarian berdasarkan judul (?title= atau ?search=),
     * tipe media (?type=), genre (?genre=), dan status ketersediaan (?is_available=).
     */
    public function index(Request $request)
    {
        $query = Media::query();

        // 1. Filter pencarian berdasarkan judul (Query Filter Index)
        if ($request->filled('title')) {
            $query->where('title', 'like', '%' . $request->query('title') . '%');
        } elseif ($request->filled('search')) {
            $query->where('title', 'like', '%' . $request->query('search') . '%');
        }

        // 2. Filter opsional berdasarkan tipe
        if ($request->filled('type')) {
            $query->where('type', $request->query('type'));
        }

        // 3. Filter opsional berdasarkan genre
        if ($request->filled('genre')) {
            $query->where('genre', 'like', '%' . $request->query('genre') . '%');
        }

        // 4. Filter status ketersediaan
        if ($request->has('is_available')) {
            $query->where('is_available', filter_var($request->query('is_available'), FILTER_VALIDATE_BOOLEAN));
        }

        $perPage = (int) $request->query('per_page', 10);
        $media = $query->latest('id')->paginate($perPage);

        return MediaResource::collection($media);
    }

    /**
     * Menampilkan detail satu media beserta relasi pengguna yang memasukkannya ke koleksi.
     * Menggunakan Route Model Binding dan eager loading 'users'.
     */
    public function show(Media $media): MediaResource
    {
        return new MediaResource($media->load('users'));
    }

    /**
     * Menambahkan media baru ke dalam sistem FlipPlay.
     * Menggunakan Form Request Validation (StoreMediaRequest).
     */
    public function store(StoreMediaRequest $request)
    {
        $media = Media::create($request->validated());

        return (new MediaResource($media))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Memperbarui informasi media yang ada di katalog FlipPlay.
     * Menggunakan Form Request Validation (UpdateMediaRequest).
     */
    public function update(UpdateMediaRequest $request, Media $media): MediaResource
    {
        $media->update($request->validated());

        return new MediaResource($media);
    }

    /**
     * Menghapus media dari katalog FlipPlay.
     */
    public function destroy(Media $media): JsonResponse
    {
        $media->delete();

        return response()->json([
            'message' => 'Media berhasil dihapus dari sistem FlipPlay.',
        ], 200);
    }
}
