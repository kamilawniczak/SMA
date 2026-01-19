<?php

namespace App\Http\Controllers\Api\V1\Read\Conversation;

use App\Http\Controllers\Api\ApiController;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class QueryUserConversationIds extends ApiController
{
    public function __invoke(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user) {
            return $this->sendError('Unauthenticated.', Response::HTTP_UNAUTHORIZED);
        }

        try {
            $conversationIds = $user->conversations()->pluck('conversations.id');

            return $this->sendSuccess($conversationIds);
        } catch (Throwable $e) {
            return $this->sendError('Failed to fetch conversation ids.', Response::HTTP_INTERNAL_SERVER_ERROR, [], $e);
        }
    }
}
