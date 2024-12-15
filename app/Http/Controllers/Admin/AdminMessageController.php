<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Message;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminMessageController extends Controller
{
    public function index(Request $request)
    {
        $allowedFilters = ['content', 'status'];
        $allowedSorts = ['id', 'content', 'status', 'sender_id', 'created_at'];

        $messages = Message::query()
            ->filterAndSort($request, $allowedFilters, $allowedSorts)
            ->paginate($request->input('per_page', 10));

        return Inertia::render('Admin/Messages/IndexPage', [
            'messages' => $messages,
        ]);
    }
}
