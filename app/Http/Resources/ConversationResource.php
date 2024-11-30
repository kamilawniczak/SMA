<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ConversationResource extends JsonResource
{
 /**
     * Transform the resource into an array.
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
            'name' => "{$this->name} {$this->surname}",
            'avatar' => $otherUser->avatar,
            'last_message' => $this->getLastMessageContent(),
            'unread_count' => $this->getUnreadMessageCount(),
            'last_seen' => $this->getLastSeen($otherUser),
        ];
    }
 /**
     * Get the other user in the conversation.
     *
     * @param  int  $currentUserId
     * @return \App\Models\User
     */
    protected function getOtherUser(int $currentUserId)
    {
        return $this->user_one_id === $currentUserId ? $this->userTwo : $this->userOne;
    }

   /**
     * Get the content of the last message.
     *
     * @param  \App\Models\Message|null  $lastMessage
     * @return string|null
     */
    protected function getLastMessageContent()
    {
        $lastMessage =  $this->messages()->latest()->first();

        if (!$lastMessage) {
            return null;
        }

        return $lastMessage->content ?: ($lastMessage->hasFiles() ? '[File Attachment]' : null);
    }

    /**
     * Get the count of unread messages.
     *
     * @return int
     */
    protected function getUnreadMessageCount()
    {
        return $this->messages()->where('status', 'DELIVERED')->count();
    }

    protected function getLastSeen(User $user){
        return  $user->last_seen?->toIso8601String() ?: null;
    }
}
