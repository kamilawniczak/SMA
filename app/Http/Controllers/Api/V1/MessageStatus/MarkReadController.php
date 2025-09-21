<?php

namespace App\Http\Controllers\Api\V1\MessageStatus;

use App\Enums\MessageStatus;
use App\Http\Controllers\Controller;
use App\Models\Message;
use Illuminate\Http\Request;

class MarkReadController extends Controller
{
    public function __invoke(Request $request, Message $message)
    {
        $user = $request->user();

        $message->with('conversation.participants');

        if ($message->isSender($user) || ! $message->isParticipant($user)) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $message->conversation
            ->messages()
            ->where('sender_id', '!=', $user->id)
            ->whereIn('status', [MessageStatus::SENT, MessageStatus::DELIVERED])
            ->where('id', '<=', $message->id)
            ->chunkById(200, function ($chunk) {
                foreach ($chunk as $m) {
                    $m->markAsRead();
                }
            });

        return response()->json(['status' => 'ok']);
    }
}
