<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class ConversationParticipantResource extends UserResource
{
    public function toArray(Request $request): array
    {
        return array_merge(parent::toArray($request), [
            'has_conversation' => (bool) ($this->has_conversation ?? false),
        ]);
    }
}
