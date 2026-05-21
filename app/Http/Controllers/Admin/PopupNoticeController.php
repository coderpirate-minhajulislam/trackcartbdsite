<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PageContent;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PopupNoticeController extends Controller
{
    private const SECTION = 'popup_notice';

    private const DEFAULTS = [
        'enabled'  => '1',
        'message'  => 'হারবাল প্রোডাক্ট, বেটিং সাইট এবং আন অথরাইজ সফটওয়্যার এইসব ক্যাটাগরি জন্য ব্যবহার করা নিষেধ।',
        'title'    => 'গুরুত্বপূর্ণ নোটিশ',
        'btn_text' => 'বুঝেছি, ঠিক আছে',
    ];

    public function index(): Response
    {
        $saved = PageContent::where('section', self::SECTION)
            ->get()
            ->mapWithKeys(fn ($item) => [$item->key => $item->value])
            ->toArray();

        $settings = array_merge(self::DEFAULTS, $saved);

        return Inertia::render('admin/popup-notice', [
            'settings' => $settings,
        ]);
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'settings'           => 'required|array',
            'settings.enabled'   => 'required|in:0,1',
            'settings.message'   => 'required|string|max:2000',
            'settings.title'     => 'required|string|max:200',
            'settings.btn_text'  => 'required|string|max:100',
        ]);

        foreach ($data['settings'] as $key => $value) {
            if (!array_key_exists($key, self::DEFAULTS)) {
                continue;
            }
            PageContent::updateOrCreate(
                ['section' => self::SECTION, 'key' => $key],
                ['value' => (string) ($value ?? '')]
            );
        }

        return back()->with('success', 'Popup notice updated successfully!');
    }
}
