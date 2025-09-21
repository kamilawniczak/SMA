<?php

use App\Http\Controllers\Api\V1\ConversationController;
use App\Http\Controllers\Api\V1\MessageController;
use App\Http\Controllers\Api\V1\MessageStatus\BulkReadConversationController;
use App\Http\Controllers\Api\V1\MessageStatus\MarkDeliveredController;
use App\Http\Controllers\Api\V1\MessageStatus\MarkReadController;
use App\Http\Controllers\Api\V1\UserController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->name('api.')->middleware(['auth:sanctum'])->group(function () {
    Route::apiResource('conversations.messages', MessageController::class);
    Route::apiResource('conversations', ConversationController::class);
    Route::apiResource('users', UserController::class);

    Route::patch('/messages/{message}/delivered', MarkDeliveredController::class)->name('messages.delivered');
    Route::patch('/messages/{message}/read', MarkReadController::class)->name('messages.read');
    Route::patch('/conversations/{conversation}/messages/read', BulkReadConversationController::class)->name('conversations.messages.read.bulk');
});
