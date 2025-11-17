<?php

namespace App\Http\Controllers\Api\V1\MessageStatus;

use App\Http\Controllers\Api\ApiController;
use App\Models\Conversation;
use App\Models\Message;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MarkDeliveredController extends ApiController
{
    public function __invoke(Request $request, Conversation $conversation, Message $message): JsonResponse
    {
        $this->authorize('markAsDelivered', $message);
        $changed = $message->markAsDelivered();

        return $this->sendSuccess([
            'id' => $message->id,
            'status' => $message->status,
            'updated' => $changed,
        ], 'Status updated to delivered.');
    }
}
