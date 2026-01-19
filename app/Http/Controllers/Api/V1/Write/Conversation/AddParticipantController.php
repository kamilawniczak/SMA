<?php

namespace App\Http\Controllers\Api\V1\Write\Conversation;

use App\Enums\ConversationType;
use App\Events\ParticipantAdded;
use App\Http\Controllers\Api\ApiController;
use App\Http\Resources\ConversationParticipantResource;
use App\Models\Conversation;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class AddParticipantController extends ApiController
{
    public function __invoke(Request $request, Conversation $conversation): JsonResponse
    {
        $this->authorize('addParticipant', $conversation);

        $currentUser = $request->user();

        $validated = $request->validate([
            'user_id' => ['required', 'integer', 'exists:users,id'],
        ]);

        $userToAdd = User::findOrFail($validated['user_id']);

        if ($conversation->participants()->where('user_id', $userToAdd->id)->exists()) {
            return $this->sendError(
                'This user is already a participant in the conversation.',
                Response::HTTP_CONFLICT
            );
        }

        try {
            $conversation->participants()->attach($userToAdd->id);
            $conversation->load('participants');

            if ($conversation->type === ConversationType::ONE_TO_ONE && $conversation->participants->count() > 2) {
                $participantNames = $conversation->participants->pluck('name')->implode(', ');

                $conversation->update([
                    'type' => ConversationType::ONE_TO_MANY,
                    'name' => $participantNames,
                ]);
            }

            broadcast(new ParticipantAdded($conversation))->toOthers();

            return $this->sendSuccess(
                ConversationParticipantResource::make($userToAdd)->resolve(),
                'Participant added successfully.',
                Response::HTTP_CREATED
            );
        } catch (Throwable $e) {
            return $this->sendError('Failed to add participant.', Response::HTTP_INTERNAL_SERVER_ERROR, [], $e);
        }
    }
}
