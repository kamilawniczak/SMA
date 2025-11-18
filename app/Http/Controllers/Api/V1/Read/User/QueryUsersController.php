<?php

namespace App\Http\Controllers\Api\V1\Read\User;

use App\Enums\ConversationType;
use App\Http\Controllers\Api\ApiController;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\QueryBuilder;

class QueryUsersController extends ApiController
{
    public function __invoke(Request $request): JsonResponse
    {
        $currentUser = $request->user();

        $baseQuery = User::query()
            ->where('id', '!=', $currentUser->id)
            ->whereDoesntHave('conversations', function ($query) use ($currentUser) {
                $query->where('type', ConversationType::ONE_TO_ONE)
                    ->whereHas('participants', function ($subQuery) use ($currentUser) {
                        $subQuery->where('user_id', $currentUser->id);
                    });
            });

        $query = QueryBuilder::for($baseQuery)
            ->allowedFilters([
                AllowedFilter::scope('search', 'whereNameOrEmail'),
            ])
            ->defaultSort('name')
            ->allowedSorts(['name', 'surname', 'email', 'created_at'])
            ->jsonPaginate();

        $items = $query->items();
        $count = $query->total();

        return $this->sendSuccess([
            'count' => $count,
            'data' => UserResource::collection($items)->resolve(),
        ]);
    }
}
