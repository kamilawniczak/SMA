<?php

namespace Database\Seeders;

use App\Models\Conversation;
use App\Models\User;
use Arr;
use Illuminate\Database\Seeder;

class ConversationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $users = User::all();
        if ($users->count() < 10) {
            $users = User::factory(10)->create();
        }

        $userPairs = $users->crossJoin($users)
            ->filter(fn ($pair) => $pair[0]->id < $pair[1]->id)
            ->shuffle()
            ->take(20)
            ->values();

        foreach ($userPairs as $pair) {
            $conversation = Conversation::factory()
                ->oneToOne()
                ->create();

            $conversation->participants()->attach([
                $pair[0]->id,
                $pair[1]->id,
            ]);
        }

        Conversation::factory()
            ->count(5)
            ->oneToMany()
            ->create()
            ->each(function ($conversation) use ($users) {
                $participantIds = $users->random(rand(3, 10))->pluck('id')->unique()->toArray();
                $creatorId = Arr::random($participantIds);

                $conversation->created_by = $creatorId;
                $conversation->save();

                $conversation->participants()->attach($participantIds);
            });
    }
}
