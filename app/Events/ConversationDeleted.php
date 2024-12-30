<?php

namespace App\Events;

use Illuminate\Broadcasting\PrivateChannel;

class ConversationDeleted extends BaseEvent
{
    public function __construct(
        private readonly array $participantIds,
        private readonly int $conversationId,
    ) {}

    public function broadcastWith(): array
    {
        return [
            'conversation_id' => $this->conversationId,
        ];
    }

    public function broadcastOn(): array
    {
        return collect($this->participantIds)
            ->map(fn ($id) => new PrivateChannel("user.{$id}"))
            ->toArray();
    }

    public function broadcastAs(): string
    {
        return 'conversation.deleted';
    }
}
