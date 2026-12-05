<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

/**
 * Thin wrapper around the Gemini generateContent REST API.
 * Throws RuntimeException with a user-safe message on any failure.
 */
class GeminiService
{
    public function generate(string $system, string $message, array $history = [], bool $json = false): string|array
    {
        $key = config('services.gemini.key');
        $model = config('services.gemini.model', 'gemini-2.5-flash');

        if (empty($key)) {
            throw new RuntimeException('AI is not configured: GEMINI_API_KEY is empty in backend/.env.');
        }

        $contents = [];
        foreach (array_slice($history, -10) as $turn) {
            $text = trim((string) ($turn['text'] ?? ''));
            if ($text === '') {
                continue;
            }
            $contents[] = [
                'role' => ($turn['role'] ?? 'user') === 'model' ? 'model' : 'user',
                'parts' => [['text' => $text]],
            ];
        }
        $contents[] = ['role' => 'user', 'parts' => [['text' => $message]]];

        $generationConfig = ['temperature' => $json ? 0.4 : 0.7, 'maxOutputTokens' => 2048];
        if ($json) {
            $generationConfig['responseMimeType'] = 'application/json';
        }
        // Keep latency low for the live demo: no long "thinking" on 2.5 models.
        if (str_contains($model, '2.5-flash')) {
            $generationConfig['thinkingConfig'] = ['thinkingBudget' => 0];
        }

        // Demo safety: retry transient errors (429/5xx), then fall back to a lighter model.
        $models = array_unique(array_filter([$model, config('services.gemini.fallback_model')]));
        $res = null;
        foreach ($models as $m) {
            for ($try = 1; $try <= 2; $try++) {
                try {
                    $res = Http::timeout(45)
                        ->withHeaders(['x-goog-api-key' => $key])
                        ->post("https://generativelanguage.googleapis.com/v1beta/models/{$m}:generateContent", [
                            'systemInstruction' => ['parts' => [['text' => $system]]],
                            'contents' => $contents,
                            'generationConfig' => $generationConfig,
                        ]);
                } catch (\Throwable $e) {
                    Log::warning('Gemini connection failed', ['model' => $m, 'error' => $e->getMessage()]);
                    $res = null;
                }
                if ($res && $res->status() === 404) {
                    continue 2; // model retired / unknown: go straight to the fallback model
                }
                if ($res && ! in_array($res->status(), [429, 500, 502, 503, 504], true)) {
                    break 2;
                }
                usleep(700_000 * $try);
            }
        }

        if (! $res) {
            throw new RuntimeException('AI is unavailable: could not reach Gemini (network).');
        }

        if ($res->failed()) {
            Log::warning('Gemini error', ['status' => $res->status(), 'body' => $res->body()]);
            $msg = $res->json('error.message') ?? 'unknown error';
            throw new RuntimeException("AI is unavailable: Gemini returned {$res->status()} ({$msg}).");
        }

        $text = collect($res->json('candidates.0.content.parts', []))->pluck('text')->implode('');
        if (trim($text) === '') {
            $reason = $res->json('candidates.0.finishReason') ?? $res->json('promptFeedback.blockReason') ?? 'empty';
            throw new RuntimeException("AI is unavailable: empty answer from Gemini ({$reason}).");
        }

        // Gemini sometimes slips Arabic letters into Latin Darija: drop them when the student wrote in Latin.
        if (str_contains($system, 'LANGUAGE PREFERENCE: darija_latin') && ! preg_match('/\p{Arabic}/u', $message)) {
            $text = preg_replace('/\p{Arabic}+/u', '', $text);
        }

        if (! $json) {
            return trim($text);
        }

        return $this->decodeJson($text);
    }

    private function decodeJson(string $text): array
    {
        $clean = trim($text);
        // Strip ```json fences if the model added them anyway.
        $clean = preg_replace('/^```(?:json)?\s*|\s*```$/i', '', $clean);
        $data = json_decode($clean, true);

        if (! is_array($data)) {
            // Last resort: take the outermost {...}
            $start = strpos($clean, '{');
            $end = strrpos($clean, '}');
            if ($start !== false && $end !== false) {
                $data = json_decode(substr($clean, $start, $end - $start + 1), true);
            }
        }

        if (! is_array($data)) {
            Log::warning('Gemini invalid JSON', ['text' => $text]);
            throw new RuntimeException('AI is unavailable: Gemini returned invalid JSON, please retry.');
        }

        return $data;
    }
}
