<?php

namespace App\Http\Controllers;

use App\Models\DownloadableFile;
use App\Services\MetaPixelService;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class DownloadFileController extends Controller
{
    public function __invoke(DownloadableFile $downloadableFile, MetaPixelService $pixel): BinaryFileResponse
    {
        if (!$downloadableFile->is_active) {
            abort(404);
        }

        $fullPath = public_path($downloadableFile->path);

        if (!file_exists($fullPath)) {
            abort(404);
        }

        // Server-side Download event (Conversions API)
        // event_id comes from browser hook via ?eid= for deduplication.
        // If absent (direct link), we generate one – no duplicate in browser since fbq wasn't called.
        $eventId = request()->query('eid') ?: null;

        $userData = [];
        if ($user = request()->user()) {
            $parts                  = explode(' ', trim($user->name), 2);
            $userData['user_id']    = $user->id;
            $userData['email']      = $user->email;
            $userData['first_name'] = $parts[0] ?? '';
            $userData['last_name']  = $parts[1] ?? '';
        }

        // Read fbp / fbc from cookies for best match quality
        $userData['fbp'] = request()->cookie('_fbp');
        $userData['fbc'] = request()->cookie('_fbc');

        $pixel->sendEvent(
            eventName:      'Purchase',
            userData:       array_filter($userData),
            customData:     [
                'content_name' => $downloadableFile->name,
                'content_ids'  => [$downloadableFile->id],
                'content_type' => 'product',
                'num_items'    => 1,
            ],
            eventId:        $eventId,
            eventSourceUrl: request()->header('Referer') ?: url('/'),
            clientIp:       request()->ip(),
            userAgent:      request()->userAgent() ?? '',
        );

        return response()->download($fullPath, $downloadableFile->original_name);
    }
}
