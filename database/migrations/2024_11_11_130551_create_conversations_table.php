<?php

use App\Models\User;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('conversations', function (Blueprint $table) {
            $table->id();
            $table->foreignIdFor(User::class, 'user_one_id')->constrained()->cascadeOnDelete();
            $table->foreignIdFor(User::class, 'user_two_id')->constrained()->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['user_one_id', 'user_two_id'], 'unique_conversation_users');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('conversations');
    }
};
