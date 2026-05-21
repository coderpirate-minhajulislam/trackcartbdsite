<?php

namespace App\Http\Middleware;

use App\Models\VisitorLog;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class TrackVisitor
{
    /**
     * Prefixes of paths to exclude from tracking.
     */
    private const EXCLUDE_PREFIXES = [
        '/admin',
        '/manager',
        '/user',
        '/dashboard',
        '/approval',
        '/_ignition',
        '/telescope',
        '/horizon',
        '/up',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        // Only track GET requests (full-page loads and Inertia navigations), not JSON API calls
        if (
            $request->isMethod('GET') &&
            ! $request->expectsJson() &&
            $response->getStatusCode() === 200 &&
            $this->shouldTrack($request)
        ) {
            VisitorLog::create([
                'ip_address' => $request->ip(),
                'page'       => substr($request->path(), 0, 500),
                'user_agent' => substr((string) $request->userAgent(), 0, 500),
                'session_id' => $request->hasSession() ? $request->session()->getId() : null,
            ]);
        }

        return $response;
    }

    private function shouldTrack(Request $request): bool
    {
        $path = '/' . ltrim($request->path(), '/');

        foreach (self::EXCLUDE_PREFIXES as $prefix) {
            if (str_starts_with($path, $prefix)) {
                return false;
            }
        }

        return true;
    }
}
