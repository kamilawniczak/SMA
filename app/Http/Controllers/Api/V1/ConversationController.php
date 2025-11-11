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
            ->allowedFilters(['name', 'description'])
            ->jsonPaginate();

        $items = $query->items();
        $count = $query->total();

        return response()->json([
            'count' => $count,
            'data' => ConversationResource::collection($items)->resolve(),
        ]);
    }

    public function getParticipants(Conversation $conversation, Request $request)
    {
        $this->authorize('view', $conversation);

        $participants = $conversation->participants;
        $count = $participants->count();

        return response()->json([
            'count' => $count,
            'data' => ConversationParticipantResource::collection($participants)
                ->additional(['current_user_id' => auth()->id()])
                ->resolve(),
        ]);
    }

    public function possibleParticipants(Conversation $conversation, Request $request): JsonResponse
    {
        $this->authorize('view', $conversation);
        $currentUser = $request->user();

        $baseQuery = User::query()
            ->whereIn('id', function ($query) use ($currentUser) {
                $query->select('cp.user_id')
                    ->from('conversation_participants as cp')
                    ->join('conversations as c', 'cp.conversation_id', '=', 'c.id')
                    ->where('c.type', ConversationType::ONE_TO_ONE)
                    ->where('cp.user_id', '!=', $currentUser->id)
                    ->whereIn('cp.conversation_id', function ($subQuery) use ($currentUser) {
                        $subQuery->select('conversation_id')
                            ->from('conversation_participants')
                            ->where('user_id', $currentUser->id);
                    });
            })
            ->whereDoesntHave('conversations', function ($query) use ($conversation) {
                $query->where('conversations.id', $conversation->id);
            });

        $query = QueryBuilder::for($baseQuery)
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
            'data' => ConversationParticipantResource::collection($items)
                ->additional(['current_user_id' => auth()->id()])
                ->resolve(),
        ]);
    }
}
