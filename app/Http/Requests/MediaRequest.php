<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class MediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null && $this->user()->role === 'creator';
    }

    public function rules(): array
    {
        $mediaId = $this->route('medium')?->id;
        $titleRule = Rule::unique('media', 'title');
        if ($mediaId) $titleRule->ignore($mediaId);

        $rules = [
            'title' => [$this->isMethod('PATCH') ? 'sometimes' : 'required', 'string', 'max:255', $titleRule],
            'type' => [$this->isMethod('PATCH') ? 'sometimes' : 'required', Rule::in(['anime', 'manga', 'drama', 'light_novel'])],
            'genre' => ['sometimes', 'nullable', 'string'],
            'description' => ['sometimes', 'nullable', 'string'],
            'release_year' => ['sometimes', 'nullable', 'integer', 'min:1900', 'max:2100'],
            'file' => ['sometimes', 'nullable', 'file', 'mimes:jpg,jpeg,png,webp,mp4,mov,pdf', 'max:51200'],
        ];

        return $rules;
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Judul media wajib diisi.',
            'title.unique' => 'Judul media sudah tersedia.',
            'type.required' => 'Jenis media wajib diisi.',
            'type.in' => 'Jenis media harus anime, manga, drama, atau light_novel.',
            'file.max' => 'Ukuran file maksimal 50 MB.',
        ];
    }
}
