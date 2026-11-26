<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateMediaRequest extends FormRequest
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
        $mediaId = $this->route('media')?->id ?? $this->route('medium');

        return [
            'title' => 'sometimes|required|string|max:255|unique:media,title,' . $mediaId,
            'type' => 'sometimes|required|string|in:Video Streaming,Digital Reading',
            'genre' => 'sometimes|required|string|max:100',
            'release_year' => 'sometimes|required|integer|min:1900|max:2099',
            'rating' => 'sometimes|required|numeric|min:0|max:10',
            'is_available' => 'sometimes|boolean',

            'duration_minutes' => 'nullable|integer|min:1',
            'resolution' => 'nullable|string|max:50',
            'category' => 'nullable|string|max:50',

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
            'title.required' => 'Judul media tidak boleh kosong.',
            'title.unique' => 'Judul media sudah digunakan oleh data media lain.',
            'type.in' => 'Tipe media harus berupa "Video Streaming" atau "Digital Reading".',
            'rating.min' => 'Rating minimal adalah 0.0.',
            'rating.max' => 'Rating maksimal adalah 10.0.',
        ];
    }
}
