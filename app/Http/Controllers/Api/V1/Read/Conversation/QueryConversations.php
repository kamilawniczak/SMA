<?php

namespace App\Http\Controllers\Api\V1\Read\Conversation;

use App\Enums\ConversationType;
use App\Enums\MessageStatus;
use App\Http\Controllers\Api\ApiController;
use App\Http\Resources\ConversationResource;
use App\Models\Message; // Importuj swój Enum
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\QueryBuilder;
use Symfony\Component\HttpFoundation\Response;

class QueryConversations extends ApiController
{
    public function __invoke(Request $request): JsonResponse
    {
        $currentUser = $request->user();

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
            ->allowedFilters([
                AllowedFilter::callback('name', function ($query, $value, $currentUser) {
                    $query->where(function ($query) use ($value, $currentUser) {
                        $query->where(function ($query) use ($value) {
                            $query->where('type', ConversationType::ONE_TO_MANY)->where('name', 'ILIKE', "%{$value}%");
                        });

                        $query->orWhere(function ($query) use ($value, $currentUser) {
                            $query->where('type', ConversationType::ONE_TO_ONE)->whereHas('participants', function ($query) use ($value, $currentUser) {
                                $query->where('users.id', '!=', $currentUser->id)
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

        return $this->sendSuccess([
            'count' => $count,
            'data' => ConversationResource::collection($items)->resolve(),
        ]);
    }
}
