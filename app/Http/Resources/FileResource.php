<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Storage;

class FileResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @param  Request  $request
     * @return array<string, mixed>
     */
    public function toArray($request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'size' => $this->size,
            'mime' => $this->mime,
            'type' => $this->type,
            'url' => $this->getUrl(),
        ];
    }

    /**
     * Generates the full URL for the file.
     */
    protected function getUrl(): string
    {
        return route('messages.files.show', ['file' => $this->id]);
    }
}
