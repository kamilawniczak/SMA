<?php

namespace App\Http\Controllers\Api\V1\Write\Message;

use App\Enums\FileType;
use App\Enums\MessageStatus;
use App\Events\MessageSent;
use App\Http\Controllers\Api\ApiController;
use App\Http\Requests\CreateMessageRequest;
use App\Http\Resources\MessageResource;
use App\Models\Conversation;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class StoreMessageController extends ApiController
{
    public function __invoke(CreateMessageRequest $request, Conversation $conversation): JsonResponse
    {
        $this->authorize('view', $conversation);

        $validatedData = $request->validated();
        $storedFiles = [];

        try {
            DB::beginTransaction();
            $message = $conversation->messages()->create([
                'sender_id' => auth()->id(),
                'content' => $validatedData['content'] ?? '',
                'status' => MessageStatus::SENT,
                'conversation_id' => $conversation->id,
            ]);

            if ($request->hasFile('files')) {
                foreach ($request->file('files') as $file) {
                    $path = $file->store('messages');

                    $message->attachFile([
                        'name' => $file->getClientOriginalName(),
                        'path' => $path,
                        'mime' => $file->getMimeType(),
                        'size' => $file->getSize(),
                        'type' => $this->determineFileType($file->getMimeType()),
                    ]);
                }
            }
            DB::commit();

            $message->load(['sender', 'files']);
            broadcast(new MessageSent($message))->toOthers();

            return $this->sendSuccess(
                (new MessageResource($message))->resolve(),
                'Message sent successfully.',
                Response::HTTP_CREATED
            );
        } catch (Throwable $e) {
            DB::rollBack();
            foreach ($storedFiles as $path) {
                if (Storage::disk('public')->exists($path)) {
                    Storage::disk('public')->delete($path);
                }
            }

            return $this->sendError('Failed to send message.', Response::HTTP_INTERNAL_SERVER_ERROR, [], $e);
        }
    }

    private function determineFileType(string $mimeType): FileType
    {
        return match (true) {
            str_starts_with($mimeType, 'image/') => FileType::IMAGE,
            str_starts_with($mimeType, 'video/') => FileType::VIDEO,
            str_starts_with($mimeType, 'audio/') => FileType::AUDIO,
            default => FileType::DOCUMENT,
        };
    }
}
