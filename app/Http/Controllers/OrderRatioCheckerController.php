<?php

namespace App\Http\Controllers;

use App\Models\PageContent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Inertia\Inertia;
use Inertia\Response;

class OrderRatioCheckerController extends Controller
{
    private function normalizeDomain(string $domain): string
    {
        $domain = trim($domain);
        if ($domain === '') {
            return '';
        }

        $domain = preg_replace('#^https?://#i', '', $domain) ?? $domain;
        $domain = preg_replace('#/.*$#', '', $domain) ?? $domain;

        return strtolower(trim($domain));
    }

    private function buildDomainUrl(string $domain): string
    {
        return 'https://' . $domain . '/';
    }

    private function buildApiHeaders(array $settings, bool $includeContentType = false): array
    {
        $headers = [
            'Authorization' => 'Bearer ' . $settings['api_key'],
            'Accept'        => 'application/json',
            'Origin'        => 'https://' . $settings['domain'],
            'Referer'       => $this->buildDomainUrl($settings['domain']),
            // Optional in Growever docs, but we keep it for compatibility.
            'X-Domain'      => $settings['domain'],
        ];

        if ($includeContentType) {
            $headers['Content-Type'] = 'application/json';
        }

        return $headers;
    }

    private function getApiSettings(): array
    {
        $settings = PageContent::where('section', 'growever')
            ->get()
            ->mapWithKeys(fn ($item) => [$item->key => $item->value])
            ->toArray();

        return [
            'api_key'            => $settings['api_key'] ?? '',
            'domain'             => $this->normalizeDomain($settings['app_domain'] ?? ''),
            'base_url'           => 'https://app.growever.bd/api',
            'daily_search_limit' => (int) ($settings['daily_search_limit'] ?? 50),
        ];
    }

    private function getPageContent(): array
    {
        $defaults = [
            'hero_badge'    => '✅ Free Courier Order Ratio Checker',
            'hero_title'    => 'Check Customer Order Ratio',
            'hero_subtitle' => 'Instantly check any customer\'s delivery success rate across all major couriers in Bangladesh.',
            'feat1_icon'    => '📦',
            'feat1_title'   => 'All Major Couriers',
            'feat1_desc'    => 'Covers Pathao, Steadfast, Redx, PaperFly, ParcelX, CarryBee and more.',
            'feat1_btn'     => '',
            'feat2_icon'    => '📊',
            'feat2_title'   => 'Real-Time Statistics',
            'feat2_desc'    => 'See total, successful and cancelled parcels with exact success percentage.',
            'feat2_btn'     => '',
            'feat3_icon'    => '🛡️',
            'feat3_title'   => 'Fraud Detection',
            'feat3_desc'    => 'Identify high-cancellation customers before shipping to reduce losses.',
            'feat3_btn'     => '',
            'seo_title'     => 'Order Ratio Checker – Track Cart BD',
            'seo_description' => 'Check courier delivery success rates for any Bangladesh phone number. Free tool by Track Cart BD.',
            'seo_keywords'  => 'order ratio checker, courier check, Bangladesh',
            'og_image'      => '',
        ];

        $saved = PageContent::where('section', 'orc_page')
            ->get()
            ->mapWithKeys(fn ($item) => [$item->key => $item->value])
            ->toArray();

        return array_merge($defaults, $saved);
    }

    public function index(): Response
    {
        $settings = $this->getApiSettings();

        return Inertia::render('order-ratio-checker', [
            'configured'  => !empty($settings['api_key']) && !empty($settings['domain']),
            'pageContent' => $this->getPageContent(),
        ]);
    }

    public function check(Request $request): JsonResponse
    {
        $request->validate([
            'phone' => ['required', 'string', 'regex:/^01[3-9]\d{8}$/'],
        ]);

        $settings = $this->getApiSettings();

        if (empty($settings['api_key']) || empty($settings['domain'])) {
            return response()->json([
                'status'  => 'error',
                'message' => 'API not configured. Please contact the administrator.',
            ], 503);
        }

        // Daily rate-limit per IP
        $ip       = $request->ip();
        $today    = now()->toDateString();
        $cacheKey = "order_ratio_check:{$ip}:{$today}";
        $limit    = $settings['daily_search_limit'];

        $count = (int) Cache::get($cacheKey, 0);
        if ($count >= $limit) {
            return response()->json([
                'status'  => 'error',
                'message' => "Daily search limit of {$limit} reached. Please try again tomorrow.",
            ], 429);
        }

        // Increment counter (expires at midnight)
        $secondsUntilMidnight = now()->secondsUntilEndOfDay() + 1;
        Cache::put($cacheKey, $count + 1, $secondsUntilMidnight);

        $response = Http::withHeaders($this->buildApiHeaders($settings, true))->post($settings['base_url'] . '/courier-check', [
            'phone' => $request->input('phone'),
        ]);

        if ($response->status() === 401) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Invalid API key. Please contact the administrator.',
            ], 401);
        }

        if ($response->status() === 403) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Domain not authorized. Please contact the administrator.',
            ], 403);
        }

        if ($response->status() === 422) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Invalid phone number format.',
            ], 422);
        }

        if (!$response->successful()) {
            return response()->json([
                'status'  => 'error',
                'message' => 'External API error. Please try again later.',
            ], 502);
        }

        return response()->json($response->json());
    }

    public function testConnection(): JsonResponse
    {
        $settings = $this->getApiSettings();

        if (empty($settings['api_key']) || empty($settings['domain'])) {
            return response()->json([
                'status'  => 'error',
                'message' => 'API not configured.',
            ], 503);
        }

        $response = Http::withHeaders($this->buildApiHeaders($settings))->get($settings['base_url'] . '/check-connection');

        return response()->json($response->json(), $response->status());
    }
}
