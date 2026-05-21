import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';
import { KeyRound, Globe, CheckCircle2, WifiOff, Wifi, Eye, EyeOff, Hash } from 'lucide-react';

type Props = {
    settings: {
        api_key: string;
        app_domain: string;
        daily_search_limit: string;
    };
};

export default function GroweverSettings() {
    const { settings } = usePage<Props>().props;

    const [form, setForm] = useState({
        api_key: settings.api_key ?? '',
        app_domain: settings.app_domain ?? '',
        daily_search_limit: settings.daily_search_limit ?? '50',
    });
    const [showKey, setShowKey] = useState(false);
    const [saving, setSaving] = useState(false);
    const [testing, setTesting] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState<null | 'ok' | 'fail'>(null);

    function handleChange(field: keyof typeof form, value: string) {
        setForm((prev) => ({ ...prev, [field]: value }));
        setConnectionStatus(null);
    }

    function handleSave(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        router.post(
            '/admin/growever-settings',
            {
                api_key: form.api_key,
                app_domain: form.app_domain,
                daily_search_limit: parseInt(form.daily_search_limit) || 50,
            },
            {
                onSuccess: () => toast.success('Growever API settings saved!'),
                onError: (errors) => {
                    Object.values(errors).forEach((msg) => toast.error(msg as string));
                },
                onFinish: () => setSaving(false),
            },
        );
    }

    async function handleTestConnection() {
        setTesting(true);
        setConnectionStatus(null);
        try {
            const res = await fetch('/order-ratio-checker/test-connection', {
                headers: { 'X-Requested-With': 'XMLHttpRequest' },
            });
            const data = await res.json();
            if (data.status === 'success' && data.data?.connected) {
                setConnectionStatus('ok');
                toast.success('Connection successful!');
            } else {
                setConnectionStatus('fail');
                toast.error(data.message ?? 'Connection failed.');
            }
        } catch {
            setConnectionStatus('fail');
            toast.error('Connection test failed.');
        } finally {
            setTesting(false);
        }
    }

    return (
        <>
            <Head title="Growever API Settings" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4 max-w-2xl">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Growever API Settings</h2>
                    <p className="text-muted-foreground">
                        Configure your Growever API key and domain for the Order Ratio Checker feature.
                    </p>
                </div>

                <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 dark:border-sidebar-border">
                    <form onSubmit={handleSave} className="space-y-5">
                        {/* API Key */}
                        <div className="space-y-1">
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                <KeyRound className="h-4 w-4" />
                                API Key
                            </label>
                            <p className="text-xs text-muted-foreground">
                                Your Bearer token from{' '}
                                <span className="font-mono text-xs">app.growever.bd</span>
                            </p>
                            <div className="relative">
                                <input
                                    type={showKey ? 'text' : 'password'}
                                    value={form.api_key}
                                    onChange={(e) => handleChange('api_key', e.target.value)}
                                    placeholder="Paste your API key here…"
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 pr-10 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                                    autoComplete="off"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowKey((v) => !v)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    tabIndex={-1}
                                >
                                    {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>

                        {/* App Domain */}
                        <div className="space-y-1">
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                <Globe className="h-4 w-4" />
                                Registered Domain
                            </label>
                            <p className="text-xs text-muted-foreground">
                                The domain registered on Growever (e.g.{' '}
                                <span className="font-mono text-xs">trackcartbd.com</span>)
                            </p>
                            <input
                                type="text"
                                value={form.app_domain}
                                onChange={(e) => handleChange('app_domain', e.target.value)}
                                placeholder="yourdomain.com"
                                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                        </div>

                        {/* Daily Search Limit */}
                        <div className="space-y-1">
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                <Hash className="h-4 w-4" />
                                Daily Search Limit (per IP)
                            </label>
                            <p className="text-xs text-muted-foreground">
                                Maximum number of searches allowed per IP address per day. Default: 50.
                            </p>
                            <input
                                type="number"
                                min={1}
                                max={10000}
                                value={form.daily_search_limit}
                                onChange={(e) => handleChange('daily_search_limit', e.target.value)}
                                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                        </div>

                        {/* Connection status indicator */}
                        {connectionStatus && (
                            <div
                                className={`flex items-center gap-2 rounded-lg p-3 text-sm ${
                                    connectionStatus === 'ok'
                                        ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                                        : 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400'
                                }`}
                            >
                                {connectionStatus === 'ok' ? (
                                    <CheckCircle2 className="h-4 w-4" />
                                ) : (
                                    <WifiOff className="h-4 w-4" />
                                )}
                                {connectionStatus === 'ok'
                                    ? 'API connection is working correctly.'
                                    : 'Connection failed. Check your API key and domain.'}
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex items-center gap-3 pt-2">
                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 disabled:opacity-60"
                            >
                                {saving ? 'Saving…' : 'Save Settings'}
                            </button>

                            <button
                                type="button"
                                onClick={handleTestConnection}
                                disabled={testing || !form.api_key}
                                className="flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium shadow hover:bg-accent disabled:opacity-60"
                            >
                                <Wifi className="h-4 w-4" />
                                {testing ? 'Testing…' : 'Test Connection'}
                            </button>
                        </div>

                        {!form.api_key && (
                            <p className="text-xs text-muted-foreground">
                                Save your API key first before testing the connection.
                            </p>
                        )}
                    </form>
                </div>

                <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 dark:border-sidebar-border">
                    <h3 className="text-sm font-semibold">How it works</h3>
                    <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                        <li>• Requests are made server-side with your API key as a Bearer token.</li>
                        <li>• Server-side calls include trusted domain signals via Referer and Origin headers.</li>
                        <li>• The Order Ratio Checker page is accessible by all visitors (no login required).</li>
                        <li>• Your API key is never exposed to the browser.</li>
                        <li>• Daily search limit is enforced per IP address and resets at midnight.</li>
                    </ul>
                </div>
            </div>
        </>
    );
}

GroweverSettings.layout = {
    breadcrumbs: [
        { title: 'Admin Dashboard', href: '/admin/dashboard' },
        { title: 'Growever API Settings', href: '/admin/growever-settings' },
    ],
};
