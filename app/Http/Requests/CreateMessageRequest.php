<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CreateMessageRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $conversation = $this->route('conversation');

        return $conversation->participants()->where('user_id', $this->user()->id)->exists();
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'content' => 'nullable|string',
            'files' => 'nullable|array|max:5',
            'files.*' => 'file|max:5120|mimes:jpeg,png,gif,pdf,doc,docx',
        ];
    }

    public function messages(): array
    {
        return [
            'files.max' => 'You can upload maximum 5 files.',
            'files.*.max' => 'Each file must not exceed 5MB.',
            'files.*.mimes' => 'Only jpeg, png, gif, pdf, doc, docx files are allowed.',
        ];
    }
}
