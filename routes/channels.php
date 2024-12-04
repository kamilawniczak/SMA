<?php

use App\Http\Resources\UserResource;
use App\Models\Conversation;
use App\Models\User;
use Illuminate\Support\Facades\Broadcast;

/*
|--------------------------------------------------------------------------
| Broadcast Channels
|--------------------------------------------------------------------------
|
| Here you may register all of the event broadcasting channels that your
| application supports. The given channel authorization callbacks are
| used to check if an authenticated user can listen to the channel.
|
*/

Broadcast::channel('online', function (User $user) {
    return UserResource::make($user)->resolve();
});

Broadcast::channel('conversation.{conversationId}', function (User $user, $conversationId) {
    $conversation = Conversation::findOrFail($conversationId);

    if ($conversation && $conversation->participants()->where('user_id', $user->id)->exists()) {
        return true;
    }

    return false;
});

Broadcast::channel('user.{userId}', function (User $user, $userId) {
    return (int) $user->id === (int) $userId;
});

Broadcast::channel('typing.{conversationId}', function (User $user, $conversationId) {
    $conversation = Conversation::findOrFail($conversationId);

    if ($conversation && $conversation->participants()->where('user_id', $user->id)->exists()) {
        return ['id' => $user->id, 'name' => $user->name];
    }

    return false;
});