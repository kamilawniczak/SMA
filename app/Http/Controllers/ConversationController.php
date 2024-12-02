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

        
        $conversations = Conversation::forParticipant(auth()->user())
            ->get();

        return Inertia::render('Conversation/ShowPage', [
            'conversations' => ConversationResource::collection($conversations)->resolve(),
        ]);
    }
}
