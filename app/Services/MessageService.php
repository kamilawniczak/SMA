<?php

namespace App\Services;

use App\Enums\MessageStatus;
use App\Http\Resources\MessageResource;
use App\Models\Conversation;
use App\Models\Message;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

class MessageService
{
    private const DEFAULT_LIMIT = 30;

    private const MAX_LIMIT = 100;

    public function getMessages(Request $request, Conversation $conversation): JsonResponse
    {
        $limit = $this->resolveLimit($request->input('limit'));
        $direction = $request->input('direction', 'newer');
        $referenceId = $request->filled('referenceId') ? (int) $request->input('referenceId') : null;
        $searchTerm = trim((string) $request->input('searchTerm', ''));
        $searchMode = $request->input('searchMode', 'jumpToMatch');
        $matchPosition = (int) $request->input('matchPosition', 0);

        $baseQuery = $conversation->messages()->with(['sender', 'files']);

        if ($request->boolean('isSearchMode')) {
            return $this->handleSearchResults($baseQuery, $limit, $searchTerm, $searchMode, $matchPosition);
        }

        if ($searchMode === 'filteredOnly' && $searchTerm !== '') {
            $baseQuery = $this->applySearchFilter(clone $baseQuery, $searchTerm);
        }

        return $this->handleTimelinePagination($baseQuery, $limit, $direction, $referenceId);
    }

    private function handleSearchResults(HasMany $query, int $limit, string $searchTerm, string $searchMode, int $matchPosition): JsonResponse
    {
        if ($searchTerm === '') {
            return $this->buildResponse(collect(), 'newer', [
                'reached_newest' => true,
                'reached_oldest' => true,
                'totalMatches' => 0,
                'currentMatch' => 0,
                'isSearchMode' => true,
            ]);
        }

        if ($searchMode === 'filteredOnly') {
            $filteredQuery = $this->applySearchFilter(clone $query, $searchTerm)->latest('id');
            $messages = $filteredQuery->limit($limit)->get()->reverse()->values();
            $totalMatches = $this->applySearchFilter(clone $query, $searchTerm)->count();

            $this->markMessagesAsDelivered($messages);

            return $this->buildResponse($messages, 'older', [
                'reached_newest' => true,
                'reached_oldest' => $messages->count() >= $totalMatches,
                'totalMatches' => $totalMatches,
                'isSearchMode' => true,
            ]);
        }

        $searchQuery = $this->applySearchFilter(clone $query, $searchTerm)->latest('id');
        $totalMatches = (clone $searchQuery)->count();
        $match = (clone $searchQuery)->skip($matchPosition)->first();

        if (! $match) {
            return $this->buildResponse(collect(), 'older', [
                'reached_newest' => true,
                'reached_oldest' => true,
                'totalMatches' => $totalMatches,
                'currentMatch' => 0,
                'isSearchMode' => true,
            ]);
        }

        $messages = (clone $query)
            ->where('id', '<=', $match->id)
            ->latest('id')
            ->limit($limit)
            ->get()
            ->reverse()
            ->values();

        $this->markMessagesAsDelivered($messages);

        return $this->buildResponse($messages, 'older', [
            'reached_newest' => false,
            'reached_oldest' => $messages->count() < $limit,
            'totalMatches' => $totalMatches,
            'currentMatch' => min($matchPosition + 1, $totalMatches),
            'isSearchMode' => true,
        ]);
    }

    private function handleTimelinePagination(HasMany $query, int $limit, string $direction, ?int $referenceId): JsonResponse
    {
        if (! $referenceId) {
            [$messages, $reachedOldest] = $this->fetchInitialBatch($query, $limit);
            $this->markMessagesAsDelivered($messages);

            return $this->buildResponse($messages, 'newer', [
                'reached_newest' => true,
                'reached_oldest' => $reachedOldest,
            ]);
        }

        if ($direction === 'older') {
            [$messages, $reachedOldest] = $this->fetchOlderThan($query, $referenceId, $limit);
            $this->markMessagesAsDelivered($messages);

            return $this->buildResponse($messages, 'older', [
                'reached_newest' => false,
                'reached_oldest' => $reachedOldest,
            ]);
        }

        [$messages, $reachedNewest] = $this->fetchNewerThan($query, $referenceId, $limit);
        $this->markMessagesAsDelivered($messages);

        return $this->buildResponse($messages, 'newer', [
            'reached_newest' => $reachedNewest,
            'reached_oldest' => false,
        ]);
    }

    private function fetchInitialBatch(HasMany $query, int $limit): array
    {
        $messages = (clone $query)
            ->latest('id')
            ->limit($limit + 1)
            ->get();

        $hasMoreOlder = $messages->count() > $limit;
        $trimmed = $messages->take($limit)->reverse()->values();

        return [$trimmed, ! $hasMoreOlder];
    }

    private function fetchOlderThan(HasMany $query, int $referenceId, int $limit): array
    {
        $messages = (clone $query)
            ->where('id', '<', $referenceId)
            ->latest('id')
            ->limit($limit + 1)
            ->get();

        $hasMoreOlder = $messages->count() > $limit;
        $trimmed = $messages->take($limit)->reverse()->values();

        return [$trimmed, ! $hasMoreOlder];
    }

    private function fetchNewerThan(HasMany $query, int $referenceId, int $limit): array
    {
        $messages = (clone $query)
            ->where('id', '>', $referenceId)
            ->orderBy('id')
            ->limit($limit + 1)
            ->get();

        $hasMoreNewer = $messages->count() > $limit;
        $trimmed = $messages->take($limit)->values();

        return [$trimmed, ! $hasMoreNewer];
    }

    private function applySearchFilter(HasMany $query, string $term): HasMany
    {
        return $query->where('content', 'ILIKE', "%{$term}%");
    }

    private function markMessagesAsDelivered(Collection $messages): void
    {
        if ($messages->isEmpty()) {
            return;
        }

        Message::whereIn('id', $messages->pluck('id'))
            ->where('status', MessageStatus::SENT)
            ->update(['status' => MessageStatus::DELIVERED]);
    }

    private function buildResponse(Collection $messages, string $direction, array $metadata): JsonResponse
    {
        return response()->json([
            'data' => MessageResource::collection($messages),
            'direction' => $direction,
            'metadata' => array_merge([
                'reached_newest' => false,
                'reached_oldest' => false,
            ], $metadata),
        ]);
    }

    private function resolveLimit($limit): int
    {
        $resolved = is_numeric($limit) ? (int) $limit : self::DEFAULT_LIMIT;
        $resolved = max(1, $resolved);

        return min(self::MAX_LIMIT, $resolved);
    }
}
