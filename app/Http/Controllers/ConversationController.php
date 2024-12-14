<?php

namespace App\Http\Controllers;

use App\Models\Conversation;
use Illuminate\Http\Request;
use Inertia\Inertia;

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
}
