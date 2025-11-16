<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\ConversationType;
use App\Enums\MessageStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\ConversationParticipantResource;
use App\Http\Resources\ConversationResource;
use App\Models\Conversation;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\QueryBuilder;

class ConversationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        if ($request->has('ids_only') && $request->boolean('ids_only')) {
            $allConversationIds = $request->user()->conversations()->pluck('conversations.id');

            return response()->json($allConversationIds);
        }

        $baseQuery = auth()->user()->conversations();

        $query = QueryBuilder::for($baseQuery)
            ->with(['participants', 'lastMessage', 'creator'])
            ->withCount(['messages' => fn ($q) => $q->where('status', MessageStatus::DELIVERED)
                ->where('sender_id', '!=', auth()->id()),
            ])
            ->defaultSort('-updated_at')
            ->allowedSorts(['name', 'created_at', 'updated_at'])
            ->allowedFilters([
                AllowedFilter::callback('name', function ($query, $value) {
                    $query->where(function ($query) use ($value) {
                        $query->where(function ($query) use ($value) {
                            $query->where('type', ConversationType::ONE_TO_MANY)->where('name', 'ILIKE', "%{$value}%");
                        });

                        $query->orWhere(function ($query) use ($value) {
                            $query->where('type', ConversationType::ONE_TO_ONE)->whereHas('participants', function ($query) use ($value) {
                                $query->where('users.id', '!=', auth()->id())
                                    ->where(function ($query) use ($value) {
                                        $query->where('name', 'ILIKE', "%{$value}%")
                                            ->orWhere('surname', 'ILIKE', "%{$value}%")
                                            ->orWhereRaw("CONCAT(name, ' ', surname) ILIKE ?", ["%{$value}%"]);
                                    });
                            });
                        });
                    });
                }),
                'description',
            ])
            ->jsonPaginate();

        $items = $query->items();
        $count = $query->total();

        return response()->json([
            'count' => $count,
            'data' => ConversationResource::collection($items)->resolve(),
        ]);
    }

    public function getParticipants(Conversation $conversation, Request $request): JsonResponse
    {
        $this->authorize('view', $conversation);
        $currentUser = $request->user();

        $query = QueryBuilder::for($conversation->participants())
            ->addSelect([
                'has_conversation' => User::query()
                    ->selectRaw('1')
                    ->whereColumn('users.id', 'conversation_participants.user_id')
                    ->whereHas('conversations', function ($query) use ($currentUser) {
                        $query->where('type', ConversationType::ONE_TO_ONE)
                            ->whereHas('participants', function ($subQuery) use ($currentUser) {
                                $subQuery->where('user_id', $currentUser->id);
                            });
                    })
                    ->limit(1),
            ])
            ->allowedFilters([
                AllowedFilter::scope('search', 'whereNameOrEmail'),
            ])
            ->defaultSort('name')
            ->allowedSorts(['name', 'email'])
            ->jsonPaginate();

        $items = $query->items();
        $count = $query->total();

        return response()->json([
            'count' => $count,
            'data' => ConversationParticipantResource::collection($items)->resolve(),
        ]);
    }

    public function possibleParticipants(Conversation $conversation, Request $request): JsonResponse
    {
        $this->authorize('addParticipant', $conversation);
        $currentUser = $request->user();

        $baseQuery = User::query()
            ->whereDoesntHave('conversations', function ($query) use ($currentUser) {
                $query->where('type', ConversationType::ONE_TO_ONE)
                    ->whereHas('participants', function ($subQuery) use ($currentUser) {
                        $subQuery->where('user_id', $currentUser->id);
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

        return response()->json([
            'count' => $count,
            'data' => ConversationParticipantResource::collection($items)
                ->additional(['current_user_id' => $currentUser->id])
                ->resolve(),
        ]);
    }
}
