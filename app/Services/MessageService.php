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

    private function handleSearchResults($query, Request $request): JsonResponse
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

    private function handleRegularPagination($query, Request $request): JsonResponse
    {
        $direction = $request->direction ?? 'newer';
        $limit = $request->limit ?? 15;
        $referenceId = $request->referenceId;

        if ($referenceId) {
            if ($direction === 'newer') {
                $query->where('id', '>', $referenceId)->oldest('id');
            } else {
                $query->where('id', '<', $referenceId)->latest('id');
            }
        } else {
            $query->latest('id');
        }

        $messages = $query->limit($limit)->get();

        return response()->json([
            'data' => MessageResource::collection($messages),
            'direction' => $direction,
            'meta' => [
                'reached_newest' => $messages->count() < $limit && $direction === 'newer',
                'reached_oldest' => $messages->count() < $limit && $direction === 'older',
            ],
        ]);
    }
}
