<?php

namespace App\Http\Controllers;

use App\Models\Conversation;
use App\Models\User;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\Storage;

class AvatarController extends Controller
{
    public function show(string $type, int $id)
    {
        try {
            $model = $this->getModelInstance($type, $id);
        } catch (ModelNotFoundException $e) {
            abort(404, 'Resource not found.');
        }

        if (! $model->avatar || ! Storage::disk('public')->exists($model->avatar)) {
            $defaultAvatarUrl = $this->getDefaultAvatarUrl($model);

            return redirect()->away($defaultAvatarUrl);
        }

        if (method_exists(Storage::disk('public'), 'response')) {
            return Storage::disk('public')->response($model->avatar);
        }

        $file = Storage::disk('public')->get($model->avatar);
        $mime = Storage::disk('public')->mimeType($model->avatar);

        return response($file, 200)->header('Content-Type', $mime);
    }

    protected function getModelInstance(string $type, int $id)
    {
        return match ($type) {
            'user' => User::findOrFail($id),
            'conversation' => Conversation::findOrFail($id),
            default => throw new ModelNotFoundException("Unsupported model type: {$type}"),
        };
    }

    protected function getDefaultAvatarUrl($model): string
    {
        $fullName = 'Group';

        if ($model instanceof User) {
            $first = trim((string) ($model->name ?? ''));
            $last = trim((string) ($model->surname ?? ''));
            $fullName = trim($first.' '.$last);

            if ($fullName === '') {
                $fullName = $model->email ?? 'User';
            }
        } else {
            $fullName = trim((string) ($model->name ?? ''));

            if ($fullName === '' && method_exists($model, 'participants')) {
                $names = $model->participants()
                    ->limit(2)
                    ->get()
                    ->map(function ($u) {
                        $first = trim((string) ($u->name ?? ''));
                        $last = trim((string) ($u->surname ?? ''));

                        return trim($first.' '.$last);
                    })
                    ->filter()
                    ->values()
                    ->all();

                $fullName = $names ? implode(', ', $names) : 'Group';
            }
        }

        return 'https://ui-avatars.com/api/?name='.urlencode($fullName).'&color=7F9CF5&background=EBF4FF&rounded=true';
    }
}
