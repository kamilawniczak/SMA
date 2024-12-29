<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\ConversationType;
use App\Events\ConversationCreated;
use App\Http\Controllers\Controller;
use App\Http\Requests\CreateConversationRequest;
use App\Http\Resources\ConversationResource;
use App\Models\Conversation;
use DB;
use Exception;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class ConversationController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        if ($request->has('ids_only') && $request->boolean('ids_only')) {
            $allConversationIds = Conversation::forParticipant(auth()->user())->pluck('id');

            return response()->json($allConversationIds);
        }

        $paginated = Conversation::forParticipant(auth()->user())
            ->with(['lastMessage', 'creator'])
            ->filterAndSort($request, ['name'])
            ->orderBy('updated_at', 'desc')
            ->paginate();

        $paginated->getCollection()->transform(fn ($conversation) => ConversationResource::make($conversation)->resolve()
        );

        return response()->json($paginated);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(CreateConversationRequest $request): JsonResponse
    {
        try {
            $validatedData = $request->validated();
    
            $conversation = DB::transaction(function () use ($validatedData) {
                $conversation = Conversation::create([
                    'type' => ConversationType::ONE_TO_ONE
                ]);
    
                $conversation->participants()->attach([
                    auth()->id(),
                    $validatedData->user_id
                ]);
    
                return $conversation;
            });
    
            broadcast(new ConversationCreated($conversation))->toOthers();
    
            return response()->json([
                'conversation' => ConversationResource::make($conversation),
                'message' => 'Conversation created successfully'
            ]);
    
        } catch (QueryException $e) {
            return response()->json([
                'message' => 'Database error occurred',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        } catch (Exception $e) {
            return response()->json([
                'message' => 'An unexpected error occurred',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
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
