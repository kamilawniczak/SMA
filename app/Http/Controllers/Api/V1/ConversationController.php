<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\ConversationResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Spatie\QueryBuilder\QueryBuilder;

class ConversationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        if ($request->has('ids_only') && $request->boolean('ids_only')) {
            $allConversationIds = $request->user()->conversations()->pluck('conversations.id');

            return response()->json($allConversationIds);
        }

        $baseQuery = $request->user()->conversations()
            ->with(['participants', 'lastMessage', 'creator']);

        $query = QueryBuilder::for($baseQuery)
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
}
