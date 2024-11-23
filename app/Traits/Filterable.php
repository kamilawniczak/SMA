<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

trait Filterable
{
    /**
     * Scope a query to apply filtering and sorting based on request parameters.
     *
     * @param  \Illuminate\Http\Request  $request  The current request instance
     * @param  array  $allowedFilters  Allowed filter keys
     * @param  array  $allowedSorts  Allowed sort keys
     * @return \Illuminate\Database\Eloquent\Builder
     */
    public function scopeFilterAndSort(
        Builder $query,
        Request $request,
        array $allowedFilters = [],
        array $allowedSorts = []
    ) {
        $filters = $request->only($allowedFilters);

        if ($request->filled('global')) {
            $searchTerm = $request->input('global');
            $query->where(function ($q) use ($searchTerm, $allowedFilters) {
                foreach ($allowedFilters as $column) {
                    $q->orWhere($column, 'like', "%{$searchTerm}%");
                }
            });

        }

        foreach ($filters as $field => $value) {
            if (is_array($value)) {
                $query->whereIn($field, $value);
            } elseif (! empty($value)) {
                $query->where($field, 'like', "%{$value}%");
            }
        }
        $sortParam = $request->input('sort');
        if ($sortParam) {
            $sorts = is_array($sortParam) ? $sortParam : explode(',', $sortParam);

            foreach ($sorts as $sort) {
                $direction = 'asc';

                if (Str::startsWith($sort, '-')) {
                    $direction = 'desc';
                    $sort = ltrim($sort, '-');
                } elseif (strpos($sort, ':') !== false) {
                    [$sortField, $dir] = explode(':', $sort, 2);
                    $sort = $sortField;
                    if (in_array(strtolower($dir), ['asc', 'desc'])) {
                        $direction = strtolower($dir);
                    }
                }

                if (in_array($sort, $allowedSorts)) {
                    $query->orderBy($sort, $direction);
                }
            }
        }

        return $query;
    }
}
