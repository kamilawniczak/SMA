<?php

use App\Http\Controllers\Api\V1\MessageController;
use App\Http\Controllers\Api\V1\MessageStatus\BulkReadConversationController;
use App\Http\Controllers\Api\V1\MessageStatus\MarkDeliveredController;
use App\Http\Controllers\Api\V1\Read\Conversation\QueryConversationParticipants;
use App\Http\Controllers\Api\V1\Read\Conversation\QueryConversations;
use App\Http\Controllers\Api\V1\Read\Conversation\QueryPossibleConversationParticipants;
use App\Http\Controllers\Api\V1\Read\Conversation\QueryUserConversationIds;
use App\Http\Controllers\Api\V1\Read\Message\QueryMessagesController;
use App\Http\Controllers\Api\V1\Write\Message\DestroyMessageController;
use App\Http\Controllers\Api\V1\Write\Message\StoreMessageController;
use App\Http\Controllers\Api\V1\Write\Message\UpdateMessageController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->name('api.')->middleware(['auth:sanctum'])->group(function () {
    Route::apiResource('conversations.messages', MessageController::class);
});

Route::prefix('v1')->group(function () {
    Route::prefix('read')->middleware(['auth:sanctum'])->group(function () {
        Route::prefix('conversations')->group(function () {
            Route::get('/', QueryConversations::class)->name('api.v1.read.conversations');
            Route::get('/all-ids', QueryUserConversationIds::class)->name('api.v1.read.conversations.ids');

            Route::prefix('{conversation}')->group(function () {
                Route::get('/participants', QueryConversationParticipants::class)
                    ->name('api.v1.read.conversations.participants');
                Route::get('/possible-participants', QueryPossibleConversationParticipants::class)
                    ->name('api.v1.read.conversations.possible-participants');
                Route::get('/messages', QueryMessagesController::class)->name('api.v1.read.conversations.messages.index');
            });
        });
    });
    Route::prefix('write')->group(function () {
        Route::prefix('conversations')->group(function () {

            Route::prefix('{conversation}')->group(function () {
                Route::post('/read', BulkReadConversationController::class)->name('api.v1.write.conversations.read');

                Route::prefix('messages')->group(function () {
                    Route::post('/', StoreMessageController::class)->name('api.v1.write.conversations.messages.store');
                    Route::patch('/delivered', MarkDeliveredController::class)->name('api.v1.write.messages.delivered');
                    Route::patch('/{message}', UpdateMessageController::class)->name('api.v1.write.conversations.messages.update');
                    Route::delete('/{message}', DestroyMessageController::class)->name('api.v1.write.conversations.messages.destroy');

                });
            });
        });
    });
});
