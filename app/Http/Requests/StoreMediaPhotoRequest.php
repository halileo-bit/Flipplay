<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMediaPhotoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'photo' => 'required_without:photos|file|mimes:jpg,jpeg,png,webp|max:2048',
            'photos' => 'required_without:photo|array|min:1|max:10',
            'photos.*' => 'file|mimes:jpg,jpeg,png,webp|max:2048',
            'caption' => 'nullable|string|max:255',
        ];
    }

    public function messages(): array
    {
        return [
            'photo.required_without' => 'Minimal 1 file foto galeri wajib dipilih.',
            'photo.file' => 'Foto galeri harus berupa file gambar yang valid.',
            'photo.mimes' => 'Format foto galeri harus jpg, jpeg, png, atau webp.',
            'photo.max' => 'Ukuran setiap foto galeri maksimal 2 MB (2048 KB).',
            'photos.required_without' => 'Minimal 1 file foto galeri wajib dipilih.',
            'photos.array' => 'Daftar foto galeri harus dikirim dalam bentuk array file.',
            'photos.min' => 'Minimal 1 foto galeri harus diunggah.',
            'photos.max' => 'Maksimal 10 foto galeri dalam sekali unggahan.',
            'photos.*.file' => 'Setiap item foto galeri harus berupa file yang valid.',
            'photos.*.mimes' => 'Format foto galeri harus jpg, jpeg, png, atau webp.',
            'photos.*.max' => 'Ukuran setiap foto galeri maksimal 2 MB (2048 KB).',
            'caption.max' => 'Keterangan foto maksimal 255 karakter.',
        ];
    }
}
