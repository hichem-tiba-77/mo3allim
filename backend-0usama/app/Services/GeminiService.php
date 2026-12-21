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
    /** Meta of the last call: model actually used, tokens, latency. */
    public array $lastMeta = [];

    public function generate(string $system, string $message, array $history = [], bool $json = false, ?string $model = null, array $attachments = []): string|array
    {
        $key = config('services.gemini.key');
        $model = $model ?: config('services.gemini.model', 'gemini-helium');
        $started = microtime(true);

        if (empty($key)) {
            throw new RuntimeException('AI is not configured: GEMINI_API_KEY is empty in backend/.env.');
        }

        $contents = [];
        // Context control: only the last 6 turns, each capped, to keep the prompt small.
        foreach (array_slice($history, -6) as $turn) {
            $text = mb_substr(trim((string) ($turn['text'] ?? '')), 0, 1200);
            if ($text === '') {
                continue;
            }
            $contents[] = [
                'role' => ($turn['role'] ?? 'user') === 'model' ? 'model' : 'user',
                'parts' => [['text' => $text]],
            ];
        }
        $parts = [];
        foreach ($attachments as $a) { // photos / PDF sent inline (multimodal)
            $parts[] = ['inlineData' => ['mimeType' => $a['mime'], 'data' => preg_replace('/^data:[^,]+,/', '', $a['data'])]];
        }
        $parts[] = ['text' => $message];
        $contents[] = ['role' => 'user', 'parts' => $parts];

        $generationConfig = ['temperature' => $json ? 0.4 : 0.7, 'maxOutputTokens' => 2048];
        if ($json) {
            $generationConfig['responseMimeType'] = 'application/json';
        }
        // Keep latency low, and keep the 2048 output tokens for the answer: thinking counts against them, and
        // gemini-helium thinks at "high" by default. The lite fallback model accepts "minimal" too.
        if ($model === 'gemini-helium') {
            $generationConfig['thinkingConfig'] = ['thinkingLevel' => 'minimal'];
        }

        // Demo safety: retry transient errors (429/5xx), then fall back to a lighter model.
        $models = array_values(array_unique(array_filter([$model, config('services.gemini.fallback_model'), config('services.gemini.model')])));
        $used = $model;
        $res = null;
        foreach ($models as $m) {
            for ($try = 1; $try <= 2; $try++) {
                $used = $m;
                try {
                    $res = Http::timeout($attachments ? 90 : 45)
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

        $this->lastMeta = [
            'model' => $used,
            'prompt_tokens' => (int) $res->json('usageMetadata.promptTokenCount', 0),
            'output_tokens' => (int) $res->json('usageMetadata.candidatesTokenCount', 0) + (int) $res->json('usageMetadata.thoughtsTokenCount', 0),
            'latency_ms' => (int) round((microtime(true) - $started) * 1000),
        ];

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
