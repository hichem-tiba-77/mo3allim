<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'gemini' => [
        'key' => env('GEMINI_API_KEY'),
        'model' => env('GEMINI_MODEL', 'gemini-helium'),
        'fallback_model' => env('GEMINI_FALLBACK_MODEL', 'gemini-3.5-flash-lite'),
        // Smart router: cheap model for simple tasks.
        'lite_model' => env('GEMINI_LITE_MODEL', 'gemini-3.5-flash-lite'),
        // USD per 1M tokens [input, output]. Check https://ai.google.dev/pricing and update.
        'prices' => [
            'gemini-helium' => [1.50, 7.50], // checked 2026-12-21
            'gemini-3.5-flash-lite' => [0.10, 0.40],
            'default' => [0.30, 2.50],
        ],
        'usd_to_dzd' => (float) env('USD_TO_DZD', 135),
    ],

];
