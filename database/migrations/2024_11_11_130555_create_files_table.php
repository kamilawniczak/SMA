<?php

use App\Enums\FileType;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateFilesTable extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('files', function (Blueprint $table) {
            $table->id();
            $table->string('name',255);              
            $table->string('path', 1024);
            $table->string('size', 255);
            $table->string('mime', 255);
            $table->enum('type',FileType::toArray());     
            $table->unsignedBigInteger('fileable_id');
            $table->string('fileable_type');
            $table->timestamps();


            $table->index(['fileable_id', 'fileable_type']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('files');
    }
}
