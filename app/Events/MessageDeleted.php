<?php

namespace App\Events;

use Illuminate\Broadcasting\PrivateChannel;

class MessageDeleted extends BaseEvent
{
    public function __construct(public int $messageId, public int $conversationId) {}

    public function broadcastWith(): array
    {
        return [
            'messageId' => $this->messageId,
            'conversationId' => $this->conversationId,
        ];
    }

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel("conversation.{$this->conversationId}"),
        ];
    }

    public function broadcastAs(): string
    {
        return 'message.deleted';
    }
}
