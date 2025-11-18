<?php

namespace App\Http\Controllers\Api\V1\Write\Conversation;

use App\Enums\ConversationType;
use App\Events\ParticipantRemoved;
use App\Http\Controllers\Api\ApiController;
use App\Models\Conversation;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class RemoveParticipantController extends ApiController
{
    public function __invoke(Request $request, Conversation $conversation, User $participantToRemove): JsonResponse
    {
        $this->authorize('removeParticipant', [$conversation, $participantToRemove]);

        try {
            $conversation->participants()->detach($participantToRemove->id);
            $conversation->load('participants');

            if ($conversation->type === ConversationType::ONE_TO_MANY && $conversation->participants->count() <= 2) {
                $conversation->update([
                    'type' => ConversationType::ONE_TO_ONE,
                    'name' => null,
                ]);
            }

            broadcast(new ParticipantRemoved($conversation))->toOthers();

            return $this->sendSuccess(null, 'Participant removed successfully.');

        } catch (Throwable $e) {
            return $this->sendError('Failed to remove participant.', Response::HTTP_INTERNAL_SERVER_ERROR, [], $e);
        }
    }
}
