<?php

namespace App\Models;

use App\Enums\MessageStatus;
use App\Traits\HasFiles;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Message extends Model
{
    use HasFactory, HasFiles, SoftDeletes;

    protected $with = ['files'];

    protected $fillable = [
        'content',
        'sender_id',
        'messageable_id',
        'messageable_type',
    ];

    protected function cast(): array
    {
        return [
            'status' => MessageStatus::class,
        ];
    }

    /**
     * Get the user who sent the message.
     */
    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    /**
     * Get the parent messageable model (Conversation or Group).
     */
    public function messageable(): MorphTo
    {
        return $this->morphTo();
    }
}
