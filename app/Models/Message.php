<?php

namespace App\Models;

use App\Enums\MessageStatus;
use App\Events\MessageUpdated;
use App\Traits\Filterable;
use App\Traits\HasFiles;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Message extends Model
{
    use Filterable, HasFactory, HasFiles,SoftDeletes;

    protected $with = ['files', 'sender'];

    protected $touches = ['conversation'];

    protected $fillable = [
        'content',
        'status',
        'sender_id',
        'conversation_id',
    ];

    protected function casts(): array
    {
        return [
            'status' => MessageStatus::class,
            // 'content' => 'encrypted',
        ];
    }

    /**
     * The user who sent the message.
     */
    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    /**
     * The conversation this message belongs to.
     */
    public function conversation(): BelongsTo
    {
        return $this->belongsTo(Conversation::class);
    }

    /**
     * Check if the user is the sender of the message.
     */
    public function isSender(User $user): bool
    {
        return $this->sender_id === $user->id;
    }

    /**
     * Check if a user is a participant in the message's conversation.
     */
    public function isParticipant(User $user): bool
    {
        return $this->conversation->participants->contains($user->id);
    }

    /**
     * Mark the message as delivered if it is currently sent.
     */
    public function markAsDelivered(): bool
    {
        if ($this->status === MessageStatus::SENT) {
            $this->update(['status' => MessageStatus::DELIVERED]);
            event(new MessageUpdated($this));

            return true;
        }

        return false;
    }

    /**
     * Mark the message as read if it is currently delivered.
     */
    public function markAsRead(): bool
    {
        if ($this->status === MessageStatus::DELIVERED) {
            $this->update(['status' => MessageStatus::READ]);
            event(new MessageUpdated($this));

            return true;
        }

        return false;
    }
}
