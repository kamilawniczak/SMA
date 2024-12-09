<?php

use App\Http\Controllers\ConversationController;
use App\Http\Controllers\FileController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\UserController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::fallback(function () {
    return to_route('conversations.index');
});

Route::middleware(['auth'])->group(function () {
    Route::get('users', [UserController::class, 'index'])->name('users.index');
    Route::resource('profile', ProfileController::class);
    Route::resource('conversations', ConversationController::class);

    Route::get('messages/files/{file}', FileController::class)
        ->name('messages.files.show');
});

require __DIR__.'/auth.php';
