<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMediaRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255|unique:media,title',
            'type' => 'required|string|in:Video Streaming,Digital Reading',
            'genre' => 'required|string|max:100',
            'release_year' => 'required|integer|min:1900|max:2099',
            'rating' => 'required|numeric|min:0|max:10',
            'is_available' => 'sometimes|boolean',

            // Atribut opsional khusus Video Streaming
            'duration_minutes' => 'nullable|integer|min:1',
            'resolution' => 'nullable|string|max:50',
            'category' => 'nullable|string|max:50',

            // Atribut opsional khusus Digital Reading
            'total_pages' => 'nullable|integer|min:1',
            'author' => 'nullable|string|max:100',
            'reading_format' => 'nullable|string|max:50',
        ];
    }

    /**
     * Pesan error kustom berbahasa Indonesia
     *
     * @return array<string, string>
     */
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
        ];
    }
}
