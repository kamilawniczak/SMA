<?php

namespace App\Events;

use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Broadcasting\PresenceChannel;

class UserOffline extends BaseEvent
{
    public function __construct(public User $user) {}

    public function broadcastWith(): array
    {
        return [
            'user' => UserResource::make($this->user)->resolve(),
        ];
    }

    public function broadcastOn(): array
    {
        return [
            new PresenceChannel('online'),
        ];
    }

    public function broadcastAs(): string
    {
        return 'user.offline';
    }
}
