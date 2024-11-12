<?php

use App\Enums\MessageStatus;
use App\Models\User;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateMessagesTable extends Migration
{
    use SoftDeletes;

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('messages', function (Blueprint $table) {
            $table->id();
            $table->text('content')->nullable();
            $table->enum('status', MessageStatus::toArray())->default(MessageStatus::SENT);
            $table->foreignIdFor(User::class, 'sender_id')->constrained('users')->cascadeOnDelete();

            $table->unsignedBigInteger('messageable_id')->nullable();
            $table->string('messageable_type')->nullable();

            $table->softDeletes();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('messages');
    }
}
