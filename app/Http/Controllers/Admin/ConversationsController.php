<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Conversation;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ConversationsController extends Controller
{
    public function index(Request $request)
    {
        $allowedFilters = ['name', 'type'];
        $allowedSorts = ['id', 'name', 'type', 'created_at'];
    
        $conversations = Conversation::query()
            ->filterAndSort($request, $allowedFilters, $allowedSorts)
            ->paginate($request->input('per_page', 10));

            // dd($conversations);
    
        return Inertia::render('Conversations/IndexPage', [
            'conversations' => $conversations,
        ]);
    }
    
}
