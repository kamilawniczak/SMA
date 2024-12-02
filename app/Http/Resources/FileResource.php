<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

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
            'id'   => $this->id,
            'name' => $this->name,
            'size' => $this->size,
            'mime' => $this->mime,
            'type' => $this->type,
            'url'  => $this->getUrl(),
        ];
    }

    /**
     * Generates the full URL for the file.
     *
     * @return string
     */
    protected function getUrl(): string
    {
        return asset('storage/' . $this->path);
        
    }
}
