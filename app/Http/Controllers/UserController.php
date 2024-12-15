<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $allowedFilters = ['name', 'surname', 'email'];

        $paginated = User::query()
            ->filterAndSort($request, $allowedFilters)->paginate();

        $paginated->getCollection()->transform(fn ($user) => UserResource::make($user)->resolve()
        );

        return Inertia::render('Users/IndexPage', [
            'users' => $paginated,
        ]);
    }
}
