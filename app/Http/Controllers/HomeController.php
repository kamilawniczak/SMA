<?php

namespace App\Http\Controllers;

use App\Http\Resources\ConversationResource;
use App\Http\Resources\GroupResource;
use App\Models\Conversation;
use App\Models\Group;
use Inertia\Inertia;

class HomeController extends Controller
{
    public function index()
    {
        $conversations = Conversation::with(['userOne', 'userTwo'])
            ->forParticipant(auth()->user())
            ->get();

        $groups = Group::forParticipant(auth()->user())->get();

        return Inertia::render('Home/IndexPage', [
            'conversations' => ConversationResource::collection($conversations)->resolve(),
            'groups' => GroupResource::collection($groups)->resolve(),
        ]);

    }
}
