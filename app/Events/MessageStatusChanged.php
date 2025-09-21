<?php

namespace App\Events;

use App\Models\Message;
use Illuminate\Broadcasting\PrivateChannel;

class MessageStatusChanged extends BaseEvent
{
    public function __construct(public Message $message) {}

    public function broadcastWith(): array
    {
        return [
            'id' => $this->message->id,
            'status' => $this->message->status,
        ];
    }

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel("conversation.{$this->message->conversation_id}"),
        ];
    }

    public function broadcastAs(): string
    {
        return 'message.status_updated';
    }
}
