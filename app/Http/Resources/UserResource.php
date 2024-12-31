<?php

namespace App\Http\Resources;

use App\Traits\FormatsTimestamps;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    use FormatsTimestamps;

    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $currentUser = auth()->user();

        return [
            'id' => $this->id,
            'name' => $this->name,
            'surname' => $this->surname,
            'email' => $this->email,
            'avatar' => $this->avatar,
            'last_seen' => $this->getFormattedTimestamp($this->last_seen),
            'has_conversation' => auth()->user()->hasConversationWith($this->id),
        ];
    }
}
