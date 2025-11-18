<?php

use App\Http\Controllers\Api\V1\Read\Conversation\QueryConversationParticipants;
use App\Http\Controllers\Api\V1\Read\Conversation\QueryConversations;
use App\Http\Controllers\Api\V1\Read\Conversation\QueryPossibleConversationParticipants;
use App\Http\Controllers\Api\V1\Read\Conversation\QueryUserConversationIds;
use App\Http\Controllers\Api\V1\Read\Message\QueryMessagesController;
use App\Http\Controllers\Api\V1\Read\User\QueryUsersController;
use App\Http\Controllers\Api\V1\Write\Conversation\AddParticipantController;
use App\Http\Controllers\Api\V1\Write\Conversation\BulkDeliveredController;
use App\Http\Controllers\Api\V1\Write\Conversation\BulkReadController;
use App\Http\Controllers\Api\V1\Write\Conversation\RemoveParticipantController;
use App\Http\Controllers\Api\V1\Write\Message\DestroyMessageController;
use App\Http\Controllers\Api\V1\Write\Message\StoreMessageController;
use App\Http\Controllers\Api\V1\Write\Message\UpdateMessageController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->middleware('auth:sanctum')->group(function () {
    Route::prefix('read')->group(function () {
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
        Route::prefix('users')->group(function () {
            Route::get('/', QueryUsersController::class)
                ->name('api.v1.read.users');
        });
    });
    Route::prefix('write')->group(function () {
        Route::prefix('conversations')->group(function () {
            Route::prefix('{conversation}')->group(function () {
                Route::post('/read', BulkReadController::class)->name('api.v1.write.conversations.read');
                Route::post('/delivered', BulkDeliveredController::class)->name('api.v1.write.conversations.delivered');

                Route::prefix('messages')->group(function () {
                    Route::post('/', StoreMessageController::class)->name('api.v1.write.conversations.messages.store');
                    Route::prefix('{message}')->group(function () {
                        Route::put('/', UpdateMessageController::class)->name('api.v1.write.conversations.messages.update');
                        Route::delete('/', DestroyMessageController::class)->name('api.v1.write.conversations.messages.destroy');
                    });
                });
                Route::prefix('participants')->group(function () {
                    Route::post('/', AddParticipantController::class)->name('api.v1.write.conversations.participants.store');
                    Route::delete('/{participantToRemove}', RemoveParticipantController::class)->name('api.v1.write.conversations.participants.destroy');
                });
            });
        });
    });
});
