<?php

namespace App\Services;

use App\Models\PageContent;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class MetaPixelService
{
    private ?string $pixelId;
    private ?string $accessToken;
    private ?string $testEventCode;
    private bool $enabled;

    public function __construct()
    {
        $settings = PageContent::where('section', 'meta_pixel')
            ->get()
            ->mapWithKeys(fn ($item) => [$item->key => $item->value])
            ->toArray();

        $this->pixelId       = $settings['pixel_id'] ?? null;
        $this->accessToken   = $settings['access_token'] ?? null;
        $this->testEventCode = $settings['test_event_code'] ?? null;
        $this->enabled       = ($settings['enabled'] ?? '1') === '1';
    }

    public function isEnabled(): bool
    {
        return $this->enabled && !empty($this->pixelId) && !empty($this->accessToken);
    }

    public function getPixelId(): ?string
    {
        return $this->enabled ? $this->pixelId : null;
    }

    /**
     * Send an event to the Meta Conversions API (server-side).
     *
     * For maximum Event Match Quality send as many user_data fields as possible:
     *   email, phone, first_name, last_name, city, country, user_id, fbp, fbc
     *
     * @param  string       $eventName       e.g. PageView, ViewContent, Lead, Purchase, Download
     * @param  array        $userData        raw (un-hashed) user identifiers
     * @param  array        $customData      event-specific data (value, currency, content_name, …)
     * @param  string|null  $eventId         deduplication ID – must match the browser pixel event_id
     * @param  string|null  $eventSourceUrl  full URL where the event occurred
     * @param  string|null  $clientIp        visitor IP address
     * @param  string|null  $userAgent       visitor User-Agent string
     */
    public function sendEvent(
        string $eventName,
        array $userData = [],
        array $customData = [],
        ?string $eventId = null,
        ?string $eventSourceUrl = null,
        ?string $clientIp = null,
        ?string $userAgent = null,
    ): bool {
        if (!$this->isEnabled()) {
            return false;
        }

        $eventId = $eventId ?? bin2hex(random_bytes(16));

        // Build hashed user_data payload (Meta requires SHA-256, lowercase, trimmed)
        $userDataPayload = array_filter([
            'client_ip_address' => $clientIp,
            'client_user_agent' => $userAgent,
            'fbp'               => $userData['fbp'] ?? null,
            'fbc'               => $userData['fbc'] ?? null,
            'em'                => isset($userData['email'])
                                    ? $this->hash(strtolower(trim($userData['email'])))
                                    : null,
            'ph'                => isset($userData['phone'])
                                    ? $this->hash($this->normalizePhone($userData['phone']))
                                    : null,
            'fn'                => isset($userData['first_name'])
                                    ? $this->hash(strtolower(trim($userData['first_name'])))
                                    : null,
            'ln'                => isset($userData['last_name'])
                                    ? $this->hash(strtolower(trim($userData['last_name'])))
                                    : null,
            'ct'                => isset($userData['city'])
                                    ? $this->hash(strtolower(trim($userData['city'])))
                                    : null,
            'country'           => isset($userData['country'])
                                    ? $this->hash(strtolower(trim($userData['country'])))
                                    : null,
            'external_id'       => isset($userData['user_id'])
                                    ? $this->hash((string) $userData['user_id'])
                                    : null,
        ]);

        $event = array_filter([
            'event_name'       => $eventName,
            'event_time'       => time(),
            'event_id'         => $eventId,
            'event_source_url' => $eventSourceUrl,
            'action_source'    => 'website',
            'user_data'        => $userDataPayload ?: new \stdClass(), // always send at least {}
            'custom_data'      => !empty($customData) ? $customData : null,
        ]);

        $payload = ['data' => [$event]];

        if (!empty($this->testEventCode)) {
            $payload['test_event_code'] = $this->testEventCode;
        }

        try {
            $response = Http::timeout(5)
                ->post(
                    "https://graph.facebook.com/v21.0/{$this->pixelId}/events?access_token={$this->accessToken}",
                    $payload
                );

            if (!$response->successful()) {
                Log::warning('Meta CAPI event failed', [
                    'event'  => $eventName,
                    'status' => $response->status(),
                    'body'   => $response->body(),
                ]);
                return false;
            }

            return true;
        } catch (\Throwable $e) {
            Log::error('Meta CAPI exception', ['event' => $eventName, 'message' => $e->getMessage()]);
            return false;
        }
    }

    // ─── Private helpers ─────────────────────────────────────────────────────

    private function hash(string $value): string
    {
        return hash('sha256', $value);
    }

    /**
     * Normalize BD phone numbers to E.164 format (880XXXXXXXXX) before hashing.
     */
    private function normalizePhone(string $phone): string
    {
        $phone = preg_replace('/\D/', '', $phone) ?? '';

        if (strlen($phone) === 11 && str_starts_with($phone, '0')) {
            // 01XXXXXXXXX → 8801XXXXXXXXX
            $phone = '880' . substr($phone, 1);
        } elseif (strlen($phone) === 10) {
            // 1XXXXXXXXX → 8801XXXXXXXXX
            $phone = '880' . $phone;
        }

        return $phone;
    }
}
