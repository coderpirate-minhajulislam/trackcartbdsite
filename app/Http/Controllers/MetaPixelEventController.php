<?php

namespace App\Http\Controllers;

use App\Services\MetaPixelService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MetaPixelEventController extends Controller
{
    /**
     * Relay a browser-fired pixel event to Meta Conversions API.
     *
     * The browser sends the event_id it already passed to fbq() so Meta can
     * deduplicate the browser event and this server event into one.
     *
     * For best Event Match Quality the server enriches the payload with:
     *   - authenticated user email / name
     *   - real client IP (from request)
     *   - real User-Agent (from request)
     *   - fbp / fbc cookies (sent by browser)
     */
    public function store(Request $request, MetaPixelService $pixel): JsonResponse
    {
        $data = $request->validate([
            'event_name'       => 'required|string|max:100',
            'event_id'         => 'required|string|max:64',
            'event_source_url' => 'nullable|string|max:500',
            'fbp'              => 'nullable|string|max:200',
            'fbc'              => 'nullable|string|max:200',
            'custom_data'      => 'nullable|array',
            'custom_data.*'    => 'nullable|string|max:500',
        ]);

        // Build user data from request context
        $userData = array_filter([
            'fbp' => $data['fbp'] ?? null,
            'fbc' => $data['fbc'] ?? null,
        ]);

        // Enrich with authenticated user PII for maximum match quality
        if ($request->user()) {
            $user  = $request->user();
            $parts = explode(' ', trim($user->name), 2);
            $userData['user_id']    = $user->id;
            $userData['email']      = $user->email;
            $userData['first_name'] = $parts[0] ?? '';
            $userData['last_name']  = $parts[1] ?? '';
        }

        $pixel->sendEvent(
            eventName:      $data['event_name'],
            userData:       $userData,
            customData:     $data['custom_data'] ?? [],
            eventId:        $data['event_id'],
            eventSourceUrl: $data['event_source_url'] ?? $request->header('Referer'),
            clientIp:       $request->ip(),
            userAgent:      $request->userAgent() ?? '',
        );

        return response()->json(['ok' => true, 'capi' => $pixel->isEnabled()]);
    }
}
