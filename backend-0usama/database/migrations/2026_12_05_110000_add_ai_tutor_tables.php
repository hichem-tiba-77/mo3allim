<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * AI tutor: lesson text per video (tutor context), course track/language/exercise,
 * saved roadmap, QCM questions, and tutor question log ("where students get stuck").
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('course_videos', function (Blueprint $table) {
            $table->text('content')->nullable(); // lesson text / transcript, sent to the AI tutor
        });

        Schema::table('courses', function (Blueprint $table) {
            $table->string('track')->nullable();          // Web, Backend, DevOps, Cybersecurity, Data/AI, Networking
            $table->string('language')->default('fr');    // fr | en | darija
            $table->text('exercise')->nullable();         // code exercise statement for the AI checker
        });

        Schema::table('users', function (Blueprint $table) {
            $table->json('roadmap')->nullable();
        });

        Schema::create('quiz_questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('course_id')->constrained()->cascadeOnDelete();
            $table->text('question');
            $table->json('options');
            $table->unsignedTinyInteger('correct_index');
            $table->text('explanation')->nullable();
            $table->timestamps();
        });

        Schema::create('tutor_questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('course_id')->constrained()->cascadeOnDelete();
            $table->string('section_title')->nullable();
            $table->text('question');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tutor_questions');
        Schema::dropIfExists('quiz_questions');
        Schema::table('users', fn (Blueprint $t) => $t->dropColumn('roadmap'));
        Schema::table('courses', fn (Blueprint $t) => $t->dropColumn(['track', 'language', 'exercise']));
        Schema::table('course_videos', fn (Blueprint $t) => $t->dropColumn('content'));
    }
};
