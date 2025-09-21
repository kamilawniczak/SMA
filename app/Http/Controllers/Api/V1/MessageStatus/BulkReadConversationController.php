<?php

namespace App\Http\Controllers\Api\V1\MessageStatus;

use App\Enums\MessageStatus;
use App\Http\Controllers\Controller;
use App\Models\Conversation;
use Illuminate\Http\Request;

class BulkReadConversationController extends Controller
{
    public function __invoke(Request $request, Conversation $conversation)
    {
        $user = $request->user();

        $conversation->load('participants');

        if (! $conversation->participants->contains($user->id)) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $conversation->messages()
            ->where('sender_id', '!=', $user->id)
            ->where('status', '!=', MessageStatus::READ->value)
            ->chunkById(200, function ($chunk) {
                foreach ($chunk as $m) {
                    $m->markAsRead();
                }
            });

        return response()->json(['status' => 'ok']);
    }
}
