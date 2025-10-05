<?php

namespace App\Support;

use InvalidArgumentException;

class CacheKey
{
    public static function userConversation(array $userIds): string
    {
        if (count($userIds) !== 2) {
            throw new InvalidArgumentException('Exactly two user IDs are required for one-to-one conversation');
        }
        if ($userIds[0] === $userIds[1]) {
            throw new InvalidArgumentException('User IDs must be different');
        }

        $ids = collect($userIds)->sort()->values();

        return "users_conversation_{$ids[0]}_{$ids[1]}";
    }
}
