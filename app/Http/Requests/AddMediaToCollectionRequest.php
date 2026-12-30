<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AddMediaToCollectionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'media_id' => 'required|integer|exists:media,id',
            'status' => 'nullable|string|in:Saved,Watching,Reading,Completed',
            'notes' => 'nullable|string|max:255',
        ];
    }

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
