<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMediaReviewRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'rating' => 'required|integer|min:1|max:10',
            'comment' => 'required|string|min:3|max:1000',
        ];
    }

    public function messages(): array
    {
        return [
            'rating.required' => 'Rating ulasan wajib dipilih (1 - 10).',
            'rating.integer' => 'Rating ulasan harus berupa angka bulat 1 - 10.',
            'rating.min' => 'Rating ulasan minimal adalah 1.',
            'rating.max' => 'Rating ulasan maksimal adalah 10.',
            'comment.required' => 'Isi ulasan wajib ditulis.',
            'comment.min' => 'Isi ulasan minimal 3 karakter.',
            'comment.max' => 'Isi ulasan maksimal 1000 karakter.',
        ];
    }
}
