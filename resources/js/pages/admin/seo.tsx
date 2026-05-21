import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';
import {
    Globe,
    Share2,
    Twitter,
    ShieldCheck,
    Code2,
    Search,
    TrendingUp,
    ChevronDown,
    ChevronUp,
    CheckCircle2,
    Info,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
type SeoProps = { seo: Record<string, string> };

// ─── Helpers ──────────────────────────────────────────────────────────────────
function val(seo: Record<string, string>, group: string, key: string): string {
    return seo[`seo.${group}.${key}`] ?? '';
}

// ─── Field Component ──────────────────────────────────────────────────────────
function Field({
    label,
    hint,
    value,
    onChange,
    textarea = false,
    rows = 3,
    placeholder = '',
    maxLen,
}: {
    label: string;
    hint?: string;
    value: string;
    onChange: (v: string) => void;
    textarea?: boolean;
    rows?: number;
    placeholder?: string;
    maxLen?: number;
}) {
    const len = value.length;
    const over = maxLen !== undefined && len > maxLen;

    return (
        <div className="space-y-1">
            <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
                {maxLen !== undefined && (
                    <span className={`text-xs ${over ? 'text-red-500 font-semibold' : 'text-gray-400'}`}>
                        {len}/{maxLen}
                    </span>
                )}
            </div>
            {hint && <p className="text-xs text-gray-500 dark:text-gray-400">{hint}</p>}
            {textarea ? (
                <textarea
                    rows={rows}
                    value={value}
                    placeholder={placeholder}
                    onChange={e => onChange(e.target.value)}
                    className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-100 ${over ? 'border-red-400' : 'border-gray-300 dark:border-gray-600'}`}
                />
            ) : (
                <input
                    type="text"
                    value={value}
                    placeholder={placeholder}
                    onChange={e => onChange(e.target.value)}
                    className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-100 ${over ? 'border-red-400' : 'border-gray-300 dark:border-gray-600'}`}
                />
            )}
        </div>
    );
}

// ─── Select Component ─────────────────────────────────────────────────────────
function SelectField({
    label,
    hint,
    value,
    onChange,
    options,
}: {
    label: string;
    hint?: string;
    value: string;
    onChange: (v: string) => void;
    options: { value: string; label: string }[];
}) {
    return (
        <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
            {hint && <p className="text-xs text-gray-500 dark:text-gray-400">{hint}</p>}
            <select
                value={value}
                onChange={e => onChange(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
            >
                {options.map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                ))}
            </select>
        </div>
    );
}

// ─── Accordion Section ────────────────────────────────────────────────────────
function Section({
    icon: Icon,
    title,
    color,
    children,
    defaultOpen = false,
}: {
    icon: React.ElementType;
    title: string;
    color: string;
    children: React.ReactNode;
    defaultOpen?: boolean;
}) {
    const [open, setOpen] = useState(defaultOpen);

    return (
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900">
            <button
                type="button"
                onClick={() => setOpen(o => !o)}
                className="flex w-full items-center justify-between px-6 py-4 text-left"
            >
                <div className="flex items-center gap-3">
                    <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${color}`}>
                        <Icon className="h-5 w-5 text-white" />
                    </div>
                    <span className="text-base font-semibold text-gray-800 dark:text-gray-100">{title}</span>
                </div>
                {open ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
            </button>
            {open && (
                <div className="grid gap-4 border-t border-gray-100 px-6 pb-6 pt-4 dark:border-gray-700 sm:grid-cols-2">
                    {children}
                </div>
            )}
        </div>
    );
}

// ─── SERP Preview ─────────────────────────────────────────────────────────────
function SerpPreview({ title, description, url }: { title: string; description: string; url: string }) {
    const displayTitle = title || 'Your Page Title';
    const displayDesc = description || 'Your page description will appear here. Make it compelling to increase click-through rates.';
    const displayUrl = url || window.location.hostname;

    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
            <div className="mb-3 flex items-center gap-2">
                <Search className="h-4 w-4 text-blue-500" />
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Google SERP Preview</h3>
            </div>
            <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-4 dark:border-gray-600 dark:bg-gray-800">
                <p className="mb-1 truncate text-xs text-green-700 dark:text-green-400">{displayUrl}</p>
                <p className="mb-1 truncate text-lg leading-tight text-blue-700 underline dark:text-blue-400">
                    {displayTitle.length > 60 ? displayTitle.slice(0, 60) + '…' : displayTitle}
                </p>
                <p className="text-sm leading-snug text-gray-600 dark:text-gray-400">
                    {displayDesc.length > 160 ? displayDesc.slice(0, 160) + '…' : displayDesc}
                </p>
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-500">
                <span className={title.length > 60 ? 'text-red-500' : title.length > 50 ? 'text-amber-500' : 'text-green-600'}>
                    Title: {title.length}/60 chars {title.length > 60 ? '⚠ too long' : title.length < 30 ? '⚠ too short' : '✓ good'}
                </span>
                <span className={description.length > 160 ? 'text-red-500' : description.length > 140 ? 'text-amber-500' : 'text-green-600'}>
                    Desc: {description.length}/160 chars {description.length > 160 ? '⚠ too long' : description.length < 70 ? '⚠ too short' : '✓ good'}
                </span>
            </div>
        </div>
    );
}

// ─── SEO Score Widget ─────────────────────────────────────────────────────────
function SeoScore({ fields }: { fields: Record<string, string> }) {
    const checks = [
        { label: 'Meta Title', ok: (fields['meta_title'] ?? '').length >= 30 && (fields['meta_title'] ?? '').length <= 60 },
        { label: 'Meta Description', ok: (fields['meta_description'] ?? '').length >= 70 && (fields['meta_description'] ?? '').length <= 160 },
        { label: 'Meta Keywords', ok: (fields['meta_keywords'] ?? '').length > 0 },
        { label: 'Canonical URL', ok: (fields['canonical_url'] ?? '').length > 0 },
        { label: 'OG Title', ok: (fields['og_title'] ?? '').length > 0 },
        { label: 'OG Description', ok: (fields['og_description'] ?? '').length > 0 },
        { label: 'OG Image', ok: (fields['og_image'] ?? '').length > 0 },
        { label: 'Twitter Card', ok: (fields['twitter_card'] ?? '').length > 0 },
        { label: 'Google Analytics', ok: (fields['google_analytics_id'] ?? '').length > 0 },
        { label: 'Schema JSON-LD', ok: (fields['schema_json'] ?? '').length > 0 },
    ];

    const score = Math.round((checks.filter(c => c.ok).length / checks.length) * 100);
    const color = score >= 80 ? 'text-green-600' : score >= 50 ? 'text-amber-500' : 'text-red-500';
    const bar = score >= 80 ? 'bg-green-500' : score >= 50 ? 'bg-amber-400' : 'bg-red-400';

    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
            <div className="mb-3 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-purple-500" />
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">SEO Health Score</h3>
            </div>
            <div className="mb-3 flex items-end gap-2">
                <span className={`text-4xl font-bold ${color}`}>{score}</span>
                <span className="mb-1 text-gray-400">/100</span>
            </div>
            <div className="mb-4 h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                <div className={`h-2 rounded-full ${bar} transition-all`} style={{ width: `${score}%` }} />
            </div>
            <ul className="space-y-1.5">
                {checks.map(c => (
                    <li key={c.label} className="flex items-center gap-2 text-xs">
                        <CheckCircle2 className={`h-3.5 w-3.5 flex-shrink-0 ${c.ok ? 'text-green-500' : 'text-gray-300'}`} />
                        <span className={c.ok ? 'text-gray-700 dark:text-gray-300' : 'text-gray-400'}>{c.label}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function AdminSeo() {
    const { seo: initialSeo } = usePage<SeoProps>().props;

    const [saving, setSaving] = useState(false);

    // Flatten all seo fields into a single state map keyed by "group.key"
    const [fields, setFields] = useState<Record<string, string>>(() => {
        const groups = ['basic', 'og', 'twitter', 'verify', 'advanced'];
        const result: Record<string, string> = {};
        for (const g of groups) {
            const keysMap: Record<string, string[]> = {
                basic:    ['site_name', 'meta_title', 'meta_description', 'meta_keywords', 'canonical_url', 'robots'],
                og:       ['og_title', 'og_description', 'og_image', 'og_type', 'og_locale'],
                twitter:  ['twitter_card', 'twitter_title', 'twitter_description', 'twitter_image', 'twitter_site'],
                verify:   ['google_site_verification', 'google_analytics_id', 'google_tag_manager_id', 'bing_site_verification', 'facebook_app_id'],
                advanced: ['schema_json', 'custom_head_code'],
            };
            for (const k of keysMap[g]) {
                result[`${g}.${k}`] = initialSeo[`seo.${g}.${k}`] ?? '';
            }
        }
        return result;
    });

    const get = (group: string, key: string) => fields[`${group}.${key}`] ?? '';
    const set = (group: string, key: string) => (v: string) =>
        setFields(prev => ({ ...prev, [`${group}.${key}`]: v }));

    function handleSave() {
        setSaving(true);
        // Convert fields back to the format the backend expects: { "seo.group.key": value }
        const payload: Record<string, string> = {};
        for (const [k, v] of Object.entries(fields)) {
            const [group, ...rest] = k.split('.');
            payload[`seo.${group}.${rest.join('.')}`] = v;
        }
        router.post('/admin/seo', { seo: payload }, {
            onSuccess: () => toast.success('SEO settings saved successfully!'),
            onError: () => toast.error('Failed to save SEO settings.'),
            onFinish: () => setSaving(false),
        });
    }

    const basicFields = {
        meta_title: get('basic', 'meta_title'),
        meta_description: get('basic', 'meta_description'),
        meta_keywords: get('basic', 'meta_keywords'),
        canonical_url: get('basic', 'canonical_url'),
        og_title: get('og', 'og_title'),
        og_description: get('og', 'og_description'),
        og_image: get('og', 'og_image'),
        twitter_card: get('twitter', 'twitter_card'),
        google_analytics_id: get('verify', 'google_analytics_id'),
        schema_json: get('advanced', 'schema_json'),
    };

    return (
        <>
            <Head title="SEO Settings" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">SEO Settings</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Manage all on-page SEO signals to rank higher on Google and other search engines.
                        </p>
                    </div>
                    <button
                        type="button"
                        disabled={saving}
                        onClick={handleSave}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-blue-700 disabled:opacity-60"
                    >
                        {saving ? (
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        ) : null}
                        {saving ? 'Saving…' : 'Save Settings'}
                    </button>
                </div>

                {/* Info Banner */}
                <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-200">
                    <Info className="mt-0.5 h-4 w-4 flex-shrink-0" />
                    <p>
                        These settings control how your site appears in Google Search, social media previews, and analytics.
                        Properly configured SEO helps your site rank <strong>first on Google</strong>.
                    </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Left: Form sections */}
                    <div className="space-y-4 lg:col-span-2">

                        {/* ── Basic SEO ── */}
                        <Section icon={Globe} title="Basic SEO" color="bg-blue-500" defaultOpen>
                            <Field
                                label="Site Name"
                                hint="Shown in browser tab and structured data."
                                value={get('basic', 'site_name')}
                                onChange={set('basic', 'site_name')}
                                placeholder="TrackCart BD"
                            />
                            <Field
                                label="Meta Title"
                                hint="Ideal: 30–60 characters. Include your primary keyword."
                                value={get('basic', 'meta_title')}
                                onChange={set('basic', 'meta_title')}
                                placeholder="Buy & Track Products | TrackCart BD"
                                maxLen={60}
                            />
                            <div className="sm:col-span-2">
                                <Field
                                    label="Meta Description"
                                    hint="Ideal: 70–160 characters. Compelling summary with a call to action."
                                    value={get('basic', 'meta_description')}
                                    onChange={set('basic', 'meta_description')}
                                    textarea
                                    rows={3}
                                    placeholder="Discover and track the best products at the lowest prices. Sign up free on TrackCart BD today!"
                                    maxLen={160}
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <Field
                                    label="Meta Keywords"
                                    hint="Comma-separated keywords. Less critical for Google, still useful for Bing."
                                    value={get('basic', 'meta_keywords')}
                                    onChange={set('basic', 'meta_keywords')}
                                    placeholder="product tracker, price comparison, Bangladesh, online shopping"
                                />
                            </div>
                            <Field
                                label="Canonical URL"
                                hint="Your primary domain URL to prevent duplicate content."
                                value={get('basic', 'canonical_url')}
                                onChange={set('basic', 'canonical_url')}
                                placeholder="https://trackcartbd.com"
                            />
                            <SelectField
                                label="Robots Directive"
                                hint="Controls how search engines crawl your site."
                                value={get('basic', 'robots') || 'index, follow'}
                                onChange={set('basic', 'robots')}
                                options={[
                                    { value: 'index, follow', label: 'index, follow (Recommended)' },
                                    { value: 'index, nofollow', label: 'index, nofollow' },
                                    { value: 'noindex, follow', label: 'noindex, follow' },
                                    { value: 'noindex, nofollow', label: 'noindex, nofollow (Hides from Google)' },
                                ]}
                            />
                        </Section>

                        {/* ── Open Graph ── */}
                        <Section icon={Share2} title="Open Graph (Facebook / LinkedIn)" color="bg-indigo-500">
                            <Field
                                label="OG Title"
                                hint="Title shown when shared on Facebook/LinkedIn. Defaults to meta title."
                                value={get('og', 'og_title')}
                                onChange={set('og', 'og_title')}
                                placeholder="TrackCart BD – Track Products &amp; Save Money"
                                maxLen={60}
                            />
                            <div className="sm:col-span-2">
                                <Field
                                    label="OG Description"
                                    hint="Description shown in social previews. Defaults to meta description."
                                    value={get('og', 'og_description')}
                                    onChange={set('og', 'og_description')}
                                    textarea
                                    rows={2}
                                    maxLen={200}
                                    placeholder="Find the best deals and track prices across top Bangladeshi stores."
                                />
                            </div>
                            <Field
                                label="OG Image URL"
                                hint="Recommended 1200×630 px. Shown as thumbnail when shared."
                                value={get('og', 'og_image')}
                                onChange={set('og', 'og_image')}
                                placeholder="https://trackcartbd.com/og-image.jpg"
                            />
                            <SelectField
                                label="OG Type"
                                value={get('og', 'og_type') || 'website'}
                                onChange={set('og', 'og_type')}
                                options={[
                                    { value: 'website', label: 'website' },
                                    { value: 'article', label: 'article' },
                                    { value: 'product', label: 'product' },
                                ]}
                            />
                            <SelectField
                                label="OG Locale"
                                value={get('og', 'og_locale') || 'en_US'}
                                onChange={set('og', 'og_locale')}
                                options={[
                                    { value: 'en_US', label: 'English (US)' },
                                    { value: 'bn_BD', label: 'Bengali (Bangladesh)' },
                                ]}
                            />
                        </Section>

                        {/* ── Twitter Card ── */}
                        <Section icon={Twitter} title="Twitter / X Card" color="bg-sky-500">
                            <SelectField
                                label="Card Type"
                                hint="summary_large_image shows a big thumbnail — best for visibility."
                                value={get('twitter', 'twitter_card') || 'summary_large_image'}
                                onChange={set('twitter', 'twitter_card')}
                                options={[
                                    { value: 'summary_large_image', label: 'summary_large_image (Recommended)' },
                                    { value: 'summary', label: 'summary' },
                                ]}
                            />
                            <Field
                                label="Twitter Site Handle"
                                hint="Your Twitter/X username e.g. @trackcartbd"
                                value={get('twitter', 'twitter_site')}
                                onChange={set('twitter', 'twitter_site')}
                                placeholder="@trackcartbd"
                            />
                            <Field
                                label="Twitter Title"
                                value={get('twitter', 'twitter_title')}
                                onChange={set('twitter', 'twitter_title')}
                                placeholder="TrackCart BD"
                                maxLen={70}
                            />
                            <div className="sm:col-span-2">
                                <Field
                                    label="Twitter Description"
                                    value={get('twitter', 'twitter_description')}
                                    onChange={set('twitter', 'twitter_description')}
                                    textarea
                                    rows={2}
                                    maxLen={200}
                                    placeholder="Track prices across Bangladesh's top online stores."
                                />
                            </div>
                            <Field
                                label="Twitter Image URL"
                                hint="Recommended 1200×600 px."
                                value={get('twitter', 'twitter_image')}
                                onChange={set('twitter', 'twitter_image')}
                                placeholder="https://trackcartbd.com/twitter-card.jpg"
                            />
                        </Section>

                        {/* ── Verification & Analytics ── */}
                        <Section icon={ShieldCheck} title="Verification &amp; Analytics" color="bg-emerald-500">
                            <Field
                                label="Google Analytics 4 ID"
                                hint="Format: G-XXXXXXXXXX. Enables traffic tracking."
                                value={get('verify', 'google_analytics_id')}
                                onChange={set('verify', 'google_analytics_id')}
                                placeholder="G-XXXXXXXXXX"
                            />
                            <Field
                                label="Google Tag Manager ID"
                                hint="Format: GTM-XXXXXXX. Alternative to Analytics."
                                value={get('verify', 'google_tag_manager_id')}
                                onChange={set('verify', 'google_tag_manager_id')}
                                placeholder="GTM-XXXXXXX"
                            />
                            <Field
                                label="Google Search Console Verification"
                                hint="Paste the content value from the meta tag Google provides."
                                value={get('verify', 'google_site_verification')}
                                onChange={set('verify', 'google_site_verification')}
                                placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                            />
                            <Field
                                label="Bing Webmaster Verification"
                                hint="From Bing Webmaster Tools meta tag content."
                                value={get('verify', 'bing_site_verification')}
                                onChange={set('verify', 'bing_site_verification')}
                                placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                            />
                            <Field
                                label="Facebook App ID"
                                hint="Enables Facebook Insights for your domain."
                                value={get('verify', 'facebook_app_id')}
                                onChange={set('verify', 'facebook_app_id')}
                                placeholder="123456789012345"
                            />
                        </Section>

                        {/* ── Advanced ── */}
                        <Section icon={Code2} title="Advanced (Schema &amp; Custom Code)" color="bg-purple-500">
                            <div className="sm:col-span-2">
                                <Field
                                    label="JSON-LD Structured Data"
                                    hint="Paste valid Schema.org JSON-LD here. Helps Google show rich results (star ratings, FAQs, etc.)."
                                    value={get('advanced', 'schema_json')}
                                    onChange={set('advanced', 'schema_json')}
                                    textarea
                                    rows={8}
                                    placeholder={`{\n  "@context": "https://schema.org",\n  "@type": "WebSite",\n  "name": "TrackCart BD",\n  "url": "https://trackcartbd.com"\n}`}
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <Field
                                    label="Custom &lt;head&gt; Code"
                                    hint="Any extra HTML tags injected into &lt;head&gt; (e.g. Pinterest verification, custom fonts)."
                                    value={get('advanced', 'custom_head_code')}
                                    onChange={set('advanced', 'custom_head_code')}
                                    textarea
                                    rows={4}
                                    placeholder="<!-- extra head tags -->"
                                />
                            </div>
                        </Section>

                    </div>

                    {/* Right: Score + Preview */}
                    <div className="space-y-4">
                        <SeoScore fields={basicFields} />
                        <SerpPreview
                            title={get('basic', 'meta_title')}
                            description={get('basic', 'meta_description')}
                            url={get('basic', 'canonical_url')}
                        />

                        {/* Quick Tips */}
                        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
                            <div className="mb-3 flex items-center gap-2">
                                <TrendingUp className="h-4 w-4 text-orange-500" />
                                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Quick SEO Tips</h3>
                            </div>
                            <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
                                <li className="flex gap-1.5"><span className="text-green-500">✓</span> Keep title 30–60 chars with primary keyword first</li>
                                <li className="flex gap-1.5"><span className="text-green-500">✓</span> Meta description 70–160 chars, include a CTA</li>
                                <li className="flex gap-1.5"><span className="text-green-500">✓</span> Always set a canonical URL to avoid duplicate content</li>
                                <li className="flex gap-1.5"><span className="text-green-500">✓</span> Upload a 1200×630 OG image for rich social previews</li>
                                <li className="flex gap-1.5"><span className="text-green-500">✓</span> Add JSON-LD schema for FAQ, Organization, or WebSite</li>
                                <li className="flex gap-1.5"><span className="text-green-500">✓</span> Connect Google Analytics to measure traffic</li>
                                <li className="flex gap-1.5"><span className="text-green-500">✓</span> Submit sitemap in Google Search Console</li>
                                <li className="flex gap-1.5"><span className="text-green-500">✓</span> Robots: keep "index, follow" for all public pages</li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Bottom save */}
                <div className="flex justify-end pb-4">
                    <button
                        type="button"
                        disabled={saving}
                        onClick={handleSave}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow hover:bg-blue-700 disabled:opacity-60"
                    >
                        {saving ? (
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        ) : null}
                        {saving ? 'Saving…' : 'Save All SEO Settings'}
                    </button>
                </div>
            </div>
        </>
    );
}
