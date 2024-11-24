<?php

namespace App\Http\Controllers;

use App\Http\Resources\ConversationResource;
use App\Models\Conversation;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ConversationController extends Controller
{
    public function show(Request $request, Conversation $conversation)
    {
        $this->authorize('view', $conversation);

        $conversation->load([
            'userOne',
            'userTwo',
            'messages.sender',
            'messages.files',
        ]);

        $conversationResource = ConversationResource::make($conversation)->resolve();

        return Inertia::render('Conversation/ShowPage', [
            'conversation' => $conversationResource]);
    }
}
