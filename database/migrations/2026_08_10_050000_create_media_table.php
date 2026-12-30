<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('media', function (Blueprint $table) {
            $table->id();
            $table->string('title')->unique();
            $table->string('type');
            $table->string('genre');
            $table->unsignedSmallInteger('release_year');
            $table->decimal('rating', 3, 1)->default(0.0);
            $table->boolean('is_available')->default(true);
            $table->unsignedInteger('duration_minutes')->nullable();
            $table->string('resolution')->nullable();
            $table->string('category')->nullable();
            $table->unsignedInteger('total_pages')->nullable();
            $table->string('author')->nullable();
            $table->string('reading_format')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('media');
    }
};
