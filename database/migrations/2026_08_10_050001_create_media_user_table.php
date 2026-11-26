<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Pivot table untuk relasi many-to-many antara User (Pengguna) dan Media (Koleksi Media).
     */
    public function up(): void
    {
        Schema::create('media_user', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('media_id')->constrained('media')->cascadeOnDelete();
            $table->string('status')->default('Saved'); // Status di koleksi: Saved, Watching, Completed
            $table->text('notes')->nullable();
            $table->timestamps();

            // Mencegah duplikasi: satu media hanya dapat ditambahkan sekali ke koleksi pengguna yang sama
            $table->unique(['user_id', 'media_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('media_user');
    }
};
