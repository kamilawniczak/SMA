<?php

use App\Http\Controllers\Admin\AdminUserController;
use App\Http\Controllers\AvatarController;
use App\Http\Controllers\ConversationController;
use App\Http\Controllers\FileController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::fallback(function () {
    return to_route('conversations.index');
});

Route::middleware(['auth'])->group(function () {
    Route::resource('users', UserController::class);
    Route::resource('conversations', ConversationController::class);

    Route::post('/conversations/{conversation}/participants', [ConversationController::class, 'addParticipant'])
        ->name('conversations.participants.store');
    Route::delete('/conversations/{conversation}/participants/{user}', [ConversationController::class, 'removeParticipant'])
        ->name('conversations.participants.destroy');

    Route::get('messages/files/{file}', FileController::class)
        ->name('messages.files.show');

    Route::get('/avatars/{type}/{id}', [AvatarController::class, 'show'])
        ->name('avatar.show');
});

Route::prefix('admin')->name('admin.')->middleware(['auth', 'admin'])->group(function () {
    Route::get('users', [AdminUserController::class, 'index'])->name('users.index');
});

Route::group(['prefix' => 'admin', 'middleware' => ['auth']], function () {
    Route::put('/users/{user}/role', [UserController::class, 'updateRole'])
        ->name('admin.users.update-role');
});

require __DIR__.'/auth.php';
