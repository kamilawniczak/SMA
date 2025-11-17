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
            ->whereDoesntHave('conversations', function ($q) use ($currentUser) {
                $q->where('type', ConversationType::ONE_TO_ONE)
                    ->whereHas('participants', function ($sub) use ($currentUser) {
                        $sub->where('user_id', $currentUser->id);
                    });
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
