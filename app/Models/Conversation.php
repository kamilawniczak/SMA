<?php

namespace App\Models;

use App\Enums\ConversationType;
use App\QueryFilters\ConversationNameFilter;
use App\Traits\Filterable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Spatie\QueryBuilder\AllowedFilter;

class Conversation extends Model
{
    use Filterable,HasFactory;

    protected $with = [
        'participants',
    ];

    protected $fillable = [
        'type',
        'name',
        'description',
        'avatar',
        'created_by',
    ];

    protected function cast(): array
    {
        return [
            'type' => ConversationType::class,
        ];
    }

    protected $appends = [
        'avatar_url',
    ];

    public static function allowedFilters(): array
    {
        return [
            AllowedFilter::custom('name', new ConversationNameFilter),
            'description',
        ];
    }

    protected function canBeDeleted(): Attribute
    {
        return Attribute::make(
            get: function () {
                $user = auth()->user();
                if (! $user) {
                    return false;
                }

                $isParticipant = $this->relationLoaded('participants') && $this->participants->contains($user);

                if (! $isParticipant) {
                    return false;
                }

                if ($this->type === ConversationType::ONE_TO_ONE->value) {
                    return true;
                }

                return $this->relationLoaded('creator') && $this->created_by === $user->id;
            }
        );
    }

    /**
     * Akcesor do generowania pełnego, publicznego URL-a awatara grupy.
     */
    protected function avatarUrl(): Attribute
    {

        return Attribute::make(

            get: fn () => route('avatar.show', ['type' => 'conversation', 'id' => $this->id, 'v' => $this->updated_at->timestamp]),

        );
    }

    /**
     * The user who created the conversation.
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * The users participating in the conversation.
     */
    public function participants(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'conversation_participants')->withTimestamps();
    }

    /**
     * Get all messages in this conversation.
     */
    public function messages(): HasMany
    {
        return $this->hasMany(Message::class);
    }

    /**
     * Get the latest message in the conversation.
     */
    public function lastMessage()
    {
        return $this->hasOne(Message::class)->latestOfMany();
    }

    /**
     * Scope a query to only include conversations where the user is a participant.
     */
    public function scopeForParticipant($query, User $user): mixed
    {
        return $query->whereHas('participants', function ($q) use ($user) {
            $q->where('user_id', $user->id);
        });
    }

    /**
     * Determine if the user is a participant of the conversation.
     */
    public function isParticipant(User $user): bool
    {
        return $this->participants()->where('user_id', $user->id)->exists();
    }

    /**
     * Determine if the given user is the creator of the conversation.
     */
    public function isCreator(User $user): bool
    {
        if ($this->type === ConversationType::ONE_TO_ONE->value) {
            return true;
        }

        return $this->created_by === $user->id;
    }

    public function isGroup(): bool
    {
        return $this->type === ConversationType::ONE_TO_MANY;
    }
}
