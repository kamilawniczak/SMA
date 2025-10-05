<?php

namespace App\Http\Controllers\Api\V1\MessageStatus;

use App\Enums\MessageStatus;
use App\Events\ConversationMessagesRead;
use App\Http\Controllers\Controller;
use App\Models\Conversation;
use App\Models\Message;
use Illuminate\Http\Request;

class BulkReadConversationController extends Controller
{
    public function __invoke(Request $request, Conversation $conversation)
    {
        $request->validate([
            'last_read_message_id' => 'required|integer|exists:messages,id',
        ]);

        $user = $request->user();
        $lastReadMessageId = (int) $request->input('last_read_message_id');
        if (! $conversation->participants()->where('user_id', $user->id)->exists()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $messagesToUpdateQuery = Message::query()
            ->where('conversation_id', $conversation->id)
            ->where('sender_id', '!=', $user->id)
            ->where('id', '<=', $lastReadMessageId)
            ->whereIn('status', [MessageStatus::SENT->value, MessageStatus::DELIVERED->value]);

        $updatedMessageIds = $messagesToUpdateQuery->pluck('id')->all();

        if (empty($updatedMessageIds)) {
            return response()->json(['status' => 'ok', 'updated_count' => 0]);
        }

        $updatedRowsCount = (clone $messagesToUpdateQuery)->update([
            'status' => MessageStatus::READ->value,
        ]);

        event(new ConversationMessagesRead(
            $conversation,
            $user,
            $lastReadMessageId,
            $updatedMessageIds
        ));

        return response()->json([
            'status' => 'ok',
            'updated_count' => $updatedRowsCount,
        ]);
    }
}
