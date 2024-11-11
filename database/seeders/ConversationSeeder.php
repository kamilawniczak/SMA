<?php

namespace Database\Seeders;

use App\Models\Conversation;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class ConversationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $users = User::all();

        foreach ($users as $user) {
            $otherUsers = $users->where('id', '!=', $user->id)->pluck('id');

            $conversationPartners = $otherUsers->random(rand(1, 3));

            foreach ($conversationPartners as $partnerId) {
                $exists = Conversation::where(function ($query) use ($user, $partnerId) {
                    $query->where('user_one_id', $user->id)
                          ->where('user_two_id', $partnerId);
                })->orWhere(function ($query) use ($user, $partnerId) {
                    $query->where('user_one_id', $partnerId)
                          ->where('user_two_id', $user->id);
                })->exists();

                if (!$exists) {
                    Conversation::factory()->create([
                        'user_one_id' => $user->id,
                        'user_two_id' => $partnerId,
                    ]);
                }
            }
        }
    }
}
