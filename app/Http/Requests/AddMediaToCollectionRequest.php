<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AddMediaToCollectionRequest extends FormRequest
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
            'media_id' => 'required|integer|exists:media,id',
            'status' => 'nullable|string|in:Saved,Watching,Reading,Completed',
            'notes' => 'nullable|string|max:255',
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
            'media_id.required' => 'ID media wajib disertakan.',
            'media_id.integer' => 'ID media harus berupa angka bilangan bulat.',
            'media_id.exists' => 'Media yang dipilih tidak ditemukan dalam katalog sistem.',
            'status.in' => 'Status koleksi hanya boleh: Saved, Watching, Reading, atau Completed.',
        ];
    }
}
