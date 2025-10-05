<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;

class ConversationParticipantResource extends UserResource
{
    protected ?int $currentUserId;

    public function __construct($resource, ?int $currentUserId = null)
    {
        parent::__construct($resource);
        $this->currentUserId = $currentUserId ?? auth()->id();
    }

    public function toArray(Request $request): array
    {
        $hasConversation = false;
        if ($this->currentUserId) {
            $currentUser = User::find($this->currentUserId);
            if ($currentUser) {
                $hasConversation = $currentUser->hasDirectConversationWith($this->id);
            }
        }

        return array_merge(parent::toArray($request), [
            'has_conversation' => $hasConversation,
        ]);
    }
}
