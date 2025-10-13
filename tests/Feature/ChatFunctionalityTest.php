<?php

namespace Tests\Feature;

use App\Events\ConversationDeleted;
use App\Events\MessageSent;
use App\Events\MessageUpdated;
use App\Events\ParticipantAdded;
use App\Models\Conversation;
use App\Models\Message;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ChatFunctionalityTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @test
     *
     * @description Testuje tworzenie nowej konwersacji (PT-Czat-01.1).
     */
    public function uzytkownik_moze_stworzyc_nowa_konwersacje(): void
    {
        // Przygotowanie: Stwórz dwóch wirtualnych użytkowników w bazie danych.
        $userA = User::factory()->create();
        $userB = User::factory()->create();

        // Działanie: Zasymuluj zalogowanie się jako użytkownik A i wysłanie żądania POST
        // w celu utworzenia konwersacji z użytkownikiem B.
        $response = $this->actingAs($userA)->post(route('conversations.store'), [
            'user_id' => $userB->id,
        ]);

        // Asercje (Weryfikacja):
        // Sprawdź, czy serwer odpowiedział przekierowaniem, zgodnie z oczekiwaniami Inertia.js.
        $response->assertRedirect();
        // Sprawdź, czy w tabeli `conversations` znajduje się dokładnie jeden nowy rekord.
        $this->assertDatabaseCount('conversations', 1);
        // Pobierz ten rekord, aby móc dalej go analizować.
        $conversation = Conversation::first();
        // Upewnij się, że konwersacja została faktycznie stworzona.
        $this->assertNotNull($conversation);
        // Sprawdź, czy w tabeli `conversation_participants` istnieje rekord łączący użytkownika A z nową konwersacją.
        $this->assertDatabaseHas('conversation_participants', [
            'conversation_id' => $conversation->id,
            'user_id' => $userA->id,
        ]);
        // Sprawdź, czy w tabeli `conversation_participants` istnieje rekord łączący użytkownika B z nową konwersacją.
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
    public function uzytkownik_moze_wyslac_wiadomosc_w_konwersacji(): void
    {
        // Przygotowanie: "Szpieguj" system zdarzeń, aby móc weryfikować ich wysłanie.
        Event::fake();
        // Stwórz użytkowników oraz konwersację, do której obaj należą.
        $userA = User::factory()->create();
        $userB = User::factory()->create();
        $conversation = Conversation::factory()->create();
        $conversation->participants()->attach([$userA->id, $userB->id]);

        // Zdefiniuj treść wysyłanej wiadomości.
        $messageContent = 'This is a valid test message.';

        // Działanie: Zasymuluj wysłanie żądania POST z treścią wiadomości przez użytkownika A.
        $response = $this->actingAs($userA)->postJson(route('api.conversations.messages.store', $conversation), [
            'content' => $messageContent,
        ]);

        // Asercje (Weryfikacja):
        // Sprawdź, czy serwer odpowiedział statusem 201 (Created), co oznacza pomyślne utworzenie zasobu.
        $response->assertStatus(201);
        // Sprawdź, czy w tabeli `messages` w bazie danych znajduje się rekord z oczekiwanymi danymi.
        $this->assertDatabaseHas('messages', [
            'conversation_id' => $conversation->id,
            'sender_id' => $userA->id,
            'content' => $messageContent,
        ]);
        // Sprawdź, czy system podjął próbę rozgłoszenia zdarzenia `MessageSent`.
        Event::assertDispatched(MessageSent::class);
    }

    /**
     * @test
     *
     * @description Testuje edycję wiadomości przez jej autora (PT-Czat-02.2).
     */
    public function uzytkownik_moze_edytowac_wlasna_wiadomosc(): void
    {
        // Przygotowanie: "Szpieguj" eventy i stwórz dane, w tym wiadomość, której autorem jest użytkownik A.
        Event::fake();
        $userA = User::factory()->create();
        $conversation = Conversation::factory()->create();
        $conversation->participants()->attach($userA);
        $message = Message::factory()->create([
            'sender_id' => $userA->id,
            'conversation_id' => $conversation->id,
            'content' => 'Original content.',
        ]);
        // Zdefiniuj nową treść wiadomości.
        $updatedContent = 'This is the updated content.';

        // Działanie: Zasymuluj wysłanie żądania PATCH przez autora wiadomości w celu jej aktualizacji.
        $response = $this->actingAs($userA)->patchJson(
            route('api.conversations.messages.update', ['conversation' => $conversation, 'message' => $message]),
            ['content' => $updatedContent]
        );

        // Asercje (Weryfikacja):
        // Sprawdź, czy serwer odpowiedział statusem 200 (OK), co oznacza pomyślną aktualizację.
        $response->assertOk();
        // Sprawdź, czy rekord wiadomości w bazie danych został zaktualizowany o nową treść.
        $this->assertDatabaseHas('messages', [
            'id' => $message->id,
            'content' => $updatedContent,
        ]);
        // Sprawdź, czy system podjął próbę rozgłoszenia zdarzenia `MessageUpdated`.
        Event::assertDispatched(MessageUpdated::class);
    }

    /**
     * @test
     *
     * @description Testuje usuwanie konwersacji przez uczestnika (PT-Czat-03.1).
     */
    public function uczestnik_moze_usunac_konwersacje(): void
    {
        // Przygotowanie: "Szpieguj" eventy i stwórz użytkownika oraz konwersację, w której jest on uczestnikiem.
        Event::fake();
        $userA = User::factory()->create();
        $conversation = Conversation::factory()->create();
        $conversation->participants()->attach($userA);

        // Działanie: Zasymuluj wysłanie żądania DELETE przez uczestnika w celu usunięcia konwersacji.
        $response = $this->actingAs($userA)->delete(route('conversations.destroy', $conversation));

        // Asercje (Weryfikacja):
        // Sprawdź, czy serwer odpowiedział przekierowaniem.
        $response->assertRedirect();
        // Sprawdź, czy rekord konwersacji został fizycznie usunięty z bazy danych.
        $this->assertDatabaseMissing('conversations', ['id' => $conversation->id]);
        // Sprawdź, czy system podjął próbę rozgłoszenia zdarzenia `ConversationDeleted`.
        Event::assertDispatched(ConversationDeleted::class);
    }

    // Pozostałe 12 testów...

    /** @test @description Testuje, czy użytkownik nie może edytować cudzej wiadomości (PT-Czat-02.2 - punkt kontrolny). */
    public function uzytkownik_nie_moze_edytowac_cudzej_wiadomosci(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();
        $conversation = Conversation::factory()->create();
        $conversation->participants()->attach([$userA->id, $userB->id]);
        $message = Message::factory()->create(['sender_id' => $userA->id, 'conversation_id' => $conversation->id]);
        $response = $this->actingAs($userB)->patchJson(
            route('api.conversations.messages.update', ['conversation' => $conversation, 'message' => $message]),
            ['content' => 'Attempt to edit.']
        );
        $response->assertForbidden();
    }

    /** @test @description Testuje, czy użytkownik spoza konwersacji nie może jej usunąć (PT-Czat-03.1 - punkt kontrolny). */
    public function uzytkownik_spoza_konwersacji_nie_moze_jej_usunac(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();
        $userC = User::factory()->create();
        $conversation = Conversation::factory()->create();
        $conversation->participants()->attach([$userA->id, $userB->id]);
        $response = $this->actingAs($userC)->delete(route('conversations.destroy', $conversation));
        $response->assertForbidden();
    }

    /** @test @description Testuje, czy użytkownik spoza konwersacji nie może wysłać w niej wiadomości. */
    public function uzytkownik_spoza_konwersacji_nie_moze_wyslac_w_niej_wiadomosci(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();
        $userC = User::factory()->create();
        $conversation = Conversation::factory()->create();
        $conversation->participants()->attach([$userA->id, $userB->id]);
        $response = $this->actingAs($userC)->postJson(route('api.conversations.messages.store', $conversation), [
            'content' => 'Intruder message',
        ]);
        $response->assertForbidden();
    }

    /** @test @description Weryfikuje, że wysłanie wiadomości bez treści powoduje błąd serwera. */
    public function wyslanie_wiadomosci_bez_tresci_powoduje_blad_serwera(): void
    {
        $userA = User::factory()->create();
        $conversation = Conversation::factory()->create();
        $conversation->participants()->attach($userA);
        $response = $this->actingAs($userA)->postJson(route('api.conversations.messages.store', $conversation));
        $response->assertStatus(500);
    }

    /** @test @description Testuje wysyłanie wiadomości z załącznikiem. */
    public function uzytkownik_moze_wyslac_wiadomosc_z_zalacznikiem(): void
    {
        Storage::fake('local');
        Event::fake();
        $userA = User::factory()->create();
        $conversation = Conversation::factory()->create();
        $conversation->participants()->attach($userA);
        $file = UploadedFile::fake()->image('test_image.jpg');
        $response = $this->actingAs($userA)->postJson(route('api.conversations.messages.store', $conversation), [
            'content' => 'Here is an image',
            'files' => [$file],
        ]);
        $response->assertStatus(201);
        $message = Message::first();
        $this->assertNotNull($message);
        $this->assertTrue($message->hasFiles());
        Storage::disk('local')->assertExists($message->files->first()->path);
    }

    /** @test @description Testuje dodawanie nowego uczestnika do konwersacji. */
    public function uczestnik_moze_dodac_innego_uzytkownika_do_konwersacji(): void
    {
        Event::fake();
        $userA = User::factory()->create();
        $userB = User::factory()->create();
        $userC = User::factory()->create();
        $conversation = Conversation::factory()->create();
        $conversation->participants()->attach([$userA->id, $userB->id]);
        $response = $this->actingAs($userA)->post(route('conversations.participants.store', $conversation), [
            'user_id' => $userC->id,
        ]);
        $response->assertRedirect();
        $this->assertDatabaseHas('conversation_participants', [
            'conversation_id' => $conversation->id,
            'user_id' => $userC->id,
        ]);
        Event::assertDispatched(ParticipantAdded::class);
    }

    /** @test @description Testuje, czy dodanie trzeciego uczestnika zmienia typ konwersacji na grupową. */
    public function dodanie_trzeciego_uczestnika_zmienia_konwersacje_na_grupowa(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();
        $userC = User::factory()->create();
        $conversation = Conversation::factory()->create(['type' => \App\Enums\ConversationType::ONE_TO_ONE]);
        $conversation->participants()->attach([$userA->id, $userB->id]);
        $this->actingAs($userA)->post(route('conversations.participants.store', $conversation), [
            'user_id' => $userC->id,
        ]);
        $this->assertDatabaseHas('conversations', [
            'id' => $conversation->id,
            'type' => \App\Enums\ConversationType::ONE_TO_MANY,
        ]);
    }

    /** @test @description Testuje, czy użytkownik nie może dodać kogoś, kto już jest uczestnikiem. */
    public function uzytkownik_nie_moze_dodac_istniejacego_uczestnika_ponownie(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();
        $conversation = Conversation::factory()->create();
        $conversation->participants()->attach([$userA->id, $userB->id]);
        $response = $this->actingAs($userA)->post(route('conversations.participants.store', $conversation), [
            'user_id' => $userB->id,
        ]);
        $response->assertRedirect();
        $response->assertSessionHasErrors('user_id');
        $this->assertEquals(2, $conversation->participants()->count());
    }

    /** @test @description Testuje edycję nazwy konwersacji grupowej. */
    public function uczestnik_moze_edytowac_nazwe_konwersacji_grupowej(): void
    {
        $userA = User::factory()->create();
        $conversation = Conversation::factory()->create(['type' => \App\Enums\ConversationType::ONE_TO_MANY]);
        $conversation->participants()->attach($userA);
        $newName = 'Updated Group Name';
        $response = $this->actingAs($userA)->patch(route('conversations.update', $conversation), [
            'name' => $newName,
        ]);
        $response->assertRedirect();
        $this->assertDatabaseHas('conversations', [
            'id' => $conversation->id,
            'name' => $newName,
        ]);
    }

    /** @test @description Weryfikuje, że usunięcie wiadomości nie usuwa jej fizycznie z bazy danych (Soft Delete). */
    public function usuniecie_wiadomosci_oznacza_ja_jako_usunieta(): void
    {
        Event::fake();
        $userA = User::factory()->create();
        $conversation = Conversation::factory()->create();
        $conversation->participants()->attach($userA);
        $message = Message::factory()->create([
            'sender_id' => $userA->id,
            'conversation_id' => $conversation->id,
        ]);
        $response = $this->actingAs($userA)->deleteJson(
            route('api.conversations.messages.destroy', ['conversation' => $conversation, 'message' => $message])
        );
        $response->assertOk();
        $this->assertSoftDeleted('messages', ['id' => $message->id]);
    }

    /** @test @description Testuje, czy użytkownik nie może usunąć cudzej wiadomości. */
    public function uzytkownik_nie_moze_usunac_cudzej_wiadomosci(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();
        $conversation = Conversation::factory()->create();
        $conversation->participants()->attach([$userA->id, $userB->id]);
        $message = Message::factory()->create(['sender_id' => $userA->id, 'conversation_id' => $conversation->id]);
        $response = $this->actingAs($userB)->deleteJson(
            route('api.conversations.messages.destroy', ['conversation' => $conversation, 'message' => $message])
        );
        $response->assertForbidden();
    }
}
