<?php

namespace App\Http\Controllers\Api\V1\Write\Message;

use App\Enums\FileType;
use App\Events\MessageUpdated;
use App\Http\Controllers\Api\ApiController;
use App\Http\Requests\UpdateMessageRequest;
use App\Http\Resources\MessageResource;
use App\Models\Conversation;
use App\Models\Message;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Storage;
use Symfony\Component\HttpFoundation\Response;

class UpdateMessageController extends ApiController
{
    public function __invoke(UpdateMessageRequest $request, Conversation $conversation, Message $message): JsonResponse
    {
        $this->authorize('update', $message);

        $validatedData = $request->validated();

        try {
            DB::beginTransaction();

            $message->update([
                'content' => $validatedData['content'],
            ]);

            if ($message->hasFiles()) {
                foreach ($message->files as $file) {
                    Storage::delete($file->path);
                    $file->delete();
                }
            }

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

            $message = $message->fresh();

            broadcast(new MessageUpdated($message))->toOthers();

            return $this->sendSuccess(
                MessageResource::make($message)->resolve(),
                'Message updated successfully.'
            );

        } catch (Exception $e) {
            DB::rollBack();

            return $this->sendError(
                'Failed to update message.',
                Response::HTTP_INTERNAL_SERVER_ERROR,
                [],
                $e
            );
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
