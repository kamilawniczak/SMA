<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Conversation>
 */
class ConversationFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {

        $userOneId = User::inRandomOrder()->value('id') ?? User::factory()->create()->id;
        do {
            $userTwoId = User::inRandomOrder()->value('id') ?? User::factory()->create()->id;
        } while ($userOneId === $userTwoId);

        return [
            'user_one_id' => $userOneId,
            'user_two_id' => $userTwoId,
        ];
    }
}
