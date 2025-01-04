<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class ConversationParticipantResource extends UserResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return array_merge(parent::toArray($request), [
            'has_conversation' => auth()->user()->hasDirectConversationWith($this->id),
        ]);
    }
}
