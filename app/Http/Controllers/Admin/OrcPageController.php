<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PageContent;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrcPageController extends Controller
{
    private const DEFAULTS = [
        'hero_badge'    => '✅ Free Courier Order Ratio Checker',
        'hero_title'    => 'Check Customer Order Ratio',
        'hero_subtitle' => 'Instantly check any customer\'s delivery success rate across all major couriers in Bangladesh. Make smarter decisions before accepting orders.',
        'feat_cards'    => '',
        'feat1_icon'    => '📦',
        'feat1_title'   => 'All Major Couriers',
        'feat1_desc'    => 'Covers Pathao, Steadfast, Redx, PaperFly, ParcelX, CarryBee and more.',
        'feat2_icon'    => '📊',
        'feat2_title'   => 'Real-Time Statistics',
        'feat2_desc'    => 'See total, successful and cancelled parcels with exact success percentage.',
        'feat3_icon'    => '🛡️',
        'feat3_title'   => 'Fraud Detection',
        'feat3_desc'    => 'Identify high-cancellation customers before shipping to reduce losses.',
        'seo_title'     => 'Order Ratio Checker – Track Cart BD',
        'seo_description' => 'Check courier delivery success rates for any Bangladesh phone number. Free tool by Track Cart BD.',
        'seo_keywords'  => 'order ratio checker, courier check, Bangladesh, fake order, delivery success rate',
        'og_image'      => '',
    ];

    public function index(): Response
    {
        $saved = PageContent::where('section', 'orc_page')
            ->get()
            ->mapWithKeys(fn ($item) => [$item->key => $item->value])
            ->toArray();

        $content = array_merge(self::DEFAULTS, $saved);

        return Inertia::render('admin/orc-page-editor', [
            'content' => $content,
        ]);
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'content'   => 'required|array',
            'content.*' => 'nullable|string|max:20000',
        ]);

        foreach ($data['content'] as $key => $value) {
            if (!array_key_exists($key, self::DEFAULTS)) {
                continue;
            }
            PageContent::updateOrCreate(
                ['section' => 'orc_page', 'key' => $key],
                ['value' => $value ?? '']
            );
        }

        return back()->with('success', 'Order Ratio Checker page updated!');
    }
}
