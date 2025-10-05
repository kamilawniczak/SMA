<?php

namespace Database\Factories;

use App\Enums\UserRole;
use App\Enums\UserSex;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $role = $this->faker->randomElement(UserRole::toArray());

        return [
            'name' => $this->faker->firstName,
            'surname' => $this->faker->lastName,
            'email' => $this->faker->unique()->safeEmail,
            'phone' => $this->faker->unique()->phoneNumber,
            'address' => $this->faker->address,
            'sex' => $this->faker->randomElement(UserSex::toArray()),
            'role' => $role,
            'avatar' => $this->faker->imageUrl(),
            'last_seen' => $this->faker->dateTimeBetween('-1 year', 'now'),
            'password' => bcrypt('password'),
            'remember_token' => Str::random(10),
            'email_verified_at' => now(),
        ];
    }

    public function admin()
    {
        return $this->state([
            'role' => UserRole::ADMIN,
        ]);
    }

    public function user()
    {
        return $this->state([
            'role' => UserRole::USER,
        ]);
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }
}
