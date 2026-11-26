<?php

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
        Schema::create('media', function (Blueprint $table) {
            $table->id();
            $table->string('title')->unique();
            $table->string('type'); // 'Video Streaming' atau 'Digital Reading'
            $table->string('genre');
            $table->unsignedSmallInteger('release_year');
            $table->decimal('rating', 3, 1)->default(0.0);
            $table->boolean('is_available')->default(true);

            // Properti spesifik untuk Video Streaming
            $table->unsignedInteger('duration_minutes')->nullable();
            $table->string('resolution')->nullable(); // contoh: "1080p Full HD", "4K Ultra HD"
            $table->string('category')->nullable(); // contoh: "Anime Series", "Anime Special", "Movie"

            // Properti spesifik untuk Digital Reading
            $table->unsignedInteger('total_pages')->nullable();
            $table->string('author')->nullable();
            $table->string('reading_format')->nullable(); // contoh: "Manga", "Light Novel", "Comic"

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('media');
    }
};
