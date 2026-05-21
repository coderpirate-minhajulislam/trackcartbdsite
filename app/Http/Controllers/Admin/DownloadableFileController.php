<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\DownloadableFile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Inertia\Inertia;
use Inertia\Response;

class DownloadableFileController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/downloadable-files', [
            'files' => DownloadableFile::latest()->get(),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'file' => 'required|file|mimes:zip|max:102400',
        ]);

        $uploadedFile = $request->file('file');
        $dir = public_path('downloads');

        if (!File::isDirectory($dir)) {
            File::makeDirectory($dir, 0755, true);
        }

        $filename = time() . '_' . preg_replace('/[^a-zA-Z0-9._-]/', '_', $uploadedFile->getClientOriginalName());
        $uploadedFile->move($dir, $filename);

        DownloadableFile::create([
            'name' => $request->name,
            'original_name' => $uploadedFile->getClientOriginalName(),
            'path' => 'downloads/' . $filename,
            'size' => File::size($dir . '/' . $filename),
            'is_active' => true,
        ]);

        return back()->with('success', 'ফাইল সফলভাবে আপলোড হয়েছে!');
    }

    public function toggleActive(DownloadableFile $downloadableFile)
    {
        $downloadableFile->update([
            'is_active' => !$downloadableFile->is_active,
        ]);

        return back()->with('success', 'ফাইলের স্ট্যাটাস আপডেট হয়েছে!');
    }

    public function destroy(DownloadableFile $downloadableFile)
    {
        $fullPath = public_path($downloadableFile->path);

        if (File::exists($fullPath)) {
            File::delete($fullPath);
        }

        $downloadableFile->delete();

        return back()->with('success', 'ফাইল সফলভাবে ডিলিট হয়েছে!');
    }
}
