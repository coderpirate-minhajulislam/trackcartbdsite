<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ($appearance ?? 'system') == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="google-site-verification" content="cbzs8DnwmKWvrJ8RQuKyv4e9vrcbYNfrl2Vl4zAMYJ8" />

        {{-- Inline script to detect system dark mode preference and apply it immediately --}}
        <script>
            (function() {
                const appearance = '{{ $appearance ?? "system" }}';

                if (appearance === 'system') {
                    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                    if (prefersDark) {
                        document.documentElement.classList.add('dark');
                    }
                }
            })();
        </script>

        {{-- Inline style to set the HTML background color based on our theme in app.css --}}
        <style>
            html {
                background-color: oklch(1 0 0);
            }

            html.dark {
                background-color: oklch(0.145 0 0);
            }
        </style>

        <link rel="icon" href="/favicon.svg" type="image/svg+xml">

        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600" rel="stylesheet" />

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ config('app.name', 'Track Cart BD') }}</title>
        </x-inertia::head>

        @php
            $metaPixel = \App\Models\PageContent::where('section', 'meta_pixel')
                ->get()
                ->mapWithKeys(fn ($item) => [$item->key => $item->value])
                ->toArray();
            $pixelId = (($metaPixel['enabled'] ?? '1') === '1') ? ($metaPixel['pixel_id'] ?? '') : '';
        @endphp

        @if($pixelId)
        {{-- Meta Pixel base code (browser-side) --}}
        <script>
            // Expose pixel ID to frontend hook for browser events
            window.META_PIXEL_ID = @json($pixelId);

            // Generate a stable eventID for the initial PageView so the React hook
            // can relay the SAME id to CAPI (deduplication).
            window._fbPageViewId = Date.now().toString(36) + Math.random().toString(36).slice(2, 9);

            !function(f,b,e,v,n,t,s){
                if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];
                s.parentNode.insertBefore(t,s)
            }(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');

            fbq('init', window.META_PIXEL_ID);
            // Do NOT fire PageView here — React hook fires both browser + server
            // at the same time so Meta deduplicates them correctly.
        </script>
        <noscript>
            <img height="1" width="1" style="display:none"
                src="https://www.facebook.com/tr?id={{ $pixelId }}&ev=PageLoad&noscript=1" />
        </noscript>
        @endif
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
