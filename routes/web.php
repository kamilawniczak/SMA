<?php

use App\Http\Controllers\Admin\ConversationsController;
use App\Http\Controllers\Admin\FilesController;
use App\Http\Controllers\Admin\MessagesController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\ConversationController;
use App\Http\Controllers\FileController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;

Route::fallback(function () {
    return to_route('conversations.index');
});

Route::middleware(['auth'])->group(function () {
    Route::get('conversationss', [ConversationsController::class, 'index'])->name('conversationss.index');
    Route::get('files', [FilesController::class, 'index'])->name('files.index');
    Route::get('messages', [MessagesController::class, 'index'])->name('messages.index');
    
    Route::get('users', [UserController::class, 'index'])->name('users.index');
    Route::resource('profile',ProfileController::class)->only('edit', 'update');
    Route::resource('conversations', ConversationController::class);

    Route::get('messages/files/{file}', FileController::class)
        ->name('messages.files.show');
});

require __DIR__.'/auth.php';
