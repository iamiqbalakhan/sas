<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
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

    'booking' => [
        // Comma-separated staff addresses that receive new-request emails.
        'admin_emails' => env('BOOKING_ADMIN_EMAILS', ''),
        'whatsapp_number' => env('BOOKING_WHATSAPP_NUMBER', '971547306263'),
    ],

    'website_url' => env('WEBSITE_URL', 'https://sashomecares.com'),

    // TeleCRM can also be configured in Admin -> Settings -> Integrations; these win if set.
    'telecrm' => [
        'token' => env('TELECRM_TOKEN'),
        'enterprise_id' => env('TELECRM_ENTERPRISE_ID'),
        'enabled' => env('TELECRM_ENABLED'),
    ],

    'cloudinary' => [
        'url' => env('CLOUDINARY_URL'),
        'folder' => env('CLOUDINARY_FOLDER', 'sas-homecare'),
    ],

];
