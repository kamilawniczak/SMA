<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $allowedFilters = ['name', 'surname', 'email'];
        $users = User::query()
            ->filterAndSort($request, $allowedFilters)->paginate();


        return Inertia::render('Users/IndexPage', [
            'users' => $users,
        ]);
    }
}
