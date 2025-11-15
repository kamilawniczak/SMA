<?php

namespace App\Http\Controllers;

use App\Enums\ConversationType;
use App\Events\ConversationCreated;
use App\Events\ConversationDeleted;
use App\Events\ConversationUpdated;
use App\Events\ParticipantAdded;
use App\Events\ParticipantRemoved;
use App\Http\Requests\CreateConversationRequest;
use App\Models\Conversation;
use App\Models\User;
use Exception;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class ConversationController extends Controller
{
    public function index(Request $request)
    {
        return Inertia::render('Conversation/IndexPage');
    }

    public function show(Request $request, Conversation $conversation)
    {
        $this->authorize('view', $conversation);

        return Inertia::render('Conversation/ShowPage', [
            'conversationId' => $conversation->id,
        ]);
    }

    public function store(CreateConversationRequest $request): RedirectResponse
    {
        try {
            $validatedData = $request->validated();

            $conversation = DB::transaction(function () use ($validatedData) {
                $conversation = Conversation::create([
                    'type' => ConversationType::ONE_TO_ONE,
                ]);

                $conversation->participants()->attach([
                    auth()->id(),
                    $validatedData['user_id'],
                ]);

                return $conversation;
            });

            broadcast(new ConversationCreated($conversation, auth()->id()))->toOthers();

            return to_route('conversations.show', $conversation);

        } catch (Exception $e) {
            Log::error('Failed to create conversation:', [
                'error' => $e->getMessage(),
                'user_id' => auth()->id(),
            ]);

            return back()->with('error', 'Failed to create conversation. Please try again.');
        }
    }

    public function update(Request $request, Conversation $conversation): RedirectResponse
    {
        $this->authorize('update', $conversation);

        $validated = $request->validate([
            'name' => 'sometimes|string|max:100',
            'avatar' => 'sometimes|nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            'remove_avatar' => 'sometimes|boolean',
        ]);

        if ($request->boolean('remove_avatar')) {
            if ($conversation->avatar && Storage::disk('public')->exists($conversation->avatar)) {
                Storage::disk('public')->delete($conversation->avatar);
            }
            $validated['avatar'] = null;
        } elseif ($request->hasFile('avatar')) {
            if ($conversation->avatar && Storage::disk('public')->exists($conversation->avatar)) {
                Storage::disk('public')->delete($conversation->avatar);
            }
            $validated['avatar'] = $request->file('avatar')->store('avatars/groups', 'public');
        } else {
            unset($validated['avatar']);
        }
        $conversation->update($validated);

        broadcast(new ConversationUpdated($conversation))->toOthers();

        return back()->with('success', 'Group details updated successfully.');
    }

    public function destroy(Conversation $conversation): RedirectResponse
    {
        $this->authorize('delete', $conversation);

        try {
            $participantIds = $conversation->participants
                ->reject(fn ($participant) => $participant->id === auth()->id())
                ->pluck('id')
                ->toArray();

            DB::transaction(fn () => $conversation->delete());

            broadcast(new ConversationDeleted($participantIds, $conversation->id))->toOthers();

            return to_route('conversations.index');

        } catch (Exception $e) {
            Log::error('Failed to delete conversation:', [
                'error' => $e->getMessage(),
                'conversation_id' => $conversation->id,
                'user_id' => auth()->id(),
            ]);

            return back()->with('error', 'Failed to delete conversation. Please try again.');
        }
    }

    public function addParticipant(Request $request, Conversation $conversation): RedirectResponse
    {
        $this->authorize('addParticipant', $conversation);

        $validated = $request->validate([
            'user_id' => ['required', 'integer', 'exists:users,id'],
        ]);

        $userToAdd = User::findOrFail($validated['user_id']);

        if ($conversation->participants()->where('user_id', $userToAdd->id)->exists()) {
            throw ValidationException::withMessages([
                'user_id' => 'This user is already a participant in the conversation.',
            ]);
        }

        $conversation->participants()->attach($userToAdd->id);
        $conversation->load(['participants']);

        if ($conversation->participants()->count() === 3) {
            $participantNames = $conversation->participants->pluck('name')->implode(', ');

            $conversation->update([
                'type' => ConversationType::ONE_TO_MANY,
                'name' => $participantNames,
            ]);
        }

        broadcast(new ParticipantAdded($conversation))->toOthers();
        broadcast(new ConversationCreated($conversation, auth()->id()))->toOthers();

        return back()->with('success', 'Participant added successfully.');
    }

    public function removeParticipant(Request $request, Conversation $conversation, User $user): RedirectResponse
    {
        $this->authorize('removeParticipant', $conversation);

        $conversation->participants()->detach($user->id);

        if ($conversation->participants()->count() === 2) {
            $conversation->update(['type' => ConversationType::ONE_TO_ONE]);
        }

        broadcast(new ParticipantRemoved($conversation))->toOthers();

        return redirect()->route('conversations.index');
    }
}
