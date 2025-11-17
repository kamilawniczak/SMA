<?php

namespace App\Http\Controllers\Api\V1\Read\Message;

use App\Http\Controllers\Api\ApiController;
use App\Models\Conversation;
use App\Services\MessageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class QueryMessagesController extends ApiController
{
    public function __construct(private MessageService $messageService) {}

    public function __invoke(Request $request, Conversation $conversation): JsonResponse
    {
        $this->authorize('view', $conversation);

        $data = $this->messageService->getMessages($request, $conversation);

        return $this->sendSuccess($data);
    }
}
