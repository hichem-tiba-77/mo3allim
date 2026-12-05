<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // One row per AI request: model chosen by the router, tokens, latency, cost.
        Schema::create('ai_usage', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $t->string('mode', 30);
            $t->string('model', 60);
            $t->string('route_reason', 80)->nullable();
            $t->unsignedInteger('prompt_tokens')->default(0);
            $t->unsignedInteger('output_tokens')->default(0);
            $t->unsignedInteger('latency_ms')->default(0);
            $t->boolean('cached')->default(false);
            $t->decimal('cost_usd', 12, 8)->default(0);
            $t->decimal('baseline_cost_usd', 12, 8)->default(0); // same request on the big model, no cache
            $t->timestamps();
        });

        // Answer cache: same question on the same lesson = 0 tokens.
        Schema::create('ai_cache', function (Blueprint $t) {
            $t->id();
            $t->string('key', 64)->unique();
            $t->string('mode', 30);
            $t->longText('payload');
            $t->unsignedInteger('prompt_tokens')->default(0);
            $t->unsignedInteger('output_tokens')->default(0);
            $t->unsignedInteger('hits')->default(0);
            $t->timestamps();
        });

        // Adaptive engine: mastery (0..1) per student and concept/lesson.
        Schema::create('concept_mastery', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->foreignId('course_id')->nullable()->constrained()->nullOnDelete();
            $t->string('concept', 120);
            $t->float('score')->default(0.5);
            $t->unsignedInteger('evidence')->default(0);
            $t->timestamps();
            $t->index(['user_id', 'course_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('concept_mastery');
        Schema::dropIfExists('ai_cache');
        Schema::dropIfExists('ai_usage');
    }
};
