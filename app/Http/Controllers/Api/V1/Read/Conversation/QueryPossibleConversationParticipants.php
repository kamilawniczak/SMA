<?php

namespace App\Http\Controllers\Api\V1\Read\Conversation;

use App\Enums\ConversationType;
use App\Http\Controllers\Api\ApiController;
use App\Http\Resources\ConversationParticipantResource;
use App\Models\Conversation;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\QueryBuilder;

class QueryPossibleConversationParticipants extends ApiController
{
    public function __invoke(Conversation $conversation, Request $request): JsonResponse
    {
        $this->authorize('addParticipant', $conversation);
        $currentUser = $request->user();

        $baseQuery = User::query()
            ->whereHas('conversations', function ($query) use ($currentUser) {
                $query->where('type', ConversationType::ONE_TO_ONE)
                    ->whereHas('participants', function ($subQuery) use ($currentUser) {
                        $subQuery->where('user_id', $currentUser->id);
                    });
            })
            ->whereDoesntHave('conversations', function ($query) use ($conversation) {
                $query->where('conversations.id', $conversation->id);
            });

        $paginatedQuery = QueryBuilder::for($baseQuery)
            ->allowedFilters([
                AllowedFilter::scope('search', 'whereNameOrEmail'),
            ])
            ->defaultSort('name')
            ->allowedSorts(['name', 'email'])
            ->jsonPaginate();

        $items = $paginatedQuery->items();
        $count = $paginatedQuery->total();

        return $this->sendSuccess([
            'count' => $count,
            'data' => ConversationParticipantResource::collection($items)
                ->resolve(),
        ]);
    }
}
