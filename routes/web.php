<?php

use App\Http\Controllers\Admin\AdminConversationController;
use App\Http\Controllers\Admin\AdminFileController;
use App\Http\Controllers\Admin\AdminMessageController;
use App\Http\Controllers\Admin\AdminUserController;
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

    Route::get('messages/files/{file}', FileController::class)
        ->name('messages.files.show');
});

Route::prefix('admin')->name('admin.')->middleware(['auth', 'admin'])->group(function () {
    Route::get('users', [AdminUserController::class, 'index'])->name('users.index');
    Route::get('conversations', [AdminConversationController::class, 'index'])->name('conversations.index');
    Route::get('files', [AdminFileController::class, 'index'])->name('files.index');
    Route::get('messages', [AdminMessageController::class, 'index'])->name('messages.index');
});

Route::group(['prefix' => 'admin', 'middleware' => ['auth', 'can:manage_users']], function () {
    Route::put('/users/{user}/role', [UserController::class, 'updateRole'])
        ->name('admin.users.update-role');
});

require __DIR__.'/auth.php';
