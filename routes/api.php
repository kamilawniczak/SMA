<?php

use App\Http\Controllers\Api\V1\ConversationController;
use App\Http\Controllers\Api\V1\MessageController;
use App\Http\Controllers\Api\V1\MessageStatus\BulkReadConversationController;
use App\Http\Controllers\Api\V1\MessageStatus\MarkDeliveredController;
use App\Http\Controllers\Api\V1\UserController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->name('api.')->middleware(['auth:sanctum'])->group(function () {
    Route::apiResource('conversations.messages', MessageController::class);
    Route::apiResource('conversations', ConversationController::class);
    Route::apiResource('users', UserController::class);
    Route::get('conversations/{conversation}/participants', [ConversationController::class, 'getParticipants'])->name('conversations.participants.index');
    Route::get('conversations/{conversation}/possible-participants', [ConversationController::class, 'possibleParticipants'])->name('conversations.possible-participants');

    Route::post('/conversations/{conversation}/read', BulkReadConversationController::class)->name('conversations.read');
    Route::patch('/messages/{message}/delivered', MarkDeliveredController::class)
        ->name('messages.delivered');
});
