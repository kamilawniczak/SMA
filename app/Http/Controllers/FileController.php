<?php

namespace App\Http\Controllers;

use App\Models\File;
use App\Models\Message;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class FileController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(Request $request, File $file)
    {
        $message = $file->fileable;
        $conversation = $message->conversation;
        $path = $file->path;

        if (! $message || ! $message instanceof Message || ! $conversation) {
            abort(404, 'File not found');
        }

        $this->authorize('view', $conversation);

        if (! Storage::disk('local')->exists($path)) {
            abort(404, 'File not found');
        }

        return Storage::disk('local')->download($path, $file->name);
    }
}
