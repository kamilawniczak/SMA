<?php

namespace App\Http\Controllers\Api\V1\MessageStatus;

use App\Http\Controllers\Controller;
use App\Models\Message;
use Illuminate\Http\Request;

class MarkDeliveredController extends Controller
{
    public function __invoke(Request $request, Message $message)
    {
        $user = $request->user();

        $message->with('conversation.participants');

        if ($message->isSender($user) || ! $message->isParticipant($user)) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $changed = $message->markAsDelivered();

        return response()->json([
            'id' => $message->id,
            'status' => $message->status,
            'updated' => $changed,
        ]);
    }
}
