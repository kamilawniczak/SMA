<?php

namespace App\Services;

use App\Http\Resources\MessageResource;
use App\Models\Conversation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MessageService
{
    public function searchMessages(Request $request, Conversation $conversation): JsonResponse
    {
        $query = $conversation->messages();
        $limit = 15;
        $searchTerm = $request->searchTerm;
        $matchPosition = $request->matchPosition ?? 0;

        $searchCondition = fn ($query) => $query->where('content', 'ILIKE', "%{$searchTerm}%")->oldest();

        $totalMatches = $query->tap($searchCondition)->count();
        $matchMessage = $query->tap($searchCondition)->skip($matchPosition)->first();

        $messages = $matchMessage
            ? $query->where('id', '>=', $matchMessage->id)
                ->limit($limit)
                ->get()
            : collect();

        return response()->json([
            'data' => MessageResource::collection($messages),
            'meta' => [
                'totalMatches' => $totalMatches,
                'currentMatch' => $matchPosition + 1,
            ],
        ]);
    }

    public function paginateMessages(Request $request, Conversation $conversation): JsonResponse
    {

        $query = $conversation->messages();
        $limit = 15;

        if ($request->has('newer_id')) {
            $query->where('id', '>', $request->newer_id)->oldest();
        } elseif ($request->has('older_id')) {
            $query->where('id', '<', $request->older_id)->latest();
        } else {
            $query->latest();
        }

        $messages = $query->limit($limit)->get();
        $direction = $request->newer_id ? 'newer' : 'older';

        $reachedOldest = $request->older_id && $messages->count() < $limit;
        $reachedNewest = $request->newer_id && $messages->count() < $limit;

        return response()->json([
            'data' => MessageResource::collection($messages)->resolve(),
            'direction' => $direction,
            'meta' => [
                'reached_oldest' => $reachedOldest,
                'reached_newest' => $reachedNewest,
            ],
        ]);
    }
}
