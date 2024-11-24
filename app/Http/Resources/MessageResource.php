<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MessageResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'content' => $this->content,
            'sender' => new UserResource($this->sender),
            'timestamp' => $this->created_at->format('H:i'),
            'status' => $this->status,
            'isOwn' => $this->sender_id === auth()->id(),
            'files' => $this->files,
        ];
    }
}
