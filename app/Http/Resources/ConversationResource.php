<?php

namespace App\Http\Resources;

use App\Enums\ConversationType;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ConversationResource extends JsonResource
{
    protected ?int $currentUserId;

    public function __construct($resource, ?int $currentUserId = null)
    {
        parent::__construct($resource);

        $this->currentUserId = $currentUserId ?? auth()->id();
    }

    /**
     * Transform the resource into an array for JSON representation.
     *
     * @param  Request  $request
     * @return array<string, mixed>
     */
    public function toArray($request): array
    {
        $otherParticipant = $this->getOtherParticipant($this->currentUserId);

        if ($this->type === ConversationType::ONE_TO_ONE->value) {

            $name = $otherParticipant ? "{$otherParticipant->name} {$otherParticipant->surname}" : 'Unknown User';
            $avatar = $otherParticipant ? $otherParticipant->avatar_url : null;
        } else {
            $name = $this->name;
            $avatar = $this->avatar_url;
        }
        $participants = ConversationParticipantResource::collection($this->participants)->additional(['current_user_id' => $this->currentUserId])->resolve();
        $creator = $this->creator ? UserResource::make($this->creator)->resolve() : null;

        return [
            'id' => $this->id,
            'name' => $name,
            'avatar' => $avatar,
            'description' => $this->description,
            'last_message' => $this->getLastMessageContent(),
            'unread_count' => $this->getUnreadMessageCount(),
            'last_seen' => $this->getLastSeen($otherParticipant),
            'is_group' => $this->type === ConversationType::ONE_TO_MANY->value,
            'participants' => $participants,
            'created_by' => $creator,
            'is_online' => false,
        ];
    }

    /**
     * Get the other participant in a one-to-one conversation.
     */
    protected function getOtherParticipant(int $currentUserId): ?User
    {
        return $this->participants()
            ->where('users.id', '!=', $currentUserId)
            ->first();
    }

    /**
     * Get the content of the last message in the conversation.
     */
    protected function getLastMessageContent(): ?string
    {
        $lastMessage = $this->lastMessage;

        if (! $lastMessage) {
            return null;
        }

        return $lastMessage->content ?: ($lastMessage->hasFiles() ? '[File Attachment]' : null);
    }

    /**
     * Get the count of unread messages for the user.
     */
    protected function getUnreadMessageCount(): int
    {

        return $this->messages()
            ->where('status', 'DELIVERED')
            ->where('sender_id', '!=', $this->currentUserId)
            ->count();
    }

    /**
     * Get the last seen timestamp of the specified user in ISO 8601 format.
     *
     * @param  User  $name
     */
    protected function getLastSeen(User $user): ?string
    {
        return $user->last_seen?->toIso8601String() ?: null;
    }
}
