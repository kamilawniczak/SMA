<?php

namespace App\Models;

use App\Enums\ConversationType;
use App\Enums\UserRole;
use App\Enums\UserSex;
use App\Traits\Filterable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use Filterable, HasApiTokens,HasFactory, Notifiable;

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

    protected $attributes = [
        'sex' => UserSex::MALE,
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

    protected function avatarUrl(): Attribute
    {

        return Attribute::make(

            get: fn () => route('avatar.show', ['type' => 'user', 'id' => $this->id, 'v' => $this->updated_at->timestamp]),

        );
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

    public function hasDirectConversationWith(int $userId): bool
    {
        if ($this->id === $userId) {
            return true;
        }

        return $this->conversations()
            ->where('type', ConversationType::ONE_TO_ONE)
            ->whereHas('participants', fn ($q) => $q->where('user_id', $userId))
            ->exists();

    }

    public function scopeWhereNameOrEmail(Builder $query, string $searchTerm): Builder
    {
        return $query->where(function ($subQuery) use ($searchTerm) {
            $subQuery->where('name', 'ILIKE', "%{$searchTerm}%")
                ->orWhere('surname', 'ILIKE', "%{$searchTerm}%")
                ->orWhere('email', 'ILIKE', "%{$searchTerm}%");
        });
    }
}
