<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ConversationResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $currentUserId = auth()->id();
        $otherUser = $this->user_one_id === $currentUserId ? $this->userTwo : $this->userOne;

        return [
            'id' => $this->id,
            'other_user' => UserResource::make($otherUser)->resolve(),
            'messages' => MessageResource::collection($this->messages)->resolve(),
            'created_at' => $this->created_at->toDateTimeString(),
        ];
    }
}
