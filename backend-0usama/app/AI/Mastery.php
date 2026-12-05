<?php

namespace App\AI;

use Illuminate\Support\Facades\DB;

/**
 * Adaptive teaching engine: a mastery score (0..1) per student and concept/lesson,
 * updated by every learning signal (quiz, teach-back, review, stuck detection, questions).
 */
class Mastery
{
    public static function bump(?int $userId, ?int $courseId, ?string $concept, float $delta): void
    {
        $concept = trim(mb_substr((string) $concept, 0, 120));
        if (! $userId || $concept === '') {
            return;
        }
        $row = DB::table('concept_mastery')->where('user_id', $userId)
            ->whereRaw('LOWER(concept) = ?', [mb_strtolower($concept)])->first();
        if ($row) {
            DB::table('concept_mastery')->where('id', $row->id)->update([
                'score' => max(0, min(1, $row->score + $delta)),
                'evidence' => $row->evidence + 1,
                'course_id' => $row->course_id ?? $courseId,
                'updated_at' => now(),
            ]);
        } else {
            DB::table('concept_mastery')->insert([
                'user_id' => $userId, 'course_id' => $courseId, 'concept' => $concept,
                'score' => max(0, min(1, 0.5 + $delta)), 'evidence' => 1,
                'created_at' => now(), 'updated_at' => now(),
            ]);
        }
    }

    /** Pull the score towards a target (e.g. a teach-back score). */
    public static function blend(?int $userId, ?int $courseId, ?string $concept, float $target): void
    {
        $row = $userId ? DB::table('concept_mastery')->where('user_id', $userId)
            ->whereRaw('LOWER(concept) = ?', [mb_strtolower(trim((string) $concept))])->first() : null;
        $current = $row->score ?? 0.5;
        self::bump($userId, $courseId, $concept, ($target - $current) * 0.6);
    }

    public static function forUser(int $userId, ?int $courseId = null): array
    {
        return DB::table('concept_mastery')->where('user_id', $userId)
            ->when($courseId, fn ($q) => $q->where('course_id', $courseId))
            ->orderBy('score')->get(['concept', 'score', 'evidence', 'course_id', 'updated_at'])
            ->map(fn ($r) => [
                'concept' => $r->concept, 'score' => round((float) $r->score, 2), 'evidence' => $r->evidence,
                'level' => $r->score < 0.45 ? 'weak' : ($r->score < 0.75 ? 'learning' : 'mastered'),
                'course_id' => $r->course_id,
            ])->all();
    }

    /**
     * Prompt block telling the model HOW to teach this student right now.
     * Returns [promptText, tags[]] so the UI can show what was adapted.
     */
    public static function directive(?int $userId, ?int $courseId, ?string $lesson, string $message, array $history): array
    {
        $lines = [];
        $tags = [];
        $items = $userId ? self::forUser($userId, $courseId) : [];
        $weak = array_column(array_filter($items, fn ($i) => $i['level'] === 'weak'), 'concept');
        $strong = array_column(array_filter($items, fn ($i) => $i['level'] === 'mastered'), 'concept');

        $lessonScore = null;
        foreach ($items as $i) {
            if ($lesson && mb_strtolower($i['concept']) === mb_strtolower($lesson)) {
                $lessonScore = $i['score'];
            }
        }
        if ($lessonScore !== null && $lessonScore < 0.45) {
            $lines[] = "- This student is STRUGGLING with the current lesson (mastery {$lessonScore}). Beginner mode: start with a real-life analogy, then 2-3 very short steps, no jargon without a definition.";
            $tags[] = 'beginner mode';
        } elseif ($lessonScore !== null && $lessonScore >= 0.75) {
            $lines[] = "- This student already masters the current lesson (mastery {$lessonScore}). Be concise and more technical; skip the basics.";
            $tags[] = 'advanced mode';
        }
        if ($weak) {
            $lines[] = '- Weak concepts (re-explain gently if related): '.implode(', ', array_slice($weak, 0, 4)).'.';
        }
        if ($strong) {
            $lines[] = '- Mastered concepts (use them as bridges for analogies): '.implode(', ', array_slice($strong, 0, 4)).'.';
        }

        $lastModel = collect($history)->where('role', 'model')->last();
        if ($lastModel && preg_match("/(don'?t|do not|still) (understand|get it)|not clear|confus|lost|pas compris|comprends pas|mafhamt|ma fhemt|ma fhamtch/iu", $message)) {
            $lines[] = '- The previous explanation did NOT work. Switch strategy completely: if you used technical words, use an everyday analogy; if you used an analogy, show a tiny concrete command/code example. Make it shorter than before.';
            $tags[] = 'strategy switch';
        }

        if (! $lines) {
            return ['', []];
        }

        return ["\n\nADAPTIVE TEACHING (from this student's learning data):\n".implode("\n", $lines), $tags];
    }
}
