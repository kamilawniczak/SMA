<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\FileType;
use App\Enums\MessageStatus;
use App\Events\MessageDeleted;
use App\Events\MessageSent;
use App\Events\MessageUpdated;
use App\Http\Controllers\Controller;
use App\Http\Requests\CreateMessageRequest;
use App\Http\Requests\UpdateMessageRequest;
use App\Http\Resources\MessageResource;
use App\Models\Conversation;
use App\Models\Message;
use DB;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Storage;

class MessageController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request, Conversation $conversation): JsonResponse
    {
        $this->authorize('view', $conversation);

        $query = $conversation->messages();
        $limit = 15;

        if ($request->has('newer_id')) {
            $query->where('id', '>', $request->newer_id)->oldest();
        } elseif ($request->has('older_id')) {
            $query->where('id', '<', $request->older_id)->latest();
        } else {
            $query->latest();
        }

        $messages = $query->limit($limit)->get();
        $direction = $request->newer_id ? 'newer' : 'older';

        $reachedOldest = $request->older_id && $messages->count() < $limit;
        $reachedNewest = $request->newer_id && $messages->count() < $limit;

        return response()->json([
            'data' => MessageResource::collection($messages)->resolve(),
            'direction' => $direction,
            'meta' => [
                'reached_oldest' => $reachedOldest,
                'reached_newest' => $reachedNewest,
            ],
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(CreateMessageRequest $request, Conversation $conversation): JsonResponse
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

            broadcast(new MessageSent($message))->toOthers();

            return response()->json(MessageResource::make($message)->resolve(), 201);

        } catch (Exception $e) {
            DB::rollBack();

            foreach ($storedFiles as $path) {
                if (Storage::disk('local')->exists($path)) {
                    Storage::disk('local')->delete($path);
                }
            }

            return response()->json(['message' => 'An error occurred while sending the message. Please try again.'], 500);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateMessageRequest $request, Conversation $conversation, Message $message): JsonResponse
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

            return response()->json(MessageResource::make($message)->resolve(), 200);

        } catch (Exception $e) {
            DB::rollBack();

            return response()->json(['message' => 'Failed to update message'], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Conversation $conversation, Message $message): JsonResponse
    {
        $this->authorize('delete', $message);

        try {
            DB::beginTransaction();

            $filePaths = $message->files->pluck('path')->toArray();

            $message->delete();

            foreach ($filePaths as $path) {
                if (Storage::disk('local')->exists($path)) {
                    Storage::disk('local')->delete($path);
                }
            }

            DB::commit();

            broadcast(new MessageDeleted($message->id, $conversation->id))->toOthers();

            return response()->json(['message' => 'Message deleted'], 200);

        } catch (Exception $e) {
            DB::rollBack();

            return response()->json(['message' => 'Failed to delete message'], 500);
        }
    }

    private function determineFileType(string $mimeType): FileType
    {
        if (str_starts_with($mimeType, 'image/')) {
            return FileType::IMAGE;
        }
        if (str_starts_with($mimeType, 'video/')) {
            return FileType::VIDEO;
        }
        if (str_starts_with($mimeType, 'audio/')) {
            return FileType::AUDIO;
        }

        return FileType::DOCUMENT;
    }
}
