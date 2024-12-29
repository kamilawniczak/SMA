<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\ConversationResource;
use App\Http\Resources\UserResource;
use App\Models\Conversation;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
     /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $allowedFilters = ['name', 'surname', 'email'];

        $paginated = User::query()
            ->filterAndSort($request, $allowedFilters)->paginate();

        $paginated->getCollection()->transform(fn ($user) => UserResource::make($user)->resolve()
        );

        return response()->json($paginated);
    }
}
