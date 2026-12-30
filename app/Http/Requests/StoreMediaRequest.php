<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255|unique:media,title',
            'type' => 'required|string|in:Video Streaming,Digital Reading',
            'genre' => 'required|string|max:100',
            'release_year' => 'required|integer|min:1900|max:2099',
            'rating' => 'required|numeric|min:0|max:10',
            'is_available' => 'sometimes|boolean',
            'duration_minutes' => 'nullable|integer|min:1',
            'resolution' => 'nullable|string|max:50',
            'category' => 'nullable|string|max:50',
            'total_pages' => 'nullable|integer|min:1',
            'author' => 'nullable|string|max:100',
            'reading_format' => 'nullable|string|max:50',
            'thumbnail' => 'nullable|file|mimes:jpg,jpeg,png,webp|max:2048',
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Judul media wajib diisi.',
            'title.unique' => 'Judul media sudah terdaftar di sistem, tidak boleh duplikat.',
            'type.required' => 'Tipe media wajib dipilih.',
            'type.in' => 'Tipe media harus berupa "Video Streaming" atau "Digital Reading".',
            'genre.required' => 'Genre media wajib diisi.',
            'release_year.required' => 'Tahun rilis wajib diisi.',
            'release_year.integer' => 'Tahun rilis harus berupa angka tahun valid.',
            'rating.required' => 'Rating media wajib diisi.',
            'rating.numeric' => 'Rating harus berupa nilai numerik (skala 0.0 - 10.0).',
            'rating.min' => 'Rating minimal adalah 0.0.',
            'rating.max' => 'Rating maksimal adalah 10.0.',
            'thumbnail.file' => 'Thumbnail harus berupa file yang valid.',
            'thumbnail.mimes' => 'Format thumbnail harus berupa file jpg, jpeg, png, atau webp.',
            'thumbnail.max' => 'Ukuran file thumbnail maksimal 2 MB (2048 KB).',
        ];
    }
}
