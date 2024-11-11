<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Message;
use App\Models\Conversation;
use App\Models\Group;

class MessageSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $conversations = Conversation::all();

        foreach ($conversations as $conversation) {
            Message::factory()->count(rand(5, 15))->create([
                'messageable_id'   => $conversation->id,
                'messageable_type' => Conversation::class,
                'sender_id'        => $this->getRandomParticipant($conversation),
            ]);
        }

        $groups = Group::all();

        foreach ($groups as $group) {
            Message::factory()->count(rand(5, 20))->create([
                'messageable_id'   => $group->id,
                'messageable_type' => Group::class,
                'sender_id'        => $this->getRandomGroupMember($group),
            ]);
        }
    }

    /**
     * Get a random participant from a conversation.
     */
    private function getRandomParticipant(Conversation $conversation): int
    {
        $participants = [
            $conversation->user_one_id,
            $conversation->user_two_id,
        ];

        return $participants[array_rand($participants)];
    }

    /**
     * Get a random member from a group.
     */
    private function getRandomGroupMember(Group $group): int
    {
        $memberIds = $group->users()->pluck('users.id')->toArray();

        if (empty($memberIds)) {
            return $group->owner_id;
        }

        return $memberIds[array_rand($memberIds)];
    }
}
