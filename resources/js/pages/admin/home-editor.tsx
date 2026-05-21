import { Head, router, usePage } from '@inertiajs/react';
import { useState, useRef } from 'react';
import { toast } from 'sonner';

// ─── Types ────────────────────────────────────────────────────────────────────
type FieldMeta = { value: string; type: string };
type RawContent = Record<string, Record<string, FieldMeta>>;

type Step = {
    num: string; badge: string; color: string;
    title_line1: string; title_line2: string;
    description: string;
    bullets: { icon: string; text: string }[];
};
type Plan = {
    name: string; price: string; original_price: string;
    discount: string; period: string; highlight: boolean;
    features: string[];
};
type FaqItem = { q: string; a: string };
type ReviewImage = { src: string; alt: string };

// ─── Helpers ──────────────────────────────────────────────────────────────────
function parseJson<T>(val: string | undefined, fallback: T): T {
    try { return val ? (JSON.parse(val) as T) : fallback; } catch { return fallback; }
}

// ─── Reusable field components ────────────────────────────────────────────────
function Field({ label, value, onChange, textarea = false }: {
    label: string; value: string; onChange: (v: string) => void; textarea?: boolean;
}) {
    return (
        <div className="space-y-1">
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400">{label}</label>
            {textarea ? (
                <textarea
                    rows={3}
                    value={value}
                    onChange={e => onChange(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                />
            ) : (
                <input
                    type="text"
                    value={value}
                    onChange={e => onChange(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                />
            )}
        </div>
    );
}

// ─── Image Upload ─────────────────────────────────────────────────────────────
function ImageUpload({ label, src, onUploaded }: {
    label: string; src: string; onUploaded: (url: string) => void;
}) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);

    const handleFile = async (file: File) => {
        setUploading(true);
        const form = new FormData();
        form.append('image', file);
        try {
            const res = await fetch('/admin/home-editor/image', {
                method: 'POST',
                headers: { 'X-XSRF-TOKEN': decodeURIComponent(document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] ?? '') },
                body: form,
            });
            const json = await res.json() as { url: string };
            onUploaded(json.url);
            toast.success('Image uploaded');
        } catch {
            toast.error('Upload failed');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="space-y-1">
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400">{label}</label>
            <div className="flex items-center gap-3">
                {src && <img src={src} alt="" className="h-12 w-20 rounded object-cover border border-gray-200 dark:border-gray-600" />}
                <div>
                    <input ref={inputRef} type="file" accept="image/*" className="hidden"
                        onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
                    <button type="button" onClick={() => inputRef.current?.click()}
                        disabled={uploading}
                        className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700">
                        {uploading ? 'Uploading…' : 'Upload Image'}
                    </button>
                    {src && <p className="mt-1 text-xs text-gray-400 dark:text-gray-500 truncate max-w-48">{src}</p>}
                </div>
            </div>
        </div>
    );
}

// ─── Section wrapper ──────────────────────────────────────────────────────────
function SectionCard({ title, children, onSave, saving }: {
    title: string; children: React.ReactNode; onSave: () => void; saving: boolean;
}) {
    return (
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900">
            <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-bold text-gray-800 dark:text-gray-100">{title}</h3>
                <button
                    onClick={onSave}
                    disabled={saving}
                    className="rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                    {saving ? 'Saving…' : 'Save'}
                </button>
            </div>
            <div className="space-y-4">{children}</div>
        </div>
    );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function HomeEditor() {
    const { rawContent } = usePage<{ rawContent: RawContent }>().props;

    // Helper to get value from rawContent
    const raw = (section: string, key: string) =>
        rawContent[section]?.[key]?.value ?? '';

    // State helpers – each section has its own state object
    const [topbar, setTopbar] = useState({ text: raw('topbar', 'text') });
    const [hero, setHero] = useState({
        badge: raw('hero', 'badge'),
        title_line1: raw('hero', 'title_line1'),
        title_line2: raw('hero', 'title_line2'),
        subtitle: raw('hero', 'subtitle'),
        cta_primary: raw('hero', 'cta_primary'),
        cta_secondary: raw('hero', 'cta_secondary'),
        trust_text: raw('hero', 'trust_text'),
        video_url: raw('hero', 'video_url'),
    });
    const [offer, setOffer] = useState({
        label: raw('offer_banner', 'label'),
        title: raw('offer_banner', 'title'),
        subtitle: raw('offer_banner', 'subtitle'),
        original_price: raw('offer_banner', 'original_price'),
        price: raw('offer_banner', 'price'),
        period: raw('offer_banner', 'period'),
        button_text: raw('offer_banner', 'button_text'),
    });
    const [problem, setProblem] = useState({
        badge: raw('problem', 'badge'),
        title: raw('problem', 'title'),
        subtitle: raw('problem', 'subtitle'),
        description: raw('problem', 'description'),
    });
    const [featuresHeading, setFeaturesHeading] = useState({
        label: raw('features', 'label'),
        title: raw('features', 'title'),
    });
    const [steps, setSteps] = useState<Step[]>(
        parseJson(raw('features', 'steps'), [])
    );
    const [testimonials, setTestimonials] = useState({
        title: raw('testimonials', 'title'),
        subtitle: raw('testimonials', 'subtitle'),
    });
    const [reviewImages, setReviewImages] = useState<ReviewImage[]>(
        parseJson(raw('testimonials', 'images'), [])
    );
    const [pricingHeading, setPricingHeading] = useState({
        label: raw('pricing', 'label'),
        title: raw('pricing', 'title'),
        subtitle: raw('pricing', 'subtitle'),
    });
    const [plans, setPlans] = useState<Plan[]>(
        parseJson(raw('pricing', 'plans'), [])
    );
    const [faqHeading, setFaqHeading] = useState({
        title: raw('faq', 'title'),
        subtitle: raw('faq', 'subtitle'),
    });
    const [faqItems, setFaqItems] = useState<FaqItem[]>(
        parseJson(raw('faq', 'items'), [])
    );
    const [trial, setTrial] = useState({
        title: raw('trial', 'title'),
        description: raw('trial', 'description'),
        button_text: raw('trial', 'button_text'),
    });
    const [cta, setCta] = useState({
        title: raw('cta', 'title'),
        description: raw('cta', 'description'),
        trust_text: raw('cta', 'trust_text'),
        whatsapp_number: raw('cta', 'whatsapp_number'),
        whatsapp_text: raw('cta', 'whatsapp_text'),
        email: raw('cta', 'email'),
        contact_text: raw('cta', 'contact_text'),
    });
    const [timer, setTimer] = useState({
        hours: raw('timer', 'hours') || '2',
        minutes: raw('timer', 'minutes') || '14',
        seconds: raw('timer', 'seconds') || '44',
    });
    const [footer, setFooter] = useState({
        copyright: raw('footer', 'copyright'),
        powered_by: raw('footer', 'powered_by'),
    });

    const [saving, setSaving] = useState<string | null>(null);

    // Generic save function
    const save = (sectionId: string, content: Record<string, string>) => {
        setSaving(sectionId);
        router.post('/admin/home-editor', { content }, {
            preserveScroll: true,
            onSuccess: () => { toast.success('Saved!'); setSaving(null); },
            onError: () => { toast.error('Save failed'); setSaving(null); },
        });
    };

    // Active tab
    const [tab, setTab] = useState('topbar');

    const TABS = [
        { id: 'topbar', label: 'Topbar' },
        { id: 'hero', label: 'Hero' },
        { id: 'offer', label: 'Offer Banner' },
        { id: 'problem', label: 'Problem' },
        { id: 'features', label: 'Features' },
        { id: 'testimonials', label: 'Testimonials' },
        { id: 'pricing', label: 'Pricing' },
        { id: 'faq', label: 'FAQ' },
        { id: 'trial', label: 'Free Trial' },
        { id: 'cta', label: 'Final CTA' },
        { id: 'timer', label: 'Countdown Timer' },
        { id: 'footer', label: 'Footer' },
    ];

    // Keep admin feature-edit order aligned with the public homepage flow.
    const preferredFeatureOrder = [2, 3, 4, 1, 0];
    const orderedStepIndexes = [
        ...preferredFeatureOrder.filter(i => i < steps.length),
        ...steps.map((_, i) => i).filter(i => !preferredFeatureOrder.includes(i)),
    ];

    return (
        <>
            <Head title="Home Page Editor" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight">Home Page Editor</h2>
                        <p className="text-sm text-muted-foreground">Edit all sections of the public home page.</p>
                    </div>
                    <a href="/" target="_blank" rel="noopener noreferrer"
                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700">
                        View Home Page →
                    </a>
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-2 dark:border-gray-700">
                    {TABS.map(t => (
                        <button key={t.id} onClick={() => setTab(t.id)}
                            className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors ${
                                tab === t.id
                                    ? 'bg-blue-600 text-white'
                                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                            }`}>
                            {t.label}
                        </button>
                    ))}
                </div>

                {/* ── Topbar ── */}
                {tab === 'topbar' && (
                    <SectionCard title="Topbar" onSave={() => save('topbar', { 'topbar.text': topbar.text })} saving={saving === 'topbar'}>
                        <Field label="Topbar Text" value={topbar.text} onChange={v => setTopbar({ text: v })} />
                    </SectionCard>
                )}

                {/* ── Hero ── */}
                {tab === 'hero' && (
                    <SectionCard title="Hero Section" onSave={() => save('hero', Object.fromEntries(Object.entries(hero).map(([k, v]) => [`hero.${k}`, v])))} saving={saving === 'hero'}>
                        <Field label="Badge Text" value={hero.badge} onChange={v => setHero(h => ({ ...h, badge: v }))} />
                        <Field label="Title Line 1" value={hero.title_line1} onChange={v => setHero(h => ({ ...h, title_line1: v }))} />
                        <Field label="Title Line 2 (blue)" value={hero.title_line2} onChange={v => setHero(h => ({ ...h, title_line2: v }))} />
                        <Field label="Subtitle" value={hero.subtitle} onChange={v => setHero(h => ({ ...h, subtitle: v }))} textarea />
                        <Field label="Primary CTA Button" value={hero.cta_primary} onChange={v => setHero(h => ({ ...h, cta_primary: v }))} />
                        <Field label="Secondary CTA Button" value={hero.cta_secondary} onChange={v => setHero(h => ({ ...h, cta_secondary: v }))} />
                        <Field label="YouTube Video URL (paste full URL, e.g. https://youtu.be/xxx)" value={hero.video_url} onChange={v => setHero(h => ({ ...h, video_url: v }))} />
                        <Field label="Trust Text (below buttons)" value={hero.trust_text} onChange={v => setHero(h => ({ ...h, trust_text: v }))} />
                    </SectionCard>
                )}

                {/* ── Offer Banner ── */}
                {tab === 'offer' && (
                    <SectionCard title="Offer Banner" onSave={() => save('offer', Object.fromEntries(Object.entries(offer).map(([k, v]) => [`offer_banner.${k}`, v])))} saving={saving === 'offer'}>
                        <div className="grid grid-cols-2 gap-4">
                            <Field label="Section Label" value={offer.label} onChange={v => setOffer(o => ({ ...o, label: v }))} />
                            <Field label="Title" value={offer.title} onChange={v => setOffer(o => ({ ...o, title: v }))} />
                            <Field label="Original Price (crossed out)" value={offer.original_price} onChange={v => setOffer(o => ({ ...o, original_price: v }))} />
                            <Field label="Sale Price" value={offer.price} onChange={v => setOffer(o => ({ ...o, price: v }))} />
                            <Field label="Period" value={offer.period} onChange={v => setOffer(o => ({ ...o, period: v }))} />
                            <Field label="Button Text" value={offer.button_text} onChange={v => setOffer(o => ({ ...o, button_text: v }))} />
                        </div>
                        <Field label="Subtitle" value={offer.subtitle} onChange={v => setOffer(o => ({ ...o, subtitle: v }))} />
                    </SectionCard>
                )}

                {/* ── Problem ── */}
                {tab === 'problem' && (
                    <SectionCard title="Problem Statement Section" onSave={() => save('problem', Object.fromEntries(Object.entries(problem).map(([k, v]) => [`problem.${k}`, v])))} saving={saving === 'problem'}>
                        <Field label="Badge" value={problem.badge} onChange={v => setProblem(p => ({ ...p, badge: v }))} />
                        <Field label="Title" value={problem.title} onChange={v => setProblem(p => ({ ...p, title: v }))} />
                        <Field label="Subtitle (blue)" value={problem.subtitle} onChange={v => setProblem(p => ({ ...p, subtitle: v }))} />
                        <Field label="Description" value={problem.description} onChange={v => setProblem(p => ({ ...p, description: v }))} textarea />
                    </SectionCard>
                )}

                {/* ── Features ── */}
                {tab === 'features' && (
                    <div className="space-y-6">
                        <SectionCard title="Features Section Heading"
                            onSave={() => save('features-heading', { 'features.label': featuresHeading.label, 'features.title': featuresHeading.title })}
                            saving={saving === 'features-heading'}>
                            <Field label="Section Label" value={featuresHeading.label} onChange={v => setFeaturesHeading(f => ({ ...f, label: v }))} />
                            <Field label="Section Title" value={featuresHeading.title} onChange={v => setFeaturesHeading(f => ({ ...f, title: v }))} />
                        </SectionCard>

                        {orderedStepIndexes.map((stepIndex, displayIndex) => {
                            const step = steps[stepIndex];
                            return (
                            <SectionCard key={stepIndex} title={`Feature Step ${displayIndex + 1}`}
                                onSave={() => {
                                    setSaving(`step-${stepIndex}`);
                                    router.post('/admin/home-editor', {
                                        content: { 'features.steps': JSON.stringify(steps) }
                                    }, {
                                        preserveScroll: true,
                                        onSuccess: () => { toast.success('Step saved!'); setSaving(null); },
                                        onError: () => { toast.error('Save failed'); setSaving(null); },
                                    });
                                }}
                                saving={saving === `step-${stepIndex}`}>
                                <div className="grid grid-cols-2 gap-4">
                                    <Field label="Step Number" value={step.num} onChange={v => setSteps(ss => ss.map((s, i) => i === stepIndex ? { ...s, num: v } : s))} />
                                    <Field label="Badge Text" value={step.badge} onChange={v => setSteps(ss => ss.map((s, i) => i === stepIndex ? { ...s, badge: v } : s))} />
                                    <Field label="Color (red/blue/orange/purple)" value={step.color} onChange={v => setSteps(ss => ss.map((s, i) => i === stepIndex ? { ...s, color: v } : s))} />
                                </div>
                                <Field label="Title Line 1" value={step.title_line1} onChange={v => setSteps(ss => ss.map((s, i) => i === stepIndex ? { ...s, title_line1: v } : s))} />
                                <Field label="Title Line 2" value={step.title_line2} onChange={v => setSteps(ss => ss.map((s, i) => i === stepIndex ? { ...s, title_line2: v } : s))} />
                                <Field label="Description" value={step.description} onChange={v => setSteps(ss => ss.map((s, i) => i === stepIndex ? { ...s, description: v } : s))} textarea />
                                <div className="space-y-2">
                                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400">Bullet Points</label>
                                    {step.bullets.map((b, bi) => (
                                        <div key={bi} className="flex items-center gap-2">
                                            <input type="text" value={b.icon} placeholder="Icon"
                                                className="w-14 rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                                                onChange={e => setSteps(ss => ss.map((s, i) => i === stepIndex ? {
                                                    ...s, bullets: s.bullets.map((bb, bj) => bj === bi ? { ...bb, icon: e.target.value } : bb)
                                                } : s))} />
                                            <input type="text" value={b.text} placeholder="Bullet text"
                                                className="flex-1 rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                                                onChange={e => setSteps(ss => ss.map((s, i) => i === stepIndex ? {
                                                    ...s, bullets: s.bullets.map((bb, bj) => bj === bi ? { ...bb, text: e.target.value } : bb)
                                                } : s))} />
                                            <button type="button" onClick={() => setSteps(ss => ss.map((s, i) => i === stepIndex ? { ...s, bullets: s.bullets.filter((_, bj) => bj !== bi) } : s))}
                                                className="text-red-400 hover:text-red-600 text-sm px-1">✕</button>
                                        </div>
                                    ))}
                                    <button type="button"
                                        onClick={() => setSteps(ss => ss.map((s, i) => i === stepIndex ? { ...s, bullets: [...s.bullets, { icon: '✅', text: '' }] } : s))}
                                        className="text-xs text-blue-600 hover:underline">+ Add Bullet</button>
                                </div>
                            </SectionCard>
                        )})}
                    </div>
                )}

                {/* ── Testimonials ── */}
                {tab === 'testimonials' && (
                    <div className="space-y-6">
                        <SectionCard title="Testimonials Heading"
                            onSave={() => save('testimonials', { 'testimonials.title': testimonials.title, 'testimonials.subtitle': testimonials.subtitle })}
                            saving={saving === 'testimonials'}>
                            <Field label="Title" value={testimonials.title} onChange={v => setTestimonials(t => ({ ...t, title: v }))} />
                            <Field label="Subtitle" value={testimonials.subtitle} onChange={v => setTestimonials(t => ({ ...t, subtitle: v }))} />
                        </SectionCard>

                        <SectionCard title="Review Images"
                            onSave={() => {
                                setSaving('review-images');
                                router.post('/admin/home-editor', { content: { 'testimonials.images': JSON.stringify(reviewImages) } }, {
                                    preserveScroll: true,
                                    onSuccess: () => { toast.success('Saved!'); setSaving(null); },
                                    onError: () => { toast.error('Save failed'); setSaving(null); },
                                });
                            }}
                            saving={saving === 'review-images'}>
                            <div className="space-y-4">
                                {reviewImages.map((img, ii) => (
                                    <div key={ii} className="flex items-start gap-4 rounded-lg border border-gray-100 p-3 dark:border-gray-700">
                                        <div className="flex-1 space-y-2">
                                            <ImageUpload label={`Image ${ii + 1} (${img.alt})`} src={img.src}
                                                onUploaded={url => setReviewImages(imgs => imgs.map((im, j) => j === ii ? { ...im, src: url } : im))} />
                                            <Field label="Alt Text" value={img.alt}
                                                onChange={v => setReviewImages(imgs => imgs.map((im, j) => j === ii ? { ...im, alt: v } : im))} />
                                        </div>
                                        <button type="button"
                                            onClick={() => setReviewImages(imgs => imgs.filter((_, j) => j !== ii))}
                                            className="text-red-400 hover:text-red-600 text-sm mt-6">✕ Remove</button>
                                    </div>
                                ))}
                                <button type="button"
                                    onClick={() => setReviewImages(imgs => [...imgs, { src: '', alt: `কাস্টমার রিভিউ ${imgs.length + 1}` }])}
                                    className="text-sm text-blue-600 hover:underline">+ Add Image</button>
                            </div>
                        </SectionCard>
                    </div>
                )}

                {/* ── Pricing ── */}
                {tab === 'pricing' && (
                    <div className="space-y-6">
                        <SectionCard title="Pricing Section Heading"
                            onSave={() => save('pricing-heading', { 'pricing.label': pricingHeading.label, 'pricing.title': pricingHeading.title, 'pricing.subtitle': pricingHeading.subtitle })}
                            saving={saving === 'pricing-heading'}>
                            <Field label="Label" value={pricingHeading.label} onChange={v => setPricingHeading(p => ({ ...p, label: v }))} />
                            <Field label="Title" value={pricingHeading.title} onChange={v => setPricingHeading(p => ({ ...p, title: v }))} />
                            <Field label="Subtitle" value={pricingHeading.subtitle} onChange={v => setPricingHeading(p => ({ ...p, subtitle: v }))} />
                        </SectionCard>

                        {plans.map((plan, pi) => (
                            <SectionCard key={pi} title={`Plan: ${plan.name}`}
                                onSave={() => {
                                    setSaving(`plan-${pi}`);
                                    router.post('/admin/home-editor', { content: { 'pricing.plans': JSON.stringify(plans) } }, {
                                        preserveScroll: true,
                                        onSuccess: () => { toast.success('Saved!'); setSaving(null); },
                                        onError: () => { toast.error('Save failed'); setSaving(null); },
                                    });
                                }}
                                saving={saving === `plan-${pi}`}>
                                <div className="grid grid-cols-2 gap-4">
                                    <Field label="Plan Name" value={plan.name} onChange={v => setPlans(ps => ps.map((p, i) => i === pi ? { ...p, name: v } : p))} />
                                    <Field label="Price" value={plan.price} onChange={v => setPlans(ps => ps.map((p, i) => i === pi ? { ...p, price: v } : p))} />
                                    <Field label="Original Price (crossed)" value={plan.original_price} onChange={v => setPlans(ps => ps.map((p, i) => i === pi ? { ...p, original_price: v } : p))} />
                                    <Field label="Discount Badge" value={plan.discount} onChange={v => setPlans(ps => ps.map((p, i) => i === pi ? { ...p, discount: v } : p))} />
                                    <Field label="Period" value={plan.period} onChange={v => setPlans(ps => ps.map((p, i) => i === pi ? { ...p, period: v } : p))} />
                                    <div className="flex items-center gap-2 pt-5">
                                        <input type="checkbox" id={`highlight-${pi}`} checked={plan.highlight}
                                            onChange={e => setPlans(ps => ps.map((p, i) => i === pi ? { ...p, highlight: e.target.checked } : p))}
                                            className="h-4 w-4" />
                                        <label htmlFor={`highlight-${pi}`} className="text-sm font-semibold text-gray-600 dark:text-gray-400">Highlight (featured)</label>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400">Features List</label>
                                    {plan.features.map((f, fi) => (
                                        <div key={fi} className="flex items-center gap-2">
                                            <input type="text" value={f} placeholder="Feature"
                                                className="flex-1 rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                                                onChange={e => setPlans(ps => ps.map((p, i) => i === pi ? { ...p, features: p.features.map((ff, fj) => fj === fi ? e.target.value : ff) } : p))} />
                                            <button type="button"
                                                onClick={() => setPlans(ps => ps.map((p, i) => i === pi ? { ...p, features: p.features.filter((_, fj) => fj !== fi) } : p))}
                                                className="text-red-400 hover:text-red-600 text-sm">✕</button>
                                        </div>
                                    ))}
                                    <button type="button"
                                        onClick={() => setPlans(ps => ps.map((p, i) => i === pi ? { ...p, features: [...p.features, ''] } : p))}
                                        className="text-xs text-blue-600 hover:underline">+ Add Feature</button>
                                </div>
                            </SectionCard>
                        ))}

                        <button type="button"
                            onClick={() => setPlans(ps => [...ps, { name: 'New Plan', price: '৳০', original_price: '৳০', discount: '০%', period: '/বছর', highlight: false, features: [] }])}
                            className="rounded-lg border border-dashed border-blue-400 px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50 dark:border-blue-500 dark:text-blue-400 dark:hover:bg-blue-950">
                            + Add New Plan
                        </button>
                    </div>
                )}

                {/* ── FAQ ── */}
                {tab === 'faq' && (
                    <div className="space-y-6">
                        <SectionCard title="FAQ Section Heading"
                            onSave={() => save('faq-heading', { 'faq.title': faqHeading.title, 'faq.subtitle': faqHeading.subtitle })}
                            saving={saving === 'faq-heading'}>
                            <Field label="Title" value={faqHeading.title} onChange={v => setFaqHeading(f => ({ ...f, title: v }))} />
                            <Field label="Subtitle" value={faqHeading.subtitle} onChange={v => setFaqHeading(f => ({ ...f, subtitle: v }))} />
                        </SectionCard>

                        <SectionCard title="FAQ Items"
                            onSave={() => {
                                setSaving('faq-items');
                                router.post('/admin/home-editor', { content: { 'faq.items': JSON.stringify(faqItems) } }, {
                                    preserveScroll: true,
                                    onSuccess: () => { toast.success('Saved!'); setSaving(null); },
                                    onError: () => { toast.error('Save failed'); setSaving(null); },
                                });
                            }}
                            saving={saving === 'faq-items'}>
                            <div className="space-y-4">
                                {faqItems.map((item, fi) => (
                                    <div key={fi} className="rounded-lg border border-gray-100 p-3 space-y-2 dark:border-gray-700">
                                        <div className="flex items-start justify-between gap-2">
                                            <span className="text-xs font-bold text-gray-400 dark:text-gray-500">Q{fi + 1}</span>
                                            <button type="button" onClick={() => setFaqItems(items => items.filter((_, j) => j !== fi))}
                                                className="text-red-400 hover:text-red-600 text-sm">✕ Remove</button>
                                        </div>
                                        <Field label="Question" value={item.q} onChange={v => setFaqItems(items => items.map((it, j) => j === fi ? { ...it, q: v } : it))} />
                                        <Field label="Answer" value={item.a} onChange={v => setFaqItems(items => items.map((it, j) => j === fi ? { ...it, a: v } : it))} textarea />
                                    </div>
                                ))}
                                <button type="button"
                                    onClick={() => setFaqItems(items => [...items, { q: '', a: '' }])}
                                    className="text-sm text-blue-600 hover:underline">+ Add FAQ Item</button>
                            </div>
                        </SectionCard>
                    </div>
                )}

                {/* ── Free Trial ── */}
                {tab === 'trial' && (
                    <SectionCard title="Free Trial Section"
                        onSave={() => save('trial', Object.fromEntries(Object.entries(trial).map(([k, v]) => [`trial.${k}`, v])))}
                        saving={saving === 'trial'}>
                        <Field label="Title" value={trial.title} onChange={v => setTrial(t => ({ ...t, title: v }))} />
                        <Field label="Description" value={trial.description} onChange={v => setTrial(t => ({ ...t, description: v }))} textarea />
                        <Field label="Button Text" value={trial.button_text} onChange={v => setTrial(t => ({ ...t, button_text: v }))} />
                    </SectionCard>
                )}

                {/* ── Final CTA ── */}
                {tab === 'cta' && (
                    <SectionCard title="Final CTA Section"
                        onSave={() => save('cta', Object.fromEntries(Object.entries(cta).map(([k, v]) => [`cta.${k}`, v])))}
                        saving={saving === 'cta'}>
                        <Field label="Title" value={cta.title} onChange={v => setCta(c => ({ ...c, title: v }))} />
                        <Field label="Description" value={cta.description} onChange={v => setCta(c => ({ ...c, description: v }))} textarea />
                        <Field label="Trust Text" value={cta.trust_text} onChange={v => setCta(c => ({ ...c, trust_text: v }))} />
                        <div className="grid grid-cols-2 gap-4">
                            <Field label="WhatsApp Number" value={cta.whatsapp_number} onChange={v => setCta(c => ({ ...c, whatsapp_number: v }))} />
                            <Field label="WhatsApp Button Text" value={cta.whatsapp_text} onChange={v => setCta(c => ({ ...c, whatsapp_text: v }))} />
                            <Field label="Email Address" value={cta.email} onChange={v => setCta(c => ({ ...c, email: v }))} />
                            <Field label="Contact Button Text" value={cta.contact_text} onChange={v => setCta(c => ({ ...c, contact_text: v }))} />
                        </div>
                    </SectionCard>
                )}

                {/* ── Countdown Timer ── */}
                {tab === 'timer' && (
                    <SectionCard title="Countdown Timer"
                        onSave={() => save('timer', { 'timer.hours': timer.hours, 'timer.minutes': timer.minutes, 'timer.seconds': timer.seconds })}
                        saving={saving === 'timer'}>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Set the initial countdown shown in the Offer Banner. The timer counts down from this value when the page loads.</p>
                        <div className="grid grid-cols-3 gap-4">
                            <Field label="Hours" value={timer.hours} onChange={v => setTimer(t => ({ ...t, hours: v }))} />
                            <Field label="Minutes (0–59)" value={timer.minutes} onChange={v => setTimer(t => ({ ...t, minutes: v }))} />
                            <Field label="Seconds (0–59)" value={timer.seconds} onChange={v => setTimer(t => ({ ...t, seconds: v }))} />
                        </div>
                    </SectionCard>
                )}

                {/* ── Footer ── */}
                {tab === 'footer' && (
                    <SectionCard title="Footer"
                        onSave={() => save('footer', { 'footer.copyright': footer.copyright, 'footer.powered_by': footer.powered_by })}
                        saving={saving === 'footer'}>
                        <Field label="Copyright Text" value={footer.copyright} onChange={v => setFooter(f => ({ ...f, copyright: v }))} />
                        <Field label="Powered By" value={footer.powered_by} onChange={v => setFooter(f => ({ ...f, powered_by: v }))} />
                    </SectionCard>
                )}
            </div>
        </>
    );
}
