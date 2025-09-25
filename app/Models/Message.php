<?php

namespace App\Models;

use App\Enums\MessageStatus;
use App\Events\MessageDelivered; // Używamy specyficznego eventu
use App\Traits\Filterable;
use App\Traits\HasFiles;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Message extends Model
{
    use Filterable, HasFactory, HasFiles, SoftDeletes;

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

    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    public function conversation(): BelongsTo
    {
        return $this->belongsTo(Conversation::class);
    }

    public function isSender(User $user): bool
    {
        return $this->sender_id === $user->id;
    }

    public function isParticipant(User $user): bool
    {
        return $this->conversation->participants()->where('user_id', $user->id)->exists();
    }

    public function markAsDelivered(): bool
    {
        if ($this->status === MessageStatus::SENT) {
            $this->update(['status' => MessageStatus::DELIVERED]);

            event(new MessageDelivered($this));

            return true;
        }

        return false;
    }

    public function markAsRead(): bool
    {
        if (in_array($this->status, [MessageStatus::SENT, MessageStatus::DELIVERED])) {
            $this->update(['status' => MessageStatus::READ]);

            return true;
        }

        return false;
    }
}
