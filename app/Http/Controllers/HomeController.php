<?php

namespace App\Http\Controllers;

use App\Models\DownloadableFile;
use App\Models\PageContent;
use Inertia\Inertia;
use Inertia\Response;
use Laravel\Fortify\Features;

class HomeController extends Controller
{
    public function __invoke(): Response
    {
        $downloadFile = DownloadableFile::active()->latest()->first();

        // Gather all SEO settings from page_contents
        $seoRaw = PageContent::where('section', 'like', 'seo.%')
            ->get()
            ->mapWithKeys(fn ($item) => ["{$item->section}.{$item->key}" => $item->value])
            ->toArray();

        // Popup notice settings
        $popupDefaults = [
            'enabled'  => '1',
            'message'  => 'হারবাল প্রোডাক্ট, বেটিং সাইট এবং আন অথরাইজ সফটওয়্যার এইসব ক্যাটাগরি জন্য ব্যবহার করা নিষেধ।',
            'title'    => 'গুরুত্বপূর্ণ নোটিশ',
            'btn_text' => 'বুঝেছি, ঠিক আছে',
        ];
        $popupSaved = PageContent::where('section', 'popup_notice')
            ->get()
            ->mapWithKeys(fn ($item) => [$item->key => $item->value])
            ->toArray();
        $popup = array_merge($popupDefaults, $popupSaved);

        // API popup settings
        $apiPopupSaved = PageContent::where('section', 'api_popup')
            ->get()
            ->mapWithKeys(fn ($item) => [$item->key => $item->value])
            ->toArray();
        $apiPopup = ['enabled' => $apiPopupSaved['enabled'] ?? '1'];

        return Inertia::render('welcome', [
            'canRegister' => Features::enabled(Features::registration()),
            'content'     => PageContent::allFlat(),
            'downloadFile' => $downloadFile ? [
                'id' => $downloadFile->id,
                'name' => $downloadFile->name,
                'original_name' => $downloadFile->original_name,
                'size' => $downloadFile->size,
            ] : null,
            'seo'    => $seoRaw,
            'popup'  => $popup,
            'apiPopup' => $apiPopup,
        ]);
    }
}
