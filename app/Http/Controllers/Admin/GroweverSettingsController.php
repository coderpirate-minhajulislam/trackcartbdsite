<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PageContent;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GroweverSettingsController extends Controller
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

    public function index(): Response
    {
        $settings = PageContent::where('section', 'growever')
            ->get()
            ->mapWithKeys(fn ($item) => [$item->key => $item->value])
            ->toArray();

        return Inertia::render('admin/growever-settings', [
            'settings' => [
                'api_key'            => $settings['api_key'] ?? '',
                'app_domain'         => $this->normalizeDomain($settings['app_domain'] ?? ''),
                'daily_search_limit' => $settings['daily_search_limit'] ?? '50',
            ],
        ]);
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'api_key'            => 'required|string|max:500',
            'app_domain'         => 'required|string|max:255',
            'daily_search_limit' => 'required|integer|min:1|max:10000',
        ]);

        $normalizedDomain = $this->normalizeDomain($data['app_domain']);

        PageContent::set('growever', 'api_key', $data['api_key']);
        PageContent::set('growever', 'app_domain', $normalizedDomain);
        PageContent::set('growever', 'daily_search_limit', (string) $data['daily_search_limit']);

        return back()->with('success', 'Growever API settings saved successfully!');
    }
}
