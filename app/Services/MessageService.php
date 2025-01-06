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

        if ($request->boolean('isSearchMode')) {
            return $this->handleSearchResults($query, $request);
        }

        return $this->handleRegularPagination($query, $request);
    }

    private function handleSearchResults($query, Request $request): JsonResponse
    {
        $limit = $request->limit ?? 15;
        $searchTerm = $request->searchTerm;
        $searchMode = $request->searchMode ?? 'jumpToMatch';
        $matchPosition = $request->matchPosition ?? 0;

        $clonedQuery = clone $query;
        $searchCondition = fn ($query) => $query->where('content', 'ILIKE', "%{$searchTerm}%")->oldest('id');

        if ($searchMode === 'filteredOnly') {
            $messages = $clonedQuery->tap($searchCondition)->limit($limit)->get();

            return response()->json([
                'data' => MessageResource::collection($messages),
                'metadata' => [
                    'totalMatches' => $clonedQuery->tap($searchCondition)->count(),
                    'isSearchMode' => true,
                ],
            ]);
        }

        $totalMatches = $clonedQuery->tap($searchCondition)->count();
        $matchMessage = $clonedQuery->tap($searchCondition)->skip($matchPosition)->first();

        if ($matchMessage) {
            $beforeQuery = clone $query;

            $beforeMessages = $beforeQuery
                ->where('id', '<', $matchMessage->id)
                ->latest('id')
                ->limit((int) floor($limit / 2))
                ->get()
                ->reverse();

            $afterMessages = $query
                ->where('id', '>=', $matchMessage->id)
                ->oldest('id')
                ->limit((int) ceil($limit / 2))
                ->get();

            $messages = $beforeMessages->concat($afterMessages);
        } else {
            $messages = collect();
        }

        return response()->json([
            'data' => MessageResource::collection($messages),
            'metadata' => [
                'totalMatches' => $totalMatches,
                'currentMatch' => $matchPosition + 1,
                'isSearchMode' => true,
            ],
        ]);
    }

    private function handleRegularPagination($query, Request $request): JsonResponse
    {
        $direction = $request->direction ?? 'newer';
        $limit = $request->limit ?? 15;
        $referenceId = $request->referenceId;

        $searchTerm = $request->searchTerm;
        $searchMode = $request->searchMode ?? 'jumpToMatch';

        if ($searchMode === 'filteredOnly' && strlen(trim($searchTerm)) > 0) {
            $query->where('content', 'ILIKE', "%{$searchTerm}%");
        }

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
            'metadata' => [
                'reached_newest' => $messages->count() < $limit && $direction === 'newer',
                'reached_oldest' => $messages->count() < $limit && $direction === 'older',
            ],
        ]);
    }
}
