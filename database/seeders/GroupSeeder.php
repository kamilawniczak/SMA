<?php

namespace Database\Seeders;

use App\Models\Group;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class GroupSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $owners = User::factory()->count(5)->create();

        foreach ($owners as $owner) {
            Group::factory()
                ->count(2)
                ->for($owner, 'owner')
                ->create()
                ->each(function ($group) {
                    $users = User::inRandomOrder()->take(rand(2, 5))->pluck('id');
                    $group->users()->attach($users);
                });
        }
    }
}    
