<?php

namespace App\Events;

use App\Http\Resources\ConversationResource;
use App\Models\Conversation;
use Illuminate\Broadcasting\PrivateChannel;

class ConversationCreated extends BaseEvent
{
    public function __construct(public Conversation $conversation, public int $initiatorId) {}

    public function broadcastWith(): array
    {
        return [
            'conversation' => ConversationResource::make($this->conversation)
                ->additional(['initiator_id' => $this->initiatorId])
                ->resolve(),
        ];
    }

    public function broadcastOn(): array
    {
        return $this->conversation->participants
            ->reject(fn ($participant) => $participant->id === $this->initiatorId)
            ->map(fn ($participant) => new PrivateChannel("user.{$participant->id}"))
            ->toArray();
    }

    public function broadcastAs(): string
    {
        return 'conversation.created';
    }
}
