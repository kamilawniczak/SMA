<?php

namespace App\Http\Controllers;

use App\Http\Resources\ConversationResource;
use App\Models\Conversation;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Inertia\Inertia;

class ConversationController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            function (Request $request, Closure $next) {

                $conversations = Conversation::forParticipant(auth()->user())->get();

                Inertia::share([
                    'conversations' => ConversationResource::collection($conversations)->resolve(),
                ]);

                return $next($request);
            },
        ];
    }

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
