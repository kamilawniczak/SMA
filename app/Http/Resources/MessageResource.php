<?php

namespace App\Http\Resources;

use App\Traits\FormatsTimestamps;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MessageResource extends JsonResource
{
    use FormatsTimestamps;

    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'conversation_id' => $this->conversation_id,
            'content' => $this->content,
            'sender' => UserResource::make($this->sender)->resolve(),
            'timestamp' => $this->getFormattedTimestamp($this->created_at),
            'status' => $this->status,
            'isOwn' => optional($request->user())?->id === $this->sender_id,
            'files' => FileResource::collection($this->files)->resolve(),
        ];
    }
}
