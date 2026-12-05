<?php

namespace App\AI;

/**
 * Smart LLM router: picks the cheapest model that can do the job.
 * Returns [model, reason]. The controller escalates to the big model if the lite one fails.
 */
class Router
{
    public static function full(): string
    {
        return config('services.gemini.model', 'gemini-2.5-flash');
    }

    public static function lite(): string
    {
        return config('services.gemini.lite_model', 'gemini-3.5-flash-lite');
    }

    public static function pick(string $mode, string $message, array $context = []): array
    {
        return match ($mode) {
            'guide' => [self::lite(), 'site navigation'],
            'nudge' => [self::lite(), 'short proactive hint'],
            'teachback' => [self::lite(), 'role-play, short replies'],
            'grader' => ($context['kind'] ?? 'qcm') === 'qcm'
                ? [self::lite(), 'QCM: answer checked in code']
                : [self::full(), 'code reasoning'],
            'tutor' => self::isSimple($message)
                ? [self::lite(), 'short simple question']
                : [self::full(), 'complex question'],
            default => [self::full(), 'needs deep reasoning'], // explain, roadmap, quiz, teachback_eval
        };
    }

    /** Short, no code, no "why / difference / error" => the lite model is enough. */
    public static function isSimple(string $message): bool
    {
        if (mb_strlen($message) > 140 || substr_count($message, "\n") > 1) {
            return false;
        }
        if (preg_match('/[{};<>]|\$ |`|docker run|kubectl|git /i', $message)) {
            return false;
        }

        return ! preg_match('/\b(why|difference|compare|vs|versus|debug|error|explain|how does|pourquoi|diff[ée]rence|erreur|3lach)\b/iu', $message);
    }

    /** Cost in USD for the given tokens on a model. */
    public static function cost(string $model, int $in, int $out): float
    {
        $prices = config('services.gemini.prices', []);
        [$pin, $pout] = $prices[$model] ?? $prices['default'] ?? [0.30, 2.50];

        return ($in * $pin + $out * $pout) / 1_000_000;
    }
}
