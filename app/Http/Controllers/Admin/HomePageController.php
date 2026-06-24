<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PageContent;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomePageController extends Controller
{
    public function index(): Response
    {
        $rawContent = PageContent::all()
            ->groupBy('section')
            ->map(fn ($items) => $items->keyBy('key')
                ->map(fn ($item) => ['value' => $item->value, 'type' => $item->type])
            )
            ->toArray();

        return Inertia::render('admin/home-editor', [
            'rawContent' => $rawContent,
        ]);
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'content'   => 'required|array',
            'content.*' => 'nullable|string',
        ]);

        foreach ($data['content'] as $dotKey => $value) {
            if (!str_contains($dotKey, '.')) {
                continue;
            }
            [$section, $key] = explode('.', $dotKey, 2);
            PageContent::updateOrCreate(
                ['section' => trim($section), 'key' => trim($key)],
                ['value'   => $value ?? '']
            );
        }

        return back()->with('success', 'হোম পেজ কন্টেন্ট আপডেট হয়েছে!');
    }

    public function uploadImage(Request $request)
    {
        $request->validate([
            'image' => 'required|image|mimes:jpeg,jpg,png,webp|max:5120',
        ]);

        $file     = $request->file('image');
        $filename = time() . '_' . preg_replace('/[^a-zA-Z0-9._-]/', '_', $file->getClientOriginalName());
        $dir      = public_path('images/page-images');

        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $file->move($dir, $filename);
        $url = '/images/page-images/' . $filename;

        return response()->json(['url' => $url]);
    }
}
