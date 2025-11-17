<?php

namespace App\Http\Controllers\Api\V1\MessageStatus;

use App\Enums\MessageStatus;
use App\Events\ConversationMessagesRead;
use App\Http\Controllers\Api\ApiController;
use App\Models\Conversation;
use App\Models\Message;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BulkReadConversationController extends ApiController
{
    public function __invoke(Request $request, Conversation $conversation): JsonResponse
    {
        $this->authorize('view', $conversation);

        $request->validate([
            'last_read_message_id' => 'required|integer|exists:messages,id',
        ]);

        $user = $request->user();
        $lastReadMessageId = (int) $request->input('last_read_message_id');

        $messagesToMarkQuery = Message::query()
            ->where('conversation_id', $conversation->id)
            ->where('sender_id', '!=', $user->id)
            ->where('id', '<=', $lastReadMessageId)
            ->whereIn('status', [MessageStatus::SENT->value, MessageStatus::DELIVERED->value]);

        $updatedMessageIds = $messagesToMarkQuery->pluck('id')->all();

        if (empty($updatedMessageIds)) {
            return $this->sendSuccess(['updated_count' => 0]);
        }

        $updatedRowsCount = (clone $messagesToMarkQuery)->update([
            'status' => MessageStatus::READ->value,
        ]);

        event(new ConversationMessagesRead(
            $conversation,
            $user,
            $lastReadMessageId,
            $updatedMessageIds
        ));

        return $this->sendSuccess(['updated_count' => $updatedRowsCount], 'Messages marked as read.');
    }
}
