<?php

namespace App\Http\Controllers\Api\V1\Write\Message;

use App\Events\MessageDeleted;
use App\Http\Controllers\Api\ApiController;
use App\Models\Conversation;
use App\Models\Message;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class DestroyMessageController extends ApiController
{
    public function __invoke(Request $request, Conversation $conversation, Message $message): JsonResponse
    {
        $this->authorize('delete', $message);

        try {
            DB::beginTransaction();

            $filePaths = $message->files->pluck('path')->toArray();
            $message->delete(); // Zakładając, że to Soft Delete

            foreach ($filePaths as $path) {
                if (Storage::disk('public')->exists($path)) {
                    Storage::disk('public')->delete($path);
                }
            }

            DB::commit();

            broadcast(new MessageDeleted($message->id, $conversation->id))->toOthers();

            return $this->sendSuccess(null, 'Message deleted successfully.');

        } catch (Throwable $e) {
            DB::rollBack();

            return $this->sendError(
                'Failed to delete message.',
                Response::HTTP_INTERNAL_SERVER_ERROR,
                [],
                $e
            );
        }
    }
}
