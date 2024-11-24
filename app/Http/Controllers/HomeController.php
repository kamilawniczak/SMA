<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class HomeController extends Controller
{
    public function index()
    {

        return Inertia::render('Home/IndexPage');
    }

    public function show(Request $request, User $home)
    {
        dd($home);

        if ($user) {
            return Inertia::render('Home/ShowPage', ['user' => $user]);
        } else {
            return redirect()->back()->withErrors(['Użytkownik nie został znaleziony.']);
        }
    }
}
