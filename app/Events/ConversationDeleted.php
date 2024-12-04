<?php

namespace App\Events;

use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class ConversationDeleted implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public int $conversationId, public array $participantIds) {}

    public function broadcastWith(): array
    {
        return [
            'conversationId' => $this->conversationId,
        ];
    }

    public function broadcastOn(): array
    {
        return array_map(function ($userId) {
            return new PrivateChannel("user.{$userId}");
        }, $this->participantIds);
    }

    public function broadcastAs(): string
    {
        return 'conversation.deleted';
    }
}
