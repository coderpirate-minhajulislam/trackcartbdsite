<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PageContent;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SeoController extends Controller
{
    /**
     * SEO field definitions: section => key => type
     */
    private const SEO_FIELDS = [
        'basic'    => ['site_name', 'meta_title', 'meta_description', 'meta_keywords', 'canonical_url', 'robots'],
        'og'       => ['og_title', 'og_description', 'og_image', 'og_type', 'og_locale'],
        'twitter'  => ['twitter_card', 'twitter_title', 'twitter_description', 'twitter_image', 'twitter_site'],
        'verify'   => ['google_site_verification', 'google_analytics_id', 'google_tag_manager_id', 'bing_site_verification', 'facebook_app_id'],
        'advanced' => ['schema_json', 'custom_head_code'],
    ];

    public function index(): Response
    {
        $raw = PageContent::where('section', 'like', 'seo.%')
            ->get()
            ->mapWithKeys(fn ($item) => [$item->section . '.' . $item->key => $item->value])
            ->toArray();

        return Inertia::render('admin/seo', [
            'seo' => $raw,
        ]);
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'seo'     => 'required|array',
            'seo.*'   => 'nullable|string|max:5000',
        ]);

        foreach ($data['seo'] as $dotKey => $value) {
            // dotKey format: "seo.basic.meta_title"
            $parts = explode('.', $dotKey, 3);
            if (count($parts) !== 3 || $parts[0] !== 'seo') {
                continue;
            }

            [, $group, $key] = $parts;

            // Validate group and key
            if (!isset(self::SEO_FIELDS[$group]) || !in_array($key, self::SEO_FIELDS[$group], true)) {
                continue;
            }

            PageContent::updateOrCreate(
                ['section' => "seo.{$group}", 'key' => $key],
                ['value' => $value ?? '', 'type' => $key === 'schema_json' || $key === 'custom_head_code' ? 'textarea' : 'text']
            );
        }

        return back()->with('success', 'SEO settings saved successfully!');
    }
}
