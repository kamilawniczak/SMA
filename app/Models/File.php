<?php

namespace App\Models;

use App\Enums\FileType;
use App\Traits\Filterable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class File extends Model
{
    use Filterable,HasFactory;

    protected $fillable = [
        'name',
        'type',
        'path',
        'size',
        'mime',
        'fileable_id',
        'fileable_type',
    ];

    protected function casts(): array
    {
        return [
            'type' => FileType::class,
        ];
    }

    /**
     * Get the parent fileable model (e.g., Message).
     */
    public function fileable(): MorphTo
    {
        return $this->morphTo();
    }
}
