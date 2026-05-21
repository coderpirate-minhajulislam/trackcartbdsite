<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PageContent;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MetaPixelController extends Controller
{
    public function index(): Response
    {
        $settings = PageContent::where('section', 'meta_pixel')
            ->get()
            ->mapWithKeys(fn ($item) => [$item->key => $item->value])
            ->toArray();

        return Inertia::render('admin/meta-pixel', [
            'settings' => [
                'pixel_id'        => $settings['pixel_id'] ?? '',
                'access_token'    => $settings['access_token'] ?? '',
                'test_event_code' => $settings['test_event_code'] ?? '',
                'enabled'         => ($settings['enabled'] ?? '1') === '1',
            ],
        ]);
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'pixel_id'        => 'required|string|max:50',
            'access_token'    => 'required|string|max:500',
            'test_event_code' => 'nullable|string|max:50',
            'enabled'         => 'boolean',
        ]);

        PageContent::set('meta_pixel', 'pixel_id', $data['pixel_id']);
        PageContent::set('meta_pixel', 'access_token', $data['access_token']);
        PageContent::set('meta_pixel', 'test_event_code', $data['test_event_code'] ?? '');
        PageContent::set('meta_pixel', 'enabled', $data['enabled'] ? '1' : '0');

        return back()->with('success', 'Meta Pixel settings saved!');
    }
}
