<?php

namespace App\Models;

use App\Enums\UserRole;
use App\Enums\UserSex;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

/** @typescript **/
class User extends Authenticatable
{
    use HasApiTokens, Notifiable, HasFactory;


    protected $fillable = [
        'name',
        'surname',
        'email',
        'phone',
        'address',
        'sex',
        'role',
        'password',
    ];


    protected $hidden = [
        'password',
        'remember_token',
    ];


    

     protected function casts(): array
     {
         return [
            'sex' => UserSex::class,
            'role' => UserRole::class,
             'email_verified_at' => 'datetime',
             'password' => 'hashed',
         ];
     }

    
     public function groups()
     {
         return $this->belongsToMany(Group::class)->withTimestamps();
     }

     public function messages(): HasMany
     {
         return $this->hasMany(Message::class, 'sender_id');
     }



    public function isAdmin(): bool
    {
        return $this->role === UserRole::ADMIN;
    }

}
