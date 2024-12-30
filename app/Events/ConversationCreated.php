<?php

namespace App\Events;

use App\Http\Resources\ConversationResource;
use App\Models\Conversation;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class ConversationCreated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Conversation $conversation, private int $initiatorId) {}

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
            ->whereNot('id', $this->initiatorId)
            ->map(fn ($participant) => new PrivateChannel("user.{$participant->id}"))
            ->toArray();
    }

    public function broadcastAs(): string
    {
        return 'conversation.created';
    }
}
