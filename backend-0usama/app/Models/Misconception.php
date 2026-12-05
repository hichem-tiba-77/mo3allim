<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Misconception extends Model
{
    protected $guarded = [];

    protected $casts = ['next_review_at' => 'datetime', 'resolved_at' => 'datetime'];

    public function course()
    {
        return $this->belongsTo(Course::class);
    }

    /** Record (or reinforce) a confusion for a student. */
    public static function remember(int $userId, ?int $courseId, string $concept, ?string $note, string $source): void
    {
        $concept = trim(mb_substr($concept, 0, 120));
        if ($concept === '') {
            return;
        }
        \App\AI\Mastery::bump($userId, $courseId, $concept, -0.25);
        $m = self::where('user_id', $userId)->whereRaw('LOWER(concept) = ?', [mb_strtolower($concept)])->first();
        if ($m) {
            $m->update([
                'times_seen' => $m->times_seen + 1, 'streak' => 0, 'resolved_at' => null,
                'next_review_at' => now(), 'note' => $note ?: $m->note,
            ]);
        } else {
            self::create([
                'user_id' => $userId, 'course_id' => $courseId, 'concept' => $concept,
                'note' => $note, 'source' => $source, 'next_review_at' => now(),
            ]);
        }
    }

    /** Short lines injected into prompts as "student memory". */
    public static function memoryFor(?int $userId): array
    {
        if (! $userId) {
            return [];
        }

        return self::where('user_id', $userId)->whereNull('resolved_at')
            ->orderByDesc('times_seen')->latest()->limit(5)->get()
            ->map(fn ($m) => $m->concept.($m->note ? " ({$m->note})" : ''))->all();
    }
}
