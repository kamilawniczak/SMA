<?php

use App\Http\Controllers\Api\V1\MessageController;
use App\Http\Controllers\Api\V1\MessageStatus\BulkReadConversationController;
use App\Http\Controllers\Api\V1\MessageStatus\MarkDeliveredController;
use App\Http\Controllers\Api\V1\Read\Conversation\QueryConversationParticipants;
use App\Http\Controllers\Api\V1\Read\Conversation\QueryConversations;
use App\Http\Controllers\Api\V1\Read\Conversation\QueryPossibleConversationParticipants;
use App\Http\Controllers\Api\V1\Read\Conversation\QueryUserConversationIds;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->name('api.')->middleware(['auth:sanctum'])->group(function () {
    Route::apiResource('conversations.messages', MessageController::class);
});

Route::prefix('v1')->group(function () {
    Route::prefix('read')->middleware(['auth:sanctum'])->group(function () {
        Route::get('/conversations/all-ids', QueryUserConversationIds::class)->name('api.v1.read.conversations.ids');
        Route::get('/conversations', QueryConversations::class)->name('api.v1.read.conversations');
        Route::get('/conversations/{conversation}/participants', QueryConversationParticipants::class)
            ->name('api.v1.read.conversations.participants');
        Route::get('/conversations/{conversation}/possible-participants', QueryPossibleConversationParticipants::class)
            ->name('api.v1.read.conversations.possible-participants');
    });
    Route::prefix('write')->group(function () {
        Route::post('/conversations/{conversation}/read', BulkReadConversationController::class)->name('api.v1.write.conversations.read');
        Route::patch('/messages/{message}/delivered', MarkDeliveredController::class)
            ->name('api.v1.write.messages.delivered');
    });
});
