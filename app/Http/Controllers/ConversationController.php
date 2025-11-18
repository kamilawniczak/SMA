<?php

namespace App\Http\Controllers;

use App\Enums\ConversationType;
use App\Events\ConversationCreated;
use App\Events\ConversationDeleted;
use App\Events\ConversationUpdated;
use App\Http\Requests\CreateConversationRequest;
use App\Models\Conversation;
use Exception;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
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
}
