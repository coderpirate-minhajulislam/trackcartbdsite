<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PageContent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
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

        $path = $request->file('image')->store('page-images', 'public');
        $url  = Storage::url($path);

        return response()->json(['url' => $url]);
    }
}
