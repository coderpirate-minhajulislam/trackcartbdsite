import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Activity, AlertTriangle, CheckCircle2, Eye, EyeOff, FlaskConical, ToggleLeft, ToggleRight, Zap } from 'lucide-react';

type Props = {
    settings: {
        pixel_id: string;
        access_token: string;
        test_event_code: string;
        enabled: boolean;
    };
};

export default function MetaPixelSettings() {
    const { settings } = usePage<Props>().props;

    const [form, setForm] = useState({
        pixel_id:        settings.pixel_id ?? '',
        access_token:    settings.access_token ?? '',
        test_event_code: settings.test_event_code ?? '',
        enabled:         settings.enabled ?? true,
    });
    const [showToken, setShowToken] = useState(false);
    const [saving, setSaving]       = useState(false);

    function handleChange<K extends keyof typeof form>(field: K, value: typeof form[K]) {
        setForm((prev) => ({ ...prev, [field]: value }));
    }

    function handleSave(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        router.post(
            '/admin/meta-pixel',
            {
                pixel_id:        form.pixel_id,
                access_token:    form.access_token,
                test_event_code: form.test_event_code || null,
                enabled:         form.enabled,
            },
            {
                onSuccess: () => toast.success('Meta Pixel settings saved!'),
                onError:   (errors) => Object.values(errors).forEach((msg) => toast.error(msg as string)),
                onFinish:  () => setSaving(false),
            },
        );
    }

    return (
        <>
            <Head title="Meta Pixel Settings" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4 max-w-2xl">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Meta Pixel Settings</h2>
                    <p className="text-muted-foreground">
                        Configure browser pixel + server-side Conversions API for maximum event match quality.
                    </p>
                </div>

                {/* Status banner */}
                {form.enabled && form.pixel_id && !form.access_token && (
                    <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm dark:border-amber-700 dark:bg-amber-900/20">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                        <div>
                            <p className="font-semibold text-amber-800 dark:text-amber-300">Access Token missing — server events won't fire</p>
                            <p className="mt-0.5 text-amber-700 dark:text-amber-400">
                                Without the Conversions API token, only the browser pixel works. Browser pixels are often blocked by ad blockers, which means events may be lost. Set the Access Token to enable reliable server-side tracking.
                            </p>
                        </div>
                    </div>
                )}
                {form.enabled && form.pixel_id && form.access_token && (
                    <div className="flex items-center gap-3 rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-sm dark:border-green-700 dark:bg-green-900/20">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600 dark:text-green-400" />
                        <p className="font-medium text-green-800 dark:text-green-300">
                            Fully configured — browser pixel + server CAPI both active.
                        </p>
                    </div>
                )}

                <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 dark:border-sidebar-border">
                    <form onSubmit={handleSave} className="space-y-5">

                        {/* Enable / Disable toggle */}
                        <div className="flex items-center justify-between rounded-lg border border-input bg-background px-4 py-3">
                            <div>
                                <p className="text-sm font-medium">Enable Meta Pixel</p>
                                <p className="text-xs text-muted-foreground">
                                    Turns on both browser pixel and server-side CAPI events.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => handleChange('enabled', !form.enabled)}
                                className="flex items-center gap-1 text-sm font-medium"
                            >
                                {form.enabled ? (
                                    <ToggleRight className="h-6 w-6 text-primary" />
                                ) : (
                                    <ToggleLeft className="h-6 w-6 text-muted-foreground" />
                                )}
                                <span className={form.enabled ? 'text-primary' : 'text-muted-foreground'}>
                                    {form.enabled ? 'Enabled' : 'Disabled'}
                                </span>
                            </button>
                        </div>

                        {/* Pixel ID */}
                        <div className="space-y-1">
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                <Activity className="h-4 w-4" />
                                Pixel ID
                            </label>
                            <p className="text-xs text-muted-foreground">
                                Found in Meta Events Manager → Data Sources → your pixel → Settings.
                            </p>
                            <input
                                type="text"
                                value={form.pixel_id}
                                onChange={(e) => handleChange('pixel_id', e.target.value)}
                                placeholder="e.g. 1234567890123456"
                                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                                autoComplete="off"
                            />
                        </div>

                        {/* Access Token */}
                        <div className="space-y-1">
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                <Zap className="h-4 w-4" />
                                Conversions API Access Token
                            </label>
                            <p className="text-xs text-muted-foreground">
                                Events Manager → your pixel → Settings → Conversions API → Generate access token.
                                This token is <strong>never</strong> sent to the browser.
                            </p>
                            <div className="relative">
                                <input
                                    type={showToken ? 'text' : 'password'}
                                    value={form.access_token}
                                    onChange={(e) => handleChange('access_token', e.target.value)}
                                    placeholder="Paste your access token…"
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 pr-10 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                                    autoComplete="off"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowToken((v) => !v)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    tabIndex={-1}
                                >
                                    {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>

                        {/* Test Event Code */}
                        <div className="space-y-1">
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                <FlaskConical className="h-4 w-4" />
                                Test Event Code
                                <span className="ml-1 rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                                    Optional
                                </span>
                            </label>
                            <p className="text-xs text-muted-foreground">
                                Events Manager → Test Events tab → e.g. <span className="font-mono">TEST12345</span>.
                                Clear this field in production.
                            </p>
                            <input
                                type="text"
                                value={form.test_event_code}
                                onChange={(e) => handleChange('test_event_code', e.target.value)}
                                placeholder="TEST12345 (leave blank for production)"
                                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                                autoComplete="off"
                            />
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={saving || !form.pixel_id || !form.access_token}
                                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 disabled:opacity-60"
                            >
                                {saving ? 'Saving…' : 'Save Settings'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Info card */}
                <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 dark:border-sidebar-border">
                    <h3 className="text-sm font-semibold">How it works</h3>
                    <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                        <li>• <strong>Browser pixel</strong> fires events instantly on the client (PageView, ViewContent, Lead, Download).</li>
                        <li>• <strong>Server-side CAPI</strong> fires the same events from your server with the same <code>event_id</code> — Meta deduplicates them automatically.</li>
                        <li>• Server events include real IP, User-Agent, hashed email, phone, and fbp/fbc cookies for <strong>best Event Match Quality</strong>.</li>
                        <li>• Your access token is stored in the database and <strong>never exposed to the browser</strong>.</li>
                        <li>• Download events are tracked server-side automatically when a file is downloaded.</li>
                        <li>• Data freshness: server events are sent in real-time (no batch delay).</li>
                    </ul>
                </div>

                {/* Events tracked */}
                <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 dark:border-sidebar-border">
                    <h3 className="text-sm font-semibold">Events Tracked</h3>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                        {[
                            { name: 'PageView',              how: 'Browser + Server' },
                            { name: 'ViewContent',           how: 'Browser + Server' },
                            { name: 'Lead',                  how: 'Browser + Server' },
                            { name: 'CompleteRegistration',  how: 'Browser + Server' },
                            { name: 'Download',              how: 'Browser + Server' },
                        ].map(({ name, how }) => (
                            <div key={name} className="flex flex-col rounded-lg border border-input bg-background px-3 py-2">
                                <span className="text-xs font-medium">{name}</span>
                                <span className="text-[11px] text-muted-foreground">{how}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}

MetaPixelSettings.layout = {
    breadcrumbs: [
        { title: 'Admin Dashboard', href: '/admin/dashboard' },
        { title: 'Meta Pixel Settings', href: '/admin/meta-pixel' },
    ],
};
