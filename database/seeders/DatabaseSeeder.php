<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RoleSeeder::class,
            UserSeeder::class,
            GroupSeeder::class,
            ConversationSeeder::class,
            MessageSeeder::class,
            // FileSeeder::class,
        ]);
    }
}
