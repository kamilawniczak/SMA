<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\ConversationResource;
use App\Models\Conversation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ConversationController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', Conversation::class);

        if ($request->has('ids_only') && $request->boolean('ids_only')) {
            $allConversationIds = Conversation::forParticipant(auth()->user())->pluck('id');

            return response()->json($allConversationIds);
        }
        $allowedFilters = ['name'];

        $paginated = Conversation::forParticipant(auth()->user())
            ->with(['lastMessage', 'creator'])
            ->filterAndSort($request, $allowedFilters)
            ->orderBy('updated_at', 'desc')
            ->paginate();


        $paginated->getCollection()->transform(fn ($conversation) => ConversationResource::make($conversation)->resolve()
        );

        return response()->json($paginated);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
