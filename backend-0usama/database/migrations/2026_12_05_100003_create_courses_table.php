<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('courses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('teacher_id')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->string('slug')->unique();
            $table->string('subtitle')->nullable();
            $table->text('description');
            $table->string('track_number', 10)->nullable();
            $table->string('level')->default('intermediate');
            $table->unsignedInteger('duration_weeks')->default(6);
            $table->unsignedInteger('max_seats')->default(12);
            $table->unsignedInteger('price')->default(240);
            $table->json('tags')->nullable();
            $table->json('prerequisites')->nullable();
            $table->boolean('is_published')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('courses');
    }
};
