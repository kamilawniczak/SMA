<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class GroupResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
  

        return [
            'id' => $this->id,
            'name' => $this->name,
            'avatar' => $this->avatar,
            'last_message' => $this->getLastMessageContent(),
            'delivered_count' => $this->getDeliveredMessageCount(),
            'is_group' => true,
        ];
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
     * Get the count of delivered messages.
     *
     * @return int
     */
    protected function getDeliveredMessageCount()
    {
        return $this->messages()->where('status', 'DELIVERED')->count();
    }

    
}
