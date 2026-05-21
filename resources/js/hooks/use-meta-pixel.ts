/**
 * useMetaPixel – browser pixel + server-side CAPI deduplication hook.
 *
 * HOW DEDUPLICATION WORKS:
 *   1. A unique event_id is generated for every event.
 *   2. The browser pixel fires fbq('track', eventName, data, { eventID }).
 *   3. Simultaneously the event is POSTed to /meta/events (our server).
 *   4. The server relays it to Meta CAPI with the same event_id.
 *   5. Meta deduplicates → only one event is counted.
 *
 * DATA FRESHNESS: server events are sent immediately (no batch delay).
 *
 * EVENT MATCH QUALITY: the server enriches events with real IP, User-Agent,
 *   hashed email/phone (when user is authenticated), and fbp/fbc cookies.
 */

declare global {
    interface Window {
        fbq: ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue?: unknown[] };
        _fbq?: Window['fbq'];
        META_PIXEL_ID?: string;
        /** Set by blade: eventID for the initial browser PageView so React can relay same ID to CAPI. */
        _fbPageViewId?: string;
    }
}

function getCookie(name: string): string | null {
    const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return match ? decodeURIComponent(match[1]) : null;
}

/** Generate a short unique ID for event deduplication. */
function genEventId(): string {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

/** POST event to our server which relays it to Meta CAPI.
 *
 * Uses sendBeacon() — designed to survive page navigations and file downloads
 * without requiring CSRF tokens. Falls back to fetch() with keepalive.
 */
function sendToServer(payload: {
    event_name: string;
    event_id: string;
    event_source_url: string;
    fbp: string | null;
    fbc: string | null;
    custom_data?: Record<string, string>;
}): void {
    const body = JSON.stringify(payload);

    // sendBeacon is the most reliable method: survives navigation, no CSRF needed
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
        const blob = new Blob([body], { type: 'application/json' });
        const sent = navigator.sendBeacon('/meta/events', blob);
        if (sent) return;
    }

    // Fallback: fetch with keepalive (for environments where sendBeacon is unavailable)
    try {
        void fetch('/meta/events', {
            method:    'POST',
            keepalive: true,
            headers: {
                'Content-Type':     'application/json',
                'Accept':           'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            },
            body,
        });
    } catch {
        // Silently ignore – browser pixel already fired
    }
}

export function useMetaPixel() {
    const pixelId = typeof window !== 'undefined' ? window.META_PIXEL_ID : undefined;

    /** Fire a standard Meta pixel event (browser + server). */
    function track(
        eventName: string,
        customData: Record<string, unknown> = {},
        serverCustomData?: Record<string, string>,
    ): string {
        const eventId        = genEventId();
        const eventSourceUrl = window.location.href;
        const fbp            = getCookie('_fbp');
        const fbc            = getCookie('_fbc');

        // 1. Browser pixel
        if (pixelId && typeof window.fbq === 'function') {
            window.fbq('track', eventName, customData, { eventID: eventId });
        }

        // 2. Server-side CAPI relay (for deduplication + richer match quality)
        if (pixelId) {
            void sendToServer({
                event_name:       eventName,
                event_id:         eventId,
                event_source_url: eventSourceUrl,
                fbp,
                fbc,
                custom_data: serverCustomData,
            });
        }

        return eventId;
    }

    /** Fire PageView (called once on mount, after navigation).
     *
     * On the INITIAL page load the blade already fired fbq('track', 'PageView')
     * with window._fbPageViewId. We re-use that same eventID for the CAPI relay
     * so Meta deduplicates them into ONE event (no double-counting).
     *
     * On subsequent Inertia navigations _fbPageViewId is undefined, so we fire
     * both browser pixel and server relay normally.
     */
    function trackPageView(): void {
        const bladeEventId = window._fbPageViewId;
        if (bladeEventId) {
            // Use the blade-generated eventID so browser + server share the same ID
            // (Meta deduplicates them into one event with a "Deduplicated" badge).
            delete window._fbPageViewId;
            const eventSourceUrl = window.location.href;
            const fbp            = getCookie('_fbp');
            const fbc            = getCookie('_fbc');

            // 1. Browser pixel — fires at the same time as server relay
            if (pixelId && typeof window.fbq === 'function') {
                window.fbq('track', 'PageView', {}, { eventID: bladeEventId });
            }

            // 2. Server-side CAPI relay — same eventID for deduplication
            if (pixelId) {
                void sendToServer({
                    event_name:       'PageView',
                    event_id:         bladeEventId,
                    event_source_url: eventSourceUrl,
                    fbp,
                    fbc,
                });
            }
            return;
        }
        // Subsequent SPA navigations: fire both browser + server normally
        track('PageView');
    }

    /** ViewContent – landing page / product page viewed. */
    function trackViewContent(contentName?: string): void {
        const customData: Record<string, unknown> = {};
        const serverCustomData: Record<string, string> = {};
        if (contentName) {
            customData.content_name         = contentName;
            serverCustomData.content_name   = contentName;
        }
        track('ViewContent', customData, serverCustomData);
    }

    /**
     * Download – fires the browser pixel AND relays to our server.
     *
     * Two parallel paths:
     *  1. Browser fbq → connect.facebook.net  (may be blocked by ad blockers)
     *  2. sendBeacon  → /meta/events          (same-origin, bypasses ad blockers)
     *
     * The caller appends ?eid=<id> to the download URL so DownloadFileController
     * also fires CAPI with the same event_id — Meta deduplicates all three into 1.
     */
    function trackDownload(fileName: string, fileId: number | string): string {
        const eventId        = genEventId();
        const eventSourceUrl = window.location.href;
        const fbp            = getCookie('_fbp');
        const fbc            = getCookie('_fbc');
        const customData     = { content_name: fileName, content_ids: [String(fileId)] };

        // 1. Browser pixel (queued; fires when fbevents.js loads)
        if (pixelId && typeof window.fbq === 'function') {
            window.fbq('track', 'Purchase', customData, { eventID: eventId });
        }

        // 2. Same-origin server relay (bypasses ad blockers; requires access_token in admin)
        if (pixelId) {
            sendToServer({
                event_name:       'Purchase',
                event_id:         eventId,
                event_source_url: eventSourceUrl,
                fbp,
                fbc,
                custom_data: { content_name: fileName, content_id: String(fileId) },
            });
        }

        return eventId;
    }

    /** Lead – e.g. registration form submitted. */
    function trackLead(contentName?: string): void {
        const customData: Record<string, unknown>       = {};
        const serverCustomData: Record<string, string>  = {};
        if (contentName) {
            customData.content_name        = contentName;
            serverCustomData.content_name  = contentName;
        }
        track('Lead', customData, serverCustomData);
    }

    /** CompleteRegistration – after successful signup. */
    function trackCompleteRegistration(): void {
        track('CompleteRegistration');
    }

    return {
        track,
        trackPageView,
        trackViewContent,
        trackDownload,
        trackLead,
        trackCompleteRegistration,
        isEnabled: !!pixelId,
    };
}
