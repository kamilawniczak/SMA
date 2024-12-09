<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\File;

class FilesController extends Controller
{
    public function index(Request $request)
{
    $allowedFilters = ['name', 'type', 'mime'];
    $allowedSorts = ['id', 'name', 'type', 'size', 'created_at'];

    $files = File::query()
        ->filterAndSort($request, $allowedFilters, $allowedSorts)
        ->paginate($request->input('per_page', 10));

    return Inertia::render('Files/IndexPage', [
        'files' => $files,
    ]);
}

}
