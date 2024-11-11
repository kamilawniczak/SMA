<?php

namespace Database\Factories;

use App\Models\Message;
use App\Models\User;
use App\Models\Conversation;
use App\Models\Group;
use Illuminate\Database\Eloquent\Factories\Factory;

class MessageFactory extends Factory
{

    /**
     * Define the model's default state.
     */
    public function definition(): array
    {
        $messageableType = $this->faker->randomElement([Conversation::class, Group::class]);

        if ($messageableType === Conversation::class) {
            $messageable = Conversation::inRandomOrder()->first() ?? Conversation::factory()->create();
        } else {
            $messageable = Group::inRandomOrder()->first() ?? Group::factory()->create();
        }

        return [
            'content'           => $this->faker->sentence,
            'sender_id'         => User::inRandomOrder()->value('id') ?? User::factory()->create()->id,
            'messageable_id'    => $messageable->id,
            'messageable_type'  => $messageableType,
        ];
    }
}
