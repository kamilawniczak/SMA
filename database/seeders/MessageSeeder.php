<?php

namespace Database\Seeders;

use App\Models\Conversation;
use App\Models\Message;
use Carbon\Carbon;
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
            $messageCount = rand(200, 300);
            $startDate = Carbon::now()->subMonths(6);

            for ($i = 0; $i < $messageCount; $i++) {
                Message::factory()
                    ->state([
                        'sender_id' => $participantIds[array_rand($participantIds)],
                        'conversation_id' => $conversation->id,
                        'created_at' => $startDate->copy()->addMinutes($i * 30),
                        'updated_at' => $startDate->copy()->addMinutes($i * 30),
                    ]
                    )
                    ->create();
            }
        }
    }
}
