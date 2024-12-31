<?php

namespace App\Models;

use App\Enums\ConversationType;
use App\Enums\UserRole;
use App\Enums\UserSex;
use App\Traits\Filterable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use InvalidArgumentException;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use Filterable, HasApiTokens,HasFactory, HasRoles, Notifiable;

    protected $fillable = [
        'name',
        'surname',
        'email',
        'phone',
        'address',
        'sex',
        'role',
        'avatar',
        'last_seen',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'id' => 'integer',
            'sex' => UserSex::class,
            'role' => UserRole::class,
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'last_seen' => 'datetime',
        ];
    }

    public function conversations(): BelongsToMany
    {
        return $this->belongsToMany(Conversation::class, 'conversation_participants')->withTimestamps();
    }

    public function messages(): HasMany
    {
        return $this->hasMany(Message::class, 'sender_id');
    }

    public function isAdmin(): bool
    {
        return $this->role === UserRole::ADMIN;
    }

    public function hasConversationWith(int $userId): bool
    {
        if ($this->id === $userId) {
            return true;
        }

        return $this->conversations()
            ->where('type', ConversationType::ONE_TO_ONE)
            ->whereHas('participants', fn ($q) => $q->where('user_id', $userId))
            ->exists();

    }
}
