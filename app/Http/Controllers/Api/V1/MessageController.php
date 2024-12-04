<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\MessageStatus;
use App\Events\MessageDeleted;
use App\Events\MessageSent;
use App\Events\MessageUpdated;
use App\Http\Controllers\Controller;
use App\Http\Resources\MessageResource;
use App\Models\Conversation;
use App\Models\Message;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request, Conversation $conversation): JsonResponse
    {
        $this->authorize('view', $conversation);

        $paginated = $conversation->messages()->latest()->paginate();

        $paginated->getCollection()->transform(function ($message) {
            return MessageResource::make($message)->resolve();
        });

        return response()->json($paginated);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request, Conversation $conversation): JsonResponse
    {
        $this->authorize('view', $conversation);

        $validatedData = $request->validate([
            'content' => 'required|string',
        ]);

        $message = $conversation->messages()->create([
            'sender_id' => auth()->id(),
            'content' => $validatedData['content'],
            'status' => MessageStatus::SENT,
            'conversation_id' => $conversation->id,
        ]);

        broadcast(new MessageSent($message))->toOthers();

        return response()->json(MessageResource::make($message)->resolve(), 201);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Conversation $conversation, Message $message): JsonResponse
    {
        $this->authorize('update', $message);

        $validatedData = $request->validate([
            'content' => 'required|string',
        ]);

        $message->update([
            'content' => $validatedData['content'],
        ]);

        broadcast(new MessageUpdated($message))->toOthers();

        return response()->json(MessageResource::make($message)->resolve(), 200);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Conversation $conversation, Message $message): JsonResponse
    {
        $this->authorize('delete', $message);

        $messageId = $message->id;
        $message->delete();

        // Broadcast the deleted message
        broadcast(new MessageDeleted($messageId, $conversation->id))->toOthers();

        return response()->json(['message' => 'Message deleted'], 200);
    }
}
