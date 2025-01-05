<?php

namespace App\Services;

use App\Http\Resources\MessageResource;
use App\Models\Conversation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MessageService
{
    public function getMessages(Request $request, Conversation $conversation): JsonResponse
    {
        $query = $conversation->messages();
        
        if ($request->searchTerm) {
            return $this->handleSearchResults($query, $request);
        }
    
        return $this->handleRegularPagination($query, $request);
    }


    private function handleSearchResults( $query,Request $request): JsonResponse
    {
        $limit = 15;
        $searchTerm = $request->searchTerm;
        $matchPosition = $request->matchPosition ?? 0;

        $searchCondition = fn ($query) => $query->where('content', 'ILIKE', "%{$searchTerm}%")->oldest('id');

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

    private function handleRegularPagination($query,Request $request): JsonResponse
    {
        $limit = 15;

   

        if ($request->has('newer_id')) {
            $query->where('id', '>', $request->newer_id)->oldest('id');
        } elseif ($request->has('older_id')) {
            $query->where('id', '<', $request->older_id)->latest('id');
        } else {
            $query->latest('id');
        }

        $messages = $query->limit($limit)->get();
        $direction = $request->newer_id ? 'newer' : 'older';

        $reachedOldest = $request->older_id && $messages->count() < $limit;
        $reachedNewest = $request->newer_id && $messages->count() < $limit;

        return response()->json([
            'data' => MessageResource::collection($messages),
            'direction' => $direction,
            'meta' => [
                'reached_oldest' => $reachedOldest,
                'reached_newest' => $reachedNewest,
            ],
        ]);
    }
}
