<?php

namespace Database\Factories;

use App\Enums\ConversationType;
use App\Models\Conversation;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class ConversationFactory extends Factory
{
    protected $model = Conversation::class;

    /**
     * Define the model's default state.
     */
    public function definition(): array
    {
        $creatorId = User::inRandomOrder()->value('id') ?? User::factory()->create()->id;

        return [
            'type' => ConversationType::ONE_TO_ONE,
            'name' => null,
            'description' => null,
            'avatar' => null,
            'created_by' => null,
        ];
    }

    /**
     * Indicate that the conversation is a one-to-one conversation.
     */
    public function oneToOne(): ConversationFactory
    {
        return $this->state(fn (array $attributes) => [
            'type' => ConversationType::ONE_TO_ONE,
            'name' => null,
            'description' => null,
            'avatar' => null,
        ]);
    }

    /**
     * Indicate that the conversation is a one-to-many conversation.
     */
    public function oneToMany(): ConversationFactory
    {
        return $this->state(fn (array $attributes) => [
            'type' => ConversationType::ONE_TO_MANY,
            'name' => $this->faker->sentence(3),
            'description' => $this->faker->paragraph(),
            'avatar' => $this->faker->imageUrl(100, 100, 'people'),
        ]);
    }
}
