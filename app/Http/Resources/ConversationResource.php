<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ConversationResource extends JsonResource
{
    /**
     * Transform the resource into an array for JSON representation.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $currentUserId = auth()->id();
        $otherUser = $this->getOtherUser($currentUserId);

        return [
            'id' => $this->id,
            'name' => "{$otherUser->name} {$otherUser->surname}",
            'avatar' => $otherUser->avatar,
            'last_message' => $this->getLastMessageContent(),
            'unread_count' => $this->getUnreadMessageCount(),
            'last_seen' => $this->getLastSeen($otherUser),
        ];
    }

    /**
     * Get the other user involved in the conversation.
     *
     * @param  int  $currentUserId
     * @return \App\Models\User
     */
    protected function getOtherUser(int $currentUserId)
    {
        return $this->user_one_id === $currentUserId ? $this->userTwo : $this->userOne;
    }

    /**
     * Get the content of the last message in the conversation.
     *
     * @return string|null
     */
    protected function getLastMessageContent()
    {
        $lastMessage = $this->messages()->latest()->first();

        if (!$lastMessage) {
            return null;
        }

        return $lastMessage->content ?: ($lastMessage->hasFiles() ? '[File Attachment]' : null);
    }

    /**
     * Get the count of unread messages for the user.
     *
     * @return int
     */
    protected function getUnreadMessageCount()
    {
        return $this->messages()->where('status', 'DELIVERED')->count();
    }

    /**
     * Get the last seen timestamp of the specified user in ISO 8601 format.
     *
     * @param  \App\Models\User  $user
     * @return string|null
     */
    protected function getLastSeen(User $user)
    {
        return $user->last_seen?->toIso8601String() ?: null;
    }
}
