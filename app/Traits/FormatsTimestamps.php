<?php

namespace App\Traits;

use Carbon\CarbonInterface;

trait FormatsTimestamps
{
    /**
     * Get the formatted timestamp similar to Messenger's style.
     */
    protected function getFormattedTimestamp(CarbonInterface $timestamp): string
    {
        $now = now();

        // Same day
        if ($timestamp->isToday()) {
            return $timestamp->format('g:i A'); // e.g., "3:45 PM"
        }

        // Yesterday
        if ($timestamp->isYesterday()) {
            return 'Yesterday at '.$timestamp->format('g:i A'); // e.g., "Yesterday at 9:30 AM"
        }

        // Within the last week
        if ($timestamp->greaterThanOrEqualTo($now->subDays(6))) {
            return $timestamp->format('l \a\t g:i A'); // e.g., "Monday at 2:15 PM"
        }

        // Within the current year
        if ($timestamp->year === $now->year) {
            return $timestamp->format('F j \a\t g:i A'); // e.g., "July 4 at 5:00 PM"
        }

        // Older than the current year
        return $timestamp->format('F j, Y \a\t g:i A'); // e.g., "Dec 25, 2020 at 8:00 AM"
    }
}
