<?php

namespace App\Http\Controllers\Api\V1\Read\Conversation;

use App\Enums\MessageStatus;
use App\Http\Controllers\Api\ApiController;
use App\Http\Resources\ConversationResource;
use App\Models\Conversation;
use App\Models\Message; // Importuj swój Enum
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Spatie\QueryBuilder\QueryBuilder;
use Symfony\Component\HttpFoundation\Response;

class QueryConversations extends ApiController
{
    public function __invoke(Request $request): JsonResponse
    {
        $currentUser = auth()->user();

        if (! $currentUser) {
            return $this->sendError('Unauthenticated.', Response::HTTP_UNAUTHORIZED);
        }

        $baseQuery = $currentUser->conversations();

        $query = QueryBuilder::for($baseQuery)
            ->with(['participants', 'lastMessage', 'creator'])
            ->withCount([
                'messages as unread_count' => function ($query) use ($currentUser) {
                    $query->where('sender_id', '!=', $currentUser->id)
                        ->where('status', '!=', MessageStatus::READ);
                },
            ])

            ->addSelect([
                'sort_priority_date' => Message::query()
                    ->select('created_at')
                    ->whereColumn('conversation_id', 'conversations.id')
                    ->where('sender_id', '!=', $currentUser->id)
                    ->where('status', '!=', MessageStatus::READ)
                    ->latest()
                    ->limit(1),
            ])

            ->orderByDesc('unread_count')
            ->orderByDesc('sort_priority_date')
            ->latest('updated_at')
            ->allowedFilters(Conversation::allowedFilters())
            ->jsonPaginate();

        $items = $query->items();
        $count = $query->total();

        return $this->sendSuccess([
            'count' => $count,
            'data' => ConversationResource::collection($items)->resolve(),
        ]);
    }
}
