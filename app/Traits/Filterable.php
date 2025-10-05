<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

trait Filterable
{
    /**
     * Apply filters and sorting to the query builder
     */
    public function scopeFilterAndSort(
        Builder $query,
        Request $request,
        array $allowedFilters = [],
        array $allowedSorts = [],
        ?string $globalSearchKey = 'global'
    ): Builder {
        $this->applyGlobalSearch($query, $request, $allowedFilters, $globalSearchKey)
            ->applyFilters($query, $request, $allowedFilters)
            ->applySorting($query, $request, $allowedSorts);

        return $query;
    }

    /**
     * Apply global search across multiple columns
     */
    protected function applyGlobalSearch(Builder $query, Request $request, array $allowedFilters, string $globalSearchKey): self
    {
        if ($request->filled($globalSearchKey)) {
            $searchTerm = $request->input($globalSearchKey);
            $query->where(function (Builder $q) use ($searchTerm, $allowedFilters): void {
                foreach ($allowedFilters as $column) {
                    $q->orWhere($column, 'ILIKE', "%{$searchTerm}%");
                }
            });
        }

        return $this;
    }

    /**
     * Apply specific column filters
     */
    protected function applyFilters(Builder $query, Request $request, array $allowedFilters): self
    {
        $filters = $request->only($allowedFilters);

        foreach ($filters as $field => $value) {
            if (empty($value)) {
                continue;
            }

            if (is_array($value)) {
                $query->whereIn($field, $value);
            } else {
                $query->where($field, 'like', "%{$value}%");
            }
        }

        return $this;
    }

    /**
     * Apply sorting to query
     */
    protected function applySorting(Builder $query, Request $request, array $allowedSorts): self
    {
        $sortParam = $request->input('sort');
        if (! $sortParam) {
            return $this;
        }

        $sorts = is_array($sortParam) ? $sortParam : explode(',', $sortParam);

        foreach ($sorts as $sort) {
            $this->processSortParameter($query, $sort, $allowedSorts);
        }

        return $this;
    }

    /**
     * Process individual sort parameter
     */
    protected function processSortParameter(Builder $query, string $sort, array $allowedSorts): void
    {
        $direction = 'asc';

        // Handle descending sort with '-' prefix
        if (Str::startsWith($sort, '-')) {
            $direction = 'desc';
            $sort = ltrim($sort, '-');
        }
        // Handle explicit direction with ':' separator
        elseif (str_contains($sort, ':')) {
            [$field, $dir] = explode(':', $sort, 2);
            $sort = $field;
            if (in_array(strtolower($dir), ['asc', 'desc'])) {
                $direction = strtolower($dir);
            }
        }

        if (in_array($sort, $allowedSorts)) {
            $query->orderBy($sort, $direction);
        }
    }
}
