<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Per-student memory of confusions (from quizzes and teach-back), reviewed with spaced repetition. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('misconceptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('course_id')->nullable()->constrained()->nullOnDelete();
            $table->string('concept');
            $table->text('note')->nullable();
            $table->string('source')->default('quiz'); // quiz | teachback
            $table->unsignedInteger('times_seen')->default(1);
            $table->unsignedInteger('streak')->default(0); // correct reviews in a row
            $table->timestamp('next_review_at')->nullable();
            $table->timestamp('resolved_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('misconceptions');
    }
};
