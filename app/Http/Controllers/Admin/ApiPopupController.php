<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PageContent;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ApiPopupController extends Controller
{
    public function index(): Response
    {
        $settings = PageContent::where('section', 'api_popup')
            ->get()
            ->mapWithKeys(fn ($item) => [$item->key => $item->value])
            ->toArray();

        return Inertia::render('admin/api-popup-settings', [
            'settings' => [
                'enabled' => $settings['enabled'] ?? '1',
            ],
        ]);
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'settings.enabled' => 'required|string|in:0,1',
        ]);

        PageContent::set('api_popup', 'enabled', $data['settings']['enabled']);

        return back()->with('success', 'API popup settings updated!');
    }
}
