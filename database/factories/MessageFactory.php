<?php

namespace Database\Factories;

use App\Enums\MessageStatus;
use App\Models\Conversation;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class MessageFactory extends Factory
{
    /**
     * Define the model's default state.
     */
    public function definition(): array
    {
        $sender_id = User::inRandomOrder()->value('id') ?? User::factory()->create()->id;
        $conversation_id = Conversation::inRandomOrder()->value('id') ?? Conversation::factory()->create()->id;

        return [
            'content' => $this->faker->realTextBetween(20, 200),
            'status' => $this->faker->randomElement(MessageStatus::toArray()),
            'sender_id' => $sender_id,
            'conversation_id' => $conversation_id,
            'created_at' => $this->faker->dateTimeBetween('-1 years', 'now'),
        ];
    }

    /**
     * Define a state where the message status is set to "sent".
     *
     * This state can be applied when creating messages that have been sent but not yet delivered or read.
     *
     * @return \Illuminate\Database\Eloquent\Factories\Factory
     */
    public function sent()
    {
        return $this->state(fn () => ['status' => MessageStatus::SENT]);
    }

    /**
     * Define a state where the message status is set to "delivered".
     *
     * Use this state for messages that have been delivered to the recipient but not yet read.
     *
     * @return \Illuminate\Database\Eloquent\Factories\Factory
     */
    public function delivered()
    {
        return $this->state(fn () => ['status' => MessageStatus::DELIVERED]);
    }

    /**
     * Define a state where the message status is set to "read".
     *
     * Apply this state when creating messages that have been read by the recipient.
     *
     * @return \Illuminate\Database\Eloquent\Factories\Factory
     */
    public function read()
    {
        return $this->state(fn () => ['status' => MessageStatus::READ]);
    }
}
