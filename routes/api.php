<?php

use App\Http\Controllers\Api\V1\MessageController;
use Illuminate\Support\Facades\Route;

Route::prefix('V1')->middleware(['auth:sanctum'])->group(function () {
    Route::apiResource('/conversations.messages', MessageController::class);
});
