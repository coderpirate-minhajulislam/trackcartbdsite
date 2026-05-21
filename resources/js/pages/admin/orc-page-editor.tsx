import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';
import { FileText, Smile, Search, Plus, Trash2, GripVertical } from 'lucide-react';

type Content = Record<string, string>;
type Props = { content: Content };

type FeatureCard = { icon: string; title: string; desc: string; btn: string; btnText: string };

function decodeUnicodeEscapes(value: string): string {
    if (!value.includes('\\u')) {
        return value;
    }

    return value.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)));
}

function sanitizeBtnText(value: string): string {
    const raw = (value ?? '').trim();
    if (!raw) {
        return '';
    }

    // Treat raw unicode token strings as empty so the placeholder is shown.
    if (/^([\\/]?u[0-9a-fA-F]{4}\s*)+$/i.test(raw)) {
        return '';
    }

    return decodeUnicodeEscapes(raw);
}

function parseCards(content: Content): FeatureCard[] {
    // New JSON-based storage
    if (content.feat_cards) {
        try {
            return (JSON.parse(content.feat_cards) as FeatureCard[]).map((c) => ({
                icon: c.icon ?? '',
                title: c.title ?? '',
                desc: c.desc ?? '',
                btn: c.btn ?? '',
                btnText: sanitizeBtnText(c.btnText ?? ''),
            }));
        } catch {}
    }
    // Legacy feat1/feat2/feat3 fallback
    const legacy: FeatureCard[] = [];
    for (let n = 1; n <= 9; n++) {
        if (content[`feat${n}_title`]) {
            legacy.push({
                icon:    content[`feat${n}_icon`]    ?? '',
                title:   content[`feat${n}_title`]   ?? '',
                desc:    content[`feat${n}_desc`]    ?? '',
                btn:     content[`feat${n}_btn`]     ?? '',
                btnText: '',
            });
        }
    }
    return legacy.length > 0 ? legacy : [{ icon: '', title: '', desc: '', btn: '', btnText: '' }];
}

function Field({
    label,
    hint,
    value,
    onChange,
    textarea = false,
    rows = 3,
    placeholder = '',
}: {
    label: string;
    hint?: string;
    value: string;
    onChange: (v: string) => void;
    textarea?: boolean;
    rows?: number;
    placeholder?: string;
}) {
    return (
        <div className="space-y-1">
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400">{label}</label>
            {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
            {textarea ? (
                <textarea
                    rows={rows}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
            ) : (
                <input
                    type="text"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
            )}
        </div>
    );
}

export default function OrcPageEditor() {
    const { content: initial } = usePage<Props>().props;
    const [content, setContent] = useState<Content>({ ...initial });
    const [cards, setCards]     = useState<FeatureCard[]>(() => parseCards(initial));
    const [saving, setSaving]   = useState(false);

    function set(key: string, value: string) {
        setContent((prev) => ({ ...prev, [key]: value }));
    }

    function addCard() {
        setCards((prev) => [...prev, { icon: '', title: '', desc: '', btn: '', btnText: '' }]);
    }

    function removeCard(i: number) {
        setCards((prev) => prev.filter((_, idx) => idx !== i));
    }

    function updateCard(i: number, field: keyof FeatureCard, value: string) {
        setCards((prev) => prev.map((c, idx) => idx === i ? { ...c, [field]: value } : c));
    }

    function moveCard(i: number, dir: -1 | 1) {
        setCards((prev) => {
            const arr = [...prev];
            const j = i + dir;
            if (j < 0 || j >= arr.length) return arr;
            [arr[i], arr[j]] = [arr[j], arr[i]];
            return arr;
        });
    }

    function handleSave(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);

        const normalizedCards = cards.map((card) => ({
            ...card,
            btnText: sanitizeBtnText(card.btnText),
        }));

        router.post(
            '/admin/orc-page-editor',
            { content: { ...content, feat_cards: JSON.stringify(normalizedCards) } },
            {
                onSuccess: () => toast.success('Order Ratio Checker page saved!'),
                onError: () => toast.error('Failed to save. Please try again.'),
                onFinish: () => setSaving(false),
            },
        );
    }

    return (
        <>
            <Head title="ORC Page Editor" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4 max-w-3xl">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Order Ratio Checker — Page Editor</h2>
                    <p className="text-muted-foreground">
                        Edit the hero section, feature cards, and SEO for the public Order Ratio Checker page.
                    </p>
                </div>

                <form onSubmit={handleSave} className="space-y-5">
                    {/* ── Hero Section ── */}
                    <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 dark:border-sidebar-border space-y-4">
                        <h3 className="flex items-center gap-2 text-sm font-semibold">
                            <FileText className="h-4 w-4 text-blue-500" />
                            Hero Section
                        </h3>
                        <Field label="Badge text" value={content.hero_badge ?? ''} onChange={(v) => set('hero_badge', v)} placeholder="e.g. ✅ Free Courier Order Ratio Checker" />
                        <Field label="Page Title" value={content.hero_title ?? ''} onChange={(v) => set('hero_title', v)} placeholder="e.g. Check Customer Order Ratio" />
                        <Field label="Subtitle" value={content.hero_subtitle ?? ''} onChange={(v) => set('hero_subtitle', v)} textarea rows={3} placeholder="Short description shown under the title…" />
                    </div>

                    {/* ── Feature Cards ── */}
                    <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 dark:border-sidebar-border space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="flex items-center gap-2 text-sm font-semibold">
                                <Smile className="h-4 w-4 text-green-500" />
                                Feature Cards
                                <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-xs font-normal text-muted-foreground">
                                    {cards.length} card{cards.length !== 1 ? 's' : ''}
                                </span>
                            </h3>
                            <button
                                type="button"
                                onClick={addCard}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700 transition-colors"
                            >
                                <Plus className="h-3.5 w-3.5" />
                                Add Card
                            </button>
                        </div>

                        {cards.length === 0 && (
                            <div className="rounded-lg border border-dashed border-muted-foreground/30 py-8 text-center text-sm text-muted-foreground">
                                No cards yet. Click <strong>Add Card</strong> to create one.
                            </div>
                        )}

                        {cards.map((card, i) => (
                            <div key={i} className="rounded-lg border border-dashed border-gray-200 dark:border-gray-700 bg-muted/30 p-4 space-y-3">
                                {/* Card header */}
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <GripVertical className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                                            Card {i + 1}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={() => moveCard(i, -1)}
                                            disabled={i === 0}
                                            className="rounded p-1 text-muted-foreground hover:bg-accent disabled:opacity-30"
                                            title="Move up"
                                        >
                                            ↑
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => moveCard(i, 1)}
                                            disabled={i === cards.length - 1}
                                            className="rounded p-1 text-muted-foreground hover:bg-accent disabled:opacity-30"
                                            title="Move down"
                                        >
                                            ↓
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => removeCard(i)}
                                            className="ml-1 rounded p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                            title="Remove card"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    <Field
                                        label="Icon (emoji)"
                                        value={card.icon}
                                        onChange={(v) => updateCard(i, 'icon', v)}
                                        placeholder="📦"
                                    />
                                    <Field
                                        label="Title"
                                        value={card.title}
                                        onChange={(v) => updateCard(i, 'title', v)}
                                        placeholder="e.g. All Major Couriers"
                                    />
                                </div>
                                <Field
                                    label="Description"
                                    value={card.desc}
                                    onChange={(v) => updateCard(i, 'desc', v)}
                                    textarea
                                    rows={2}
                                    placeholder="Short description for this card…"
                                />
                                <Field
                                    label="Button Link (URL)"
                                    hint="Custom URL. Leave blank to scroll to the search form."
                                    value={card.btn}
                                    onChange={(v) => updateCard(i, 'btn', v)}
                                    placeholder="https://example.com or #search-form"
                                />
                                <Field
                                    label="Button Text"
                                    hint={'Label shown on the button. Defaults to "চেক করুন" if blank.'}
                                    value={card.btnText}
                                    onChange={(v) => updateCard(i, 'btnText', v)}
                                    placeholder="চেক করুন"
                                />
                            </div>
                        ))}

                        {cards.length > 0 && (
                            <button
                                type="button"
                                onClick={addCard}
                                className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 dark:border-gray-600 py-2.5 text-sm text-muted-foreground hover:border-green-500 hover:text-green-600 transition-colors"
                            >
                                <Plus className="h-4 w-4" />
                                Add Another Card
                            </button>
                        )}
                    </div>

                    {/* ── SEO ── */}
                    <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 dark:border-sidebar-border space-y-4">
                        <h3 className="flex items-center gap-2 text-sm font-semibold">
                            <Search className="h-4 w-4 text-purple-500" />
                            SEO Settings
                        </h3>
                        <Field
                            label="Page Title (meta title)"
                            value={content.seo_title ?? ''}
                            onChange={(v) => set('seo_title', v)}
                            hint="Shown in browser tab and Google search results"
                        />
                        <Field
                            label="Meta Description"
                            value={content.seo_description ?? ''}
                            onChange={(v) => set('seo_description', v)}
                            textarea rows={3}
                            hint="Shown under the title in Google search results (150–160 chars recommended)"
                        />
                        <Field
                            label="Meta Keywords"
                            hint="Comma-separated keywords (optional)"
                            value={content.seo_keywords ?? ''}
                            onChange={(v) => set('seo_keywords', v)}
                            placeholder="keyword1, keyword2, keyword3"
                        />
                        <Field
                            label="OG Image URL"
                            hint="Image shown when shared on Facebook/WhatsApp (absolute URL)"
                            value={content.og_image ?? ''}
                            onChange={(v) => set('og_image', v)}
                            placeholder="https://yourdomain.com/images/og.jpg"
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-lg bg-primary px-5 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 disabled:opacity-60"
                        >
                            {saving ? 'Saving…' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}

OrcPageEditor.layout = {
    breadcrumbs: [
        { title: 'Admin Dashboard', href: '/admin/dashboard' },
        { title: 'ORC Page Editor', href: '/admin/orc-page-editor' },
    ],
};
