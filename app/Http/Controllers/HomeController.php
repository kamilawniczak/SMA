<?php

namespace App\Http\Controllers;

use App\Http\Resources\ConversationResource;
use App\Models\Conversation;
use Inertia\Inertia;

class HomeController extends Controller
{
    public function index()
    {
        $conversations = Conversation::forParticipant(auth()->user())
            ->get();

        return Inertia::render('Home/IndexPage', [
            'conversations' => ConversationResource::collection($conversations)->resolve(),
        ]);

    }
}
