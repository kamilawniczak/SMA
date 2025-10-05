<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Enums\UserSex;
use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::factory()->create([
            'name' => 'Admin',
            'surname' => 'User',
            'email' => 'admin@example.com',
            'role' => UserRole::ADMIN,
            'sex' => UserSex::MALE,
            'password' => bcrypt('password'),
        ]);
        User::factory()->create([
            'name' => 'Admin2',
            'surname' => 'User2',
            'email' => 'admin2@example.com',
            'role' => UserRole::ADMIN,
            'sex' => UserSex::MALE,
            'password' => bcrypt('password'),
        ]);

        User::factory()->count(2)->admin()->create();

        User::factory()->count(10)->user()->create();

    }
}
