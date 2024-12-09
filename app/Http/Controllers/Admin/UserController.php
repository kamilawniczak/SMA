<?php

namespace App\Http\Controllers\Admin;

use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Http\Controllers\Controller;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $allowedFilters = ['name', 'surname', 'email'];
        $allowedSorts = ['id', 'name', 'surname', 'email', 'phone', 'role', 'created_at'];
        $users = User::query()
            ->filterAndSort($request, $allowedFilters, $allowedSorts)
            ->paginate($request->input('per_page', 10));

        return Inertia::render('Users/IndexPage', [
            'users' => $users,
        ]);
    }
}
