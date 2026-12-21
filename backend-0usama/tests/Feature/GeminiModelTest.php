<?php

namespace Tests\Feature;

use App\AI\Router;
use App\Services\GeminiService;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

/**
 * Guards the CODE defaults for the Gemini model: they must be current models, never a
 * deprecated gemini-2.x / 1.x string. Reads the defaults from config/services.php with
 * GEMINI_* unset, so it does not depend on a developer's local .env. No network.
 */
class GeminiModelTest extends TestCase
{
    /** @return array{model:string,fallback_model:string,lite_model:string} */
    private function defaults(): array
    {
        foreach (['GEMINI_MODEL', 'GEMINI_FALLBACK_MODEL', 'GEMINI_LITE_MODEL'] as $k) {
            putenv($k);
            unset($_ENV[$k], $_SERVER[$k]);
        }

        return (include base_path('config/services.php'))['gemini'];
    }

    public function test_default_model_is_current(): void
    {
        $this->assertSame('gemini-helium', $this->defaults()['model']);

        config(['services.gemini' => []]); // nothing configured: the router's own fallback
        $this->assertSame('gemini-helium', Router::full());
    }

    public function test_request_uses_helium_with_minimal_thinking(): void
    {
        config(['services.gemini.key' => 'fake-key', 'services.gemini.model' => 'gemini-helium']);
        Http::preventStrayRequests();
        Http::fake(['generativelanguage.googleapis.com/*' => Http::response([
            'candidates' => [['content' => ['parts' => [['text' => 'Salam']]], 'finishReason' => 'STOP']],
        ])]);

        app(GeminiService::class)->generate('You are a tutor.', 'Hello');

        Http::assertSent(fn ($r) => str_contains($r->url(), 'models/gemini-helium:generateContent')
            && $r['generationConfig']['thinkingConfig'] === ['thinkingLevel' => 'minimal']);
    }

    public function test_no_deprecated_gemini_model_in_defaults(): void
    {
        $d = $this->defaults();
        foreach (['model', 'fallback_model', 'lite_model'] as $k) {
            $this->assertDoesNotMatchRegularExpression('/gemini-(1\.5|2\.0|2\.5)/', $d[$k], $k);
        }
    }
}
