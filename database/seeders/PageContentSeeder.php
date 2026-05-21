<?php

namespace Database\Seeders;

use App\Models\PageContent;
use Illuminate\Database\Seeder;

class PageContentSeeder extends Seeder
{
    public function run(): void
    {
        $steps = [
            [
                'num' => '৫', 'badge' => 'Smart Shield – Fraud Block', 'color' => 'red',
                'title_line1' => 'মাল্টিপল অর্ডার ব্লক', 'title_line2' => '& IP ব্লক সিস্টেম',
                'description' => 'একই ফোন নম্বর বা IP থেকে বারবার ফেক অর্ডার করা প্রতারকদের স্বয়ংক্রিয়ভাবে চিহ্নিত করুন এবং ব্লক করুন। রিয়েল-টাইম সতর্কতায় আপনার স্টোর সুরক্ষিত রাখুন।',
                'bullets' => [
                    ['icon' => '🚫', 'text' => 'একই নম্বর থেকে একাধিক অর্ডার অটো-ব্লক'],
                    ['icon' => '🌐', 'text' => 'সন্দেহজনক IP অ্যাড্রেস তাৎক্ষণিক ব্লক'],
                    ['icon' => '⚡', 'text' => 'রিয়েল-টাইম সতর্কতা নোটিফিকেশন'],
                    ['icon' => '📋', 'text' => 'ব্লক লিস্ট ম্যানেজমেন্ট ড্যাশবোর্ড'],
                ],
            ],
            [
                'num' => '৪', 'badge' => 'Courier Integration', 'color' => 'blue',
                'title_line1' => 'কুরিয়ার ইন্টিগ্রেশন', 'title_line2' => 'অর্ডার অটো-পুশ সিস্টেম',
                'description' => 'অর্ডার প্লেস হওয়ার সাথে সাথেই সরাসরি কুরিয়ার কোম্পানির সিস্টেমে অর্ডার ডিটেলস পাঠিয়ে দিন। ম্যানুয়াল এন্ট্রির ঝামেলা নেই, ভুল হওয়ার সুযোগ নেই।',
                'bullets' => [
                    ['icon' => '🚀', 'text' => 'অর্ডার প্লেসের সাথে সাথে কুরিয়ারে পুশ'],
                    ['icon' => '🔗', 'text' => 'Steadfast, Pathao, Redx সরাসরি সংযুক্ত'],
                    ['icon' => '📋', 'text' => 'ম্যানুয়াল এন্ট্রি সম্পূর্ণ বন্ধ'],
                    ['icon' => '✅', 'text' => 'ট্র্যাকিং নম্বর অটো-আপডেট'],
                ],
            ],
            [
                'num' => '১', 'badge' => 'Server Side Tracking', 'color' => 'blue',
                'title_line1' => 'সার্ভার সাইড ট্র্যাকিং', 'title_line2' => '& ইভেন্ট ম্যাচ কোয়ালিটি বুস্ট',
                'description' => 'Facebook CAPI (Conversion API) দিয়ে Server-Side থেকে সরাসরি ইভেন্ট পাঠান। iOS ১৪+ ব্লকের পরেও ১০০% কনভার্শন ডেটা পান এবং বিজ্ঞাপনের ROAS ২-৩ গুণ বাড়ান।',
                'bullets' => [
                    ['icon' => '📡', 'text' => 'Facebook CAPI Server-Side সংযুক্তি'],
                    ['icon' => '🎯', 'text' => 'Event Match Quality স্কোর উন্নতি'],
                    ['icon' => '🔒', 'text' => 'iOS ১৪+ এর পরেও নির্ভুল ডেটা'],
                    ['icon' => '💰', 'text' => 'বিজ্ঞাপনের ROAS ২-৩x বৃদ্ধি'],
                ],
            ],
            [
                'num' => '২', 'badge' => 'Order Ratio Check', 'color' => 'orange',
                'title_line1' => 'ফোন নম্বর দিয়ে', 'title_line2' => 'অর্ডার রেশিও বিশ্লেষণ',
                'description' => 'যে কোনো ফোন নম্বরের অর্ডার হিস্ট্রি বিশ্লেষণ করুন। ডেলিভারি সাফল্যের রেট, রিটার্নের সংখ্যা এবং ঝুঁকির মাত্রা দেখে অর্ডার গ্রহণ বা বাতিলের সিদ্ধান্ত নিন।',
                'bullets' => [
                    ['icon' => '🔎', 'text' => 'নম্বর সার্চে সম্পূর্ণ অর্ডার হিস্ট্রি'],
                    ['icon' => '📊', 'text' => 'রিটার্ন রেশিও স্বয়ংক্রিয় গণনা'],
                    ['icon' => '⚠️', 'text' => 'উচ্চ-ঝুঁকি নম্বর রিয়েল-টাইম সতর্কতা'],
                    ['icon' => '🛡️', 'text' => 'চেকআউটে ঝুঁকির নম্বর অটো-ফ্ল্যাগ'],
                ],
            ],
            [
                'num' => '৩', 'badge' => 'Advance Payment', 'color' => 'purple',
                'title_line1' => 'অ্যাডভান্স পেমেন্ট', 'title_line2' => 'COD ফ্রড প্রতিরোধ সিস্টেম',
                'description' => 'ঝুঁকিপূর্ণ কাস্টমারের জন্য COD অপশন বন্ধ করুন এবং অগ্রিম পেমেন্ট বাধ্যতামূলক করুন। বিকাশ, নগদ, রকেটে পেমেন্ট নিশ্চিত করে তারপর অর্ডার প্রসেস করুন।',
                'bullets' => [
                    ['icon' => '🔒', 'text' => 'ঝুঁকিপূর্ণ নম্বরে COD অপশন অটো-অফ'],
                    ['icon' => '💳', 'text' => 'বিকাশ / নগদ / রকেট অগ্রিম পেমেন্ট'],
                    ['icon' => '⚙️', 'text' => 'কাস্টম রুল: রেশিও অনুযায়ী COD নিয়ন্ত্রণ'],
                    ['icon' => '📉', 'text' => 'ফেক অর্ডার ৯০% পর্যন্ত হ্রাস নিশ্চিত'],
                ],
            ],
        ];

        $plans = [
            [
                'name' => 'স্টার্টার', 'price' => '৳১,২৯০', 'original_price' => '৳২,৫৯০',
                'discount' => '৫০%', 'period' => '/বছর', 'highlight' => false,
                'features' => ['Smart Shield (ফ্রড ব্লক)', 'কুরিয়ার ইন্টিগ্রেশন', 'অর্ডার রেশিও চেক', '১টি ওয়েবসাইট', 'ইমেইল সাপোর্ট'],
            ],
            [
                'name' => 'প্রো', 'price' => '৳২,৪৯০', 'original_price' => '৳৪,৯৯০',
                'discount' => '৫০%', 'period' => '/বছর', 'highlight' => true,
                'features' => ['সব স্টার্টার ফিচার', 'Facebook CAPI ট্র্যাকিং', 'অ্যাডভান্স পেমেন্ট COD', 'ইভেন্ট ম্যাচ কোয়ালিটি', 'প্রায়রিটি সাপোর্ট', '৩টি ওয়েবসাইট'],
            ],
            [
                'name' => 'এজেন্সি', 'price' => '৳৪,৯৯০', 'original_price' => '৳৯,৯৯০',
                'discount' => '৫০%', 'period' => '/বছর', 'highlight' => false,
                'features' => ['সব প্রো ফিচার', 'আনলিমিটেড ওয়েবসাইট', 'হোয়াইট-লেবেল রিপোর্ট', 'ডেডিকেটেড ম্যানেজার', '২৪/৭ ফোন সাপোর্ট'],
            ],
        ];

        $faqItems = [
            ['q' => 'Track Cart কি সব ধরনের WooCommerce স্টোরে কাজ করে?', 'a' => 'হ্যাঁ, Track Cart যেকোনো WooCommerce স্টোরে কাজ করে। আপনার শুধু একটি WordPress সাইট এবং WooCommerce প্লাগিন থাকলেই হবে।'],
            ['q' => 'প্লাগিন ইন্সটল করতে কি টেকনিক্যাল জ্ঞান দরকার?', 'a' => 'না! সহজ ৩ ধাপে ইন্সটল করুন: ডাউনলোড → আপলোড → অ্যাক্টিভেট। আমাদের সাপোর্ট টিম সর্বদা সহায়তার জন্য প্রস্তুত।'],
            ['q' => 'Facebook CAPI সেটআপ কি কঠিন?', 'a' => 'আমাদের ওয়ান-ক্লিক CAPI সেটআপ উইজার্ড দিয়ে মাত্র কয়েক মিনিটে সম্পন্ন করা যায়। বিস্তারিত ভিডিও গাইড পাওয়া যাচ্ছে।'],
            ['q' => 'কোন কুরিয়ার সার্ভিসগুলো সাপোর্ট করে?', 'a' => 'বর্তমানে Steadfast, Pathao, Redx, Paperfly এবং আরও কুরিয়ার সাপোর্টেড। নিয়মিত নতুন কুরিয়ার যুক্ত হচ্ছে।'],
            ['q' => 'মানি-ব্যাক গ্যারান্টি কীভাবে কাজ করে?', 'a' => '৩০ দিনের মধ্যে সন্তুষ্ট না হলে সম্পূর্ণ টাকা ফেরত দেওয়া হবে। কোনো প্রশ্ন করা হবে না।'],
        ];

        $reviewImages = [
            ['src' => '/images/reviews/review-1.jpg', 'alt' => 'কাস্টমার রিভিউ ১'],
            ['src' => '/images/reviews/review-2.jpg', 'alt' => 'কাস্টমার রিভিউ ২'],
            ['src' => '/images/reviews/review-3.jpg', 'alt' => 'কাস্টমার রিভিউ ৩'],
            ['src' => '/images/reviews/review-4.jpg', 'alt' => 'কাস্টমার রিভিউ ৪'],
            ['src' => '/images/reviews/review-5.jpg', 'alt' => 'কাস্টমার রিভিউ ৫'],
            ['src' => '/images/reviews/review-6.jpg', 'alt' => 'কাস্টমার রিভিউ ৬'],
        ];

        $rows = [
            // Topbar
            ['section' => 'topbar', 'key' => 'text', 'type' => 'text',
             'value' => '🎉 সীমিত সময়ের অফার! এখনই সাবস্ক্রাইব করুন এবং ৪০% ছাড় পান'],

            // Hero
            ['section' => 'hero', 'key' => 'badge',       'type' => 'text',     'value' => '✅ বাংলাদেশের #১ ই-কমার্স ম্যানেজমেন্ট প্লাগিন'],
            ['section' => 'hero', 'key' => 'title_line1', 'type' => 'text',     'value' => 'ফেক অর্ডার ও রিটার্ন কমিয়ে'],
            ['section' => 'hero', 'key' => 'title_line2', 'type' => 'text',     'value' => 'বাবসার প্রফিট বাড়ান'],
            ['section' => 'hero', 'key' => 'subtitle',    'type' => 'textarea', 'value' => 'আর্টিফিশিয়াল ইন্টেলিজেন্স ট্র্যাকিং সিস্টেম ব্যবহার করে ফেক অর্ডার সনাক্ত করুন এবং আপনার ব্যবসার আসল প্রফিট নিশ্চিত করুন। বাংলাদেশের ১০০০+ উদ্যোক্তার বিশ্বাসের জায়গা।'],
            ['section' => 'hero', 'key' => 'cta_primary',  'type' => 'text',    'value' => '🚀 স্পেশাল অফার নিন'],
            ['section' => 'hero', 'key' => 'cta_secondary','type' => 'text',    'value' => '▶ ভিডিও দেখুন'],
            ['section' => 'hero', 'key' => 'trust_text',   'type' => 'text',    'value' => '✓ কোনো ক্রেডিট কার্ড দরকার নেই  |  ✓ ৭ দিনের মানি-ব্যাক গ্যারান্টি'],

            // Offer Banner
            ['section' => 'offer_banner', 'key' => 'label',          'type' => 'text', 'value' => 'সীমিত সময়ের অফার'],
            ['section' => 'offer_banner', 'key' => 'title',          'type' => 'text', 'value' => 'লিমিটেড এক্সপ্রেস অফার!'],
            ['section' => 'offer_banner', 'key' => 'subtitle',       'type' => 'text', 'value' => 'এই অফারে সাবস্ক্রাইব করলে সমস্ত প্রিমিয়াম ফিচার পাবেন বিশেষ ছাড়ে'],
            ['section' => 'offer_banner', 'key' => 'original_price', 'type' => 'text', 'value' => '৳৪,৯৯০'],
            ['section' => 'offer_banner', 'key' => 'price',          'type' => 'text', 'value' => '৳২,৪৯০'],
            ['section' => 'offer_banner', 'key' => 'period',         'type' => 'text', 'value' => 'প্রতি বছর'],
            ['section' => 'offer_banner', 'key' => 'button_text',    'type' => 'text', 'value' => 'এখনই নিন →'],

            // Problem
            ['section' => 'problem', 'key' => 'badge',       'type' => 'text',     'value' => 'সবচেয়ে বড় সমস্যা'],
            ['section' => 'problem', 'key' => 'title',       'type' => 'text',     'value' => 'ফেক অর্ডার থামান, প্রফিট বাড়ান'],
            ['section' => 'problem', 'key' => 'subtitle',    'type' => 'text',     'value' => 'এক প্ল্যাটফর্মে সব সমাধান'],
            ['section' => 'problem', 'key' => 'description', 'type' => 'textarea', 'value' => 'আপনার ওয়ার্ডপ্রেস WooCommerce স্টোরে ফেক অর্ডার, রিটার্ন এবং হারানো কাস্টমারের সমস্যা সমাধান করতে Track Cart একটি সম্পূর্ণ অল-ইন-ওয়ান সমাধান।'],

            // Features
            ['section' => 'features', 'key' => 'label', 'type' => 'text', 'value' => '৫টি শক্তিশালী ফিচার'],
            ['section' => 'features', 'key' => 'title', 'type' => 'text', 'value' => 'ধাপে ধাপে আপনার ব্যবসা সুরক্ষিত করুন'],
            ['section' => 'features', 'key' => 'steps', 'type' => 'json', 'value' => json_encode($steps, JSON_UNESCAPED_UNICODE)],

            // Testimonials
            ['section' => 'testimonials', 'key' => 'title',    'type' => 'text', 'value' => 'যারা আমাদের উপর আস্থা রেখেছেন'],
            ['section' => 'testimonials', 'key' => 'subtitle', 'type' => 'text', 'value' => 'বাংলাদেশের সফল উদ্যোক্তাদের রিভিউ'],
            ['section' => 'testimonials', 'key' => 'images',   'type' => 'json', 'value' => json_encode($reviewImages, JSON_UNESCAPED_UNICODE)],

            // Pricing
            ['section' => 'pricing', 'key' => 'label',    'type' => 'text', 'value' => 'মূল্য পরিকল্পনা'],
            ['section' => 'pricing', 'key' => 'title',    'type' => 'text', 'value' => 'সহজ ও সাশ্রয়ী মূল্য'],
            ['section' => 'pricing', 'key' => 'subtitle', 'type' => 'text', 'value' => 'আপনার ব্যবসার আকার অনুযায়ী প্ল্যান বেছে নিন'],
            ['section' => 'pricing', 'key' => 'plans',    'type' => 'json', 'value' => json_encode($plans, JSON_UNESCAPED_UNICODE)],

            // FAQ
            ['section' => 'faq', 'key' => 'title',    'type' => 'text', 'value' => 'সাধারণ প্রশ্নোত্তর'],
            ['section' => 'faq', 'key' => 'subtitle', 'type' => 'text', 'value' => 'আপনার মনে যত প্রশ্ন আছে'],
            ['section' => 'faq', 'key' => 'items',    'type' => 'json', 'value' => json_encode($faqItems, JSON_UNESCAPED_UNICODE)],

            // Free Trial
            ['section' => 'trial', 'key' => 'title',       'type' => 'text',     'value' => '৭ দিনের ফ্রি ট্রায়াল'],
            ['section' => 'trial', 'key' => 'description', 'type' => 'textarea', 'value' => 'কোনো ক্রেডিট কার্ড ছাড়াই ৭ দিন সম্পূর্ণ বিনামূল্যে ব্যবহার করুন। পছন্দ না হলে কোনো চার্জ নেই।'],
            ['section' => 'trial', 'key' => 'button_text', 'type' => 'text',     'value' => 'ফ্রি ট্রায়াল শুরু করুন →'],

            // Final CTA
            ['section' => 'cta', 'key' => 'title',           'type' => 'text',     'value' => 'আজই শুরু করুন'],
            ['section' => 'cta', 'key' => 'description',     'type' => 'textarea', 'value' => 'বাংলাদেশের ১০০০+ উদ্যোক্তার পছন্দের প্লাগিন এখন আপনার স্টোরে যুক্ত করুন। ফেক অর্ডার শূন্যে নামিয়ে আসল প্রফিট নিশ্চিত করুন।'],
            ['section' => 'cta', 'key' => 'trust_text',      'type' => 'text',     'value' => '✓ কোনো ক্রেডিট কার্ড লাগবে না  |  ✓ ৭ দিনের ফ্রি ট্রায়াল'],
            ['section' => 'cta', 'key' => 'whatsapp_number', 'type' => 'text',     'value' => '8801XXXXXXXXX'],
            ['section' => 'cta', 'key' => 'whatsapp_text',   'type' => 'text',     'value' => 'WhatsApp করুন'],
            ['section' => 'cta', 'key' => 'email',           'type' => 'text',     'value' => 'support@trackcart.com.bd'],
            ['section' => 'cta', 'key' => 'contact_text',    'type' => 'text',     'value' => 'এখনই যোগাযোগ করুন'],

            // Footer
            ['section' => 'footer', 'key' => 'copyright', 'type' => 'text', 'value' => 'Track Cart. All rights reserved.'],
            ['section' => 'footer', 'key' => 'powered_by', 'type' => 'text', 'value' => 'Grow Ever'],
        ];

        foreach ($rows as $row) {
            PageContent::updateOrCreate(
                ['section' => $row['section'], 'key' => $row['key']],
                ['value' => $row['value'], 'type' => $row['type']]
            );
        }
    }
}
