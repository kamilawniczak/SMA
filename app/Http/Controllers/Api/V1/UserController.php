<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\ConversationType;
use App\Events\ConversationCreated;
use App\Http\Controllers\Controller;
use App\Http\Resources\ConversationResource;
use App\Http\Resources\UserResource;
use App\Models\Conversation;
use App\Models\User;
use DB;
use Exception;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $currentUser = auth()->user();
            $allowedFilters = ['name', 'surname', 'email'];
    
            $query = User::query()
                ->whereNot('id', $currentUser->id)
                ->whereDoesntHave('conversations', fn ($q) => $q
                    ->where('type', ConversationType::ONE_TO_ONE)
                    ->whereHas('participants', fn ($q) => $q->where('user_id', $currentUser->id))
                )
                ->filterAndSort($request, $allowedFilters);
    
            $paginated = $query->paginate();
    
            $paginated->getCollection()->transform(
                fn ($user) => UserResource::make($user)->resolve()
            );
    
            return response()->json($paginated);
            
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
}
