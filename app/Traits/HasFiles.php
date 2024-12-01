<?php

namespace App\Traits;

use App\Models\File;
use Illuminate\Database\Eloquent\Relations\MorphMany;

trait HasFiles
{
    /**
     * Get all of the model's files.
     */
    public function files(): MorphMany
    {
        return $this->morphMany(File::class, 'fileable');
    }

    /**
     * Attach a file to the model.
     */
    public function attachFile(array $fileData): File
    {
        return $this->files()->create($fileData);
    }

    public function hasFiles(): bool
    {
        return $this->files()->exists();
    }
}
