<?php

namespace App\Http\Controllers\Api\V1\Write\Conversation;

use App\Enums\MessageStatus;
use App\Events\MessagesDelivered;
use App\Http\Controllers\Api\ApiController;
use App\Models\Conversation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BulkDeliveredController extends ApiController
{
    public function __invoke(Request $request, Conversation $conversation): JsonResponse
    {
        $this->authorize('view', $conversation);
        $user = $request->user();

        $messagesToUpdateQuery = $conversation->messages()
            ->where('sender_id', '!=', $user->id)
            ->where('status', MessageStatus::SENT);

        $updatedMessage = $messagesToUpdateQuery->get();

        if ($updatedMessage->isEmpty()) {
            return $this->sendSuccess(['updated_count' => 0], 'No messages to mark as delivered.');
        }

        $updatedRowsCount = (clone $messagesToUpdateQuery)->update([
            'status' => MessageStatus::DELIVERED,
        ]);

        event(new MessagesDelivered($conversation, $updatedMessage, $user));

        return $this->sendSuccess(
            ['updated_count' => $updatedRowsCount],
            'Messages marked as delivered.'
        );
    }
}
