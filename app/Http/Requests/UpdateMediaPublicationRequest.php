<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateMediaPublicationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'publication_status' => 'required|string|in:draft,published',
        ];
    }

    public function messages(): array
    {
        return [
            'publication_status.required' => 'Status publikasi wajib diisi.',
            'publication_status.string' => 'Status publikasi harus berupa teks.',
            'publication_status.in' => 'Status publikasi hanya boleh bernilai "draft" atau "published".',
        ];
    }
}
