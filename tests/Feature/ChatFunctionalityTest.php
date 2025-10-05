<?php

namespace Tests\Feature;

use App\Events\ConversationDeleted;
use App\Events\MessageSent;
use App\Events\MessageUpdated;
use App\Models\Conversation;
use App\Models\Message;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Event;
use Tests\TestCase;

class ChatFunctionalityTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @test
     *
     * @description Testuje tworzenie nowej konwersacji (PT-Czat-01.1).
     */
    public function a_user_can_create_a_new_conversation(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();

        $response = $this->actingAs($userA)->post(route('conversations.store'), [
            'user_id' => $userB->id,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseCount('conversations', 1);
        $conversation = Conversation::first();
        $this->assertNotNull($conversation);
        $this->assertDatabaseHas('conversation_participants', [
            'conversation_id' => $conversation->id,
            'user_id' => $userA->id,
        ]);
        $this->assertDatabaseHas('conversation_participants', [
            'conversation_id' => $conversation->id,
            'user_id' => $userB->id,
        ]);
    }

    /**
     * @test
     *
     * @description Testuje wysyłanie wiadomości w istniejącej konwersacji (PT-Czat-02.1).
     */
    public function a_user_can_send_a_message_in_a_conversation(): void
    {
        Event::fake();
        $userA = User::factory()->create();
        $userB = User::factory()->create();
        $conversation = Conversation::factory()->create();
        $conversation->participants()->attach([$userA->id, $userB->id]);

        $messageContent = 'This is a valid test message.';

        $response = $this->actingAs($userA)->postJson(route('api.conversations.messages.store', $conversation), [
            'content' => $messageContent,
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('messages', [
            'conversation_id' => $conversation->id,
            'sender_id' => $userA->id,
            'content' => $messageContent,
        ]);
        Event::assertDispatched(MessageSent::class);
    }

    /**
     * @test
     *
     * @description Testuje edycję wiadomości przez jej autora (PT-Czat-02.2).
     */
    public function a_user_can_edit_their_own_message(): void
    {
        Event::fake();
        $userA = User::factory()->create();
        $conversation = Conversation::factory()->create();
        $conversation->participants()->attach($userA);

        $message = Message::factory()->create([
            'sender_id' => $userA->id,
            'conversation_id' => $conversation->id,
            'content' => 'Original content.',
        ]);

        $updatedContent = 'This is the updated content.';

        $response = $this->actingAs($userA)->patchJson(
            route('api.conversations.messages.update', ['conversation' => $conversation, 'message' => $message]),
            ['content' => $updatedContent]
        );

        $response->assertOk();
        $this->assertDatabaseHas('messages', [
            'id' => $message->id,
            'content' => $updatedContent,
        ]);
        Event::assertDispatched(MessageUpdated::class);
    }

    /**
     * @test
     *
     * @description Testuje, czy użytkownik nie może edytować cudzej wiadomości (PT-Czat-02.2 - punkt kontrolny).
     */
    public function a_user_cannot_edit_others_message(): void
    {
        $userA = User::factory()->create(); // Autor
        $userB = User::factory()->create(); // Intruz
        $conversation = Conversation::factory()->create();
        $conversation->participants()->attach([$userA->id, $userB->id]);

        $message = Message::factory()->create([
            'sender_id' => $userA->id,
            'conversation_id' => $conversation->id,
        ]);

        $response = $this->actingAs($userB)->patchJson(
            route('api.conversations.messages.update', ['conversation' => $conversation, 'message' => $message]),
            ['content' => 'Attempt to edit.']
        );

        $response->assertForbidden();
    }

    /**
     * @test
     *
     * @description Testuje usuwanie konwersacji przez uczestnika (PT-Czat-03.1).
     */
    public function a_participant_can_delete_a_conversation(): void
    {
        Event::fake();
        $userA = User::factory()->create();
        $conversation = Conversation::factory()->create();
        $conversation->participants()->attach($userA);

        $response = $this->actingAs($userA)->delete(route('conversations.destroy', $conversation));

        $response->assertRedirect();
        $this->assertDatabaseMissing('conversations', ['id' => $conversation->id]);
        Event::assertDispatched(ConversationDeleted::class);
    }

    /**
     * @test
     *
     * @description Testuje, czy użytkownik spoza konwersacji nie może jej usunąć (PT-Czat-03.1 - punkt kontrolny).
     */
    public function a_non_participant_cannot_delete_a_conversation(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();
        $userC = User::factory()->create();
        $conversation = Conversation::factory()->create();
        $conversation->participants()->attach([$userA->id, $userB->id]);

        $response = $this->actingAs($userC)->delete(route('conversations.destroy', $conversation));

        $response->assertForbidden();
    }
}
