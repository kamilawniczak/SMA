<?php

namespace App\Http\Controllers;

use App\Enums\ConversationType;
use App\Events\ConversationCreated;
use App\Events\ConversationDeleted;
use App\Http\Requests\CreateConversationRequest;
use App\Models\Conversation;
use DB;
use Exception;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Log;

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
