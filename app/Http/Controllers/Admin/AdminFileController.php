<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\File;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminFileController extends Controller
{
    public function index(Request $request)
    {
        $allowedFilters = ['name', 'type', 'mime'];
        $allowedSorts = ['id', 'name', 'type', 'size', 'created_at'];

        $files = File::query()
            ->filterAndSort($request, $allowedFilters, $allowedSorts)
            ->paginate($request->input('per_page', 10));

        return Inertia::render('Admin/Files/IndexPage', [
            'files' => $files,
        ]);
    }
}
