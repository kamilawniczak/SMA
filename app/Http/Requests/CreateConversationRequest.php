<?php

namespace App\Http\Requests;

use App\Enums\ConversationType;
use Closure;
use Illuminate\Foundation\Http\FormRequest;

class CreateConversationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'user_id' => [
                'required',
                'exists:users,id',
                $this->validateUniqueConversation(...)
            ]
        ];
    }

    protected function validateUniqueConversation(): Closure
    {
        return function ($attribute, $value, $fail) {
            $hasExistingConversation = auth()->user()
                ->conversations()
                ->where('type', ConversationType::ONE_TO_ONE)
                ->whereHas('participants', fn($q) => 
                    $q->where('user_id', $value)
                )
                ->exists();

            if ($hasExistingConversation) {
                $fail('Conversation already exists with this user.');
            }
        };
    }


    public function messages(): array
    {
        return [
            'user_id.required' => 'User is required to start a conversation.',
            'user_id.exists' => 'Selected user does not exist.'
        ];
    }
}
