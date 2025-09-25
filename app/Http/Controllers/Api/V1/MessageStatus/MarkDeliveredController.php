<?php

namespace App\Http\Controllers\Api\V1\MessageStatus;

use App\Http\Controllers\Controller;
use App\Models\Message;
use Illuminate\Http\Request;

class MarkDeliveredController extends Controller
{
    public function __invoke(Request $request, Message $message)
    {
        $this->authorize('markAsDelivered', $message);
        $changed = $message->markAsDelivered();

        return response()->json([
            'id' => $message->id,
            'status' => $message->status,
            'updated' => $changed,
        ]);
    }
}
