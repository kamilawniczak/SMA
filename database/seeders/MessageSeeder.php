<?php

namespace Database\Seeders;

use App\Models\Conversation;
use App\Models\Message;
use Illuminate\Database\Seeder;

class MessageSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $conversations = Conversation::with('participants')->get();

        foreach ($conversations as $conversation) {
            $participantIds = $conversation->participants->pluck('id')->toArray();

            if (empty($participantIds)) {
                continue;
            }
            $messageCount = rand(50, 200);

            Message::factory()
                ->count($messageCount)
                ->state(function () use ($participantIds, $conversation) {
                    return [
                        'sender_id' => $participantIds[array_rand($participantIds)],
                        'conversation_id' => $conversation->id,
                    ];
                })
                ->create();
        }
    }
}
