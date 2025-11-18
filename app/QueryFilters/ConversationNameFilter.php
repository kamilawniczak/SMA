<?php

declare(strict_types=1);

namespace App\QueryFilters;

use App\Enums\ConversationType;
use Illuminate\Database\Eloquent\Builder;
use Spatie\QueryBuilder\Filters\Filter;

class ConversationNameFilter implements Filter
{
    public function __construct() {}

    public function __invoke(Builder $query, $value, string $property): void
    {
        $currentUser = auth()->user();

        $query->where(function (Builder $q) use ($value, $currentUser) {
            $q->where(function (Builder $q) use ($value) {
                $q->where('type', ConversationType::ONE_TO_MANY)
                    ->where('name', 'ILIKE', "%{$value}%");
            });

            if ($currentUser && isset($currentUser->id)) {
                $q->orWhere(function (Builder $q) use ($value, $currentUser) {
                    $q->where('type', ConversationType::ONE_TO_ONE)
                        ->whereHas('participants', function (Builder $q2) use ($value, $currentUser) {
                            $q2->where('users.id', '!=', $currentUser->id)
                                ->where(function (Builder $q3) use ($value) {
                                    $q3->where('name', 'ILIKE', "%{$value}%")
                                        ->orWhere('surname', 'ILIKE', "%{$value}%")
                                        ->orWhereRaw("CONCAT(name, ' ', surname) ILIKE ?", ["%{$value}%"]);
                                });
                        });
                });
            }
        });
    }
}
