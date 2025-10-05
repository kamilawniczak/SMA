<?php

namespace App\Events;

use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Broadcasting\PrivateChannel;

class UserTyping extends BaseEvent
{
    public function __construct(public User $user, public int $conversationId, public bool $isTyping) {}

    public function broadcastWith(): array
    {
        return [
            'user' => UserResource::make($this->user)->resolve(),
            'isTyping' => $this->isTyping,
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
        return 'user.typing';
    }
}
