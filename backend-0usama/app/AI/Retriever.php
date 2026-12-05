<?php

namespace App\AI;

use App\Models\CourseVideo;

/**
 * Lightweight RAG: lessons are split into chunks and ranked with TF-IDF keyword scoring
 * (no embeddings needed, runs in PHP in a few ms). Only the top chunks go to the model.
 */
class Retriever
{
    private const STOP = ['the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'her', 'was', 'one', 'our', 'out', 'has', 'his', 'how', 'its', 'may', 'new', 'now', 'see', 'two', 'who', 'did', 'yes', 'what', 'when', 'where', 'which', 'with', 'this', 'that', 'from', 'they', 'will', 'would', 'there', 'their', 'have', 'been', 'into', 'your', 'does', 'about', 'than', 'then', 'them', 'these', 'some', 'like', 'just', 'also', 'more', 'only', 'other', 'such', 'each', 'les', 'des', 'une', 'est', 'pour', 'dans', 'que', 'qui', 'pas', 'sur', 'avec', 'wach', 'kifach', 'mean', 'means', 'explain', 'please', 'tell'];

    /**
     * @return array<int, array{video_id:int, course_id:int, course_title:string, lesson:string, text:string, score:float}>
     */
    public static function search(string $query, ?int $courseId = null, ?int $currentVideoId = null, int $k = 3): array
    {
        $videos = CourseVideo::with('course:id,title')
            ->when($courseId, fn ($q) => $q->where('course_id', $courseId))
            ->get(['id', 'course_id', 'title', 'content', 'description']);

        $chunks = [];
        foreach ($videos as $v) {
            foreach (self::chunk((string) ($v->content ?: $v->description)) as $text) {
                $chunks[] = [
                    'video_id' => $v->id, 'course_id' => $v->course_id,
                    'course_title' => $v->course?->title ?? '', 'lesson' => $v->title,
                    'text' => $text, 'terms' => self::terms($v->title.' '.$text),
                ];
            }
        }
        if (! $chunks) {
            return [];
        }

        $q = array_unique(self::terms($query));
        $n = count($chunks);
        $df = [];
        foreach ($chunks as $c) {
            foreach (array_unique($c['terms']) as $t) {
                $df[$t] = ($df[$t] ?? 0) + 1;
            }
        }
        foreach ($chunks as &$c) {
            $tf = array_count_values($c['terms']);
            $s = 0.0;
            foreach ($q as $t) {
                if (isset($tf[$t])) {
                    $s += (1 + log($tf[$t])) * log(1 + $n / $df[$t]);
                }
            }
            if ($currentVideoId && $c['video_id'] === $currentVideoId) {
                $s = $s * 1.3 + 0.4; // prefer the lesson the student is watching
            }
            $c['score'] = round($s, 3);
            unset($c['terms']);
        }
        unset($c);

        usort($chunks, fn ($a, $b) => $b['score'] <=> $a['score']);

        return array_slice($chunks, 0, $k);
    }

    /** ~3 sentences per chunk. */
    private static function chunk(string $text): array
    {
        $sentences = preg_split('/(?<=[.!?])\s+(?=[A-Z0-9"])/u', trim($text)) ?: [];

        return array_values(array_filter(array_map(
            fn ($group) => implode(' ', $group),
            array_chunk($sentences, 3)
        )));
    }

    private static function terms(string $text): array
    {
        preg_match_all('/[\p{L}\p{N}][\p{L}\p{N}\-]{2,}/u', mb_strtolower($text), $m);

        return array_values(array_filter($m[0], fn ($w) => ! in_array($w, self::STOP, true)));
    }

    /** Prompt block with numbered sources. */
    public static function format(array $chunks): string
    {
        return implode("\n\n", array_map(
            fn ($c, $i) => '['.($i + 1)."] {$c['course_title']} › Lesson \"{$c['lesson']}\":\n{$c['text']}",
            $chunks, array_keys($chunks)
        ));
    }

    /** Unique sources for the UI. */
    public static function sources(array $chunks): array
    {
        $out = [];
        foreach ($chunks as $c) {
            $out[$c['video_id']] ??= ['video_id' => $c['video_id'], 'course_id' => $c['course_id'], 'course_title' => $c['course_title'], 'lesson' => $c['lesson']];
        }

        return array_values($out);
    }
}
