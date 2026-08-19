import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Code, ToggleLeft, ToggleRight } from 'lucide-react';

type Props = {
    settings: {
        enabled: string;
    };
};

export default function ApiPopupSettings() {
    const { settings } = usePage<Props>().props;

    const [form, setForm] = useState({
        enabled: settings.enabled ?? '1',
    });
    const [saving, setSaving] = useState(false);

    const isEnabled = form.enabled === '1';

    function toggle() {
        setForm((prev) => ({ ...prev, enabled: prev.enabled === '1' ? '0' : '1' }));
    }

    function handleSave(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        router.post(
            '/admin/api-popup-settings',
            { settings: form },
            {
                onSuccess: () => toast.success('API popup settings updated!'),
                onError: (errors) => Object.values(errors).forEach((msg) => toast.error(msg as string)),
                onFinish: () => setSaving(false),
            },
        );
    }

    return (
        <>
            <Head title="API Popup Settings" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4 max-w-2xl">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">API Popup Settings</h2>
                    <p className="text-muted-foreground">
                        Control the API login/register popup on the home page. When disabled, visitors see a WhatsApp support contact instead.
                    </p>
                </div>

                <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 dark:border-sidebar-border">
                    <form onSubmit={handleSave} className="space-y-5">
                        {/* Enable toggle */}
                        <div className="flex items-center justify-between rounded-lg border border-input bg-background px-4 py-3">
                            <div className="flex items-center gap-3">
                                <Code className="h-5 w-5 text-blue-500" />
                                <div>
                                    <p className="text-sm font-medium">Show API Login/Register Popup</p>
                                    <p className="text-xs text-muted-foreground">
                                        When enabled, the "API" button on the home page opens a login & register popup.
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={toggle}
                                className="flex items-center gap-1 text-sm font-medium"
                            >
                                {isEnabled ? (
                                    <ToggleRight className="h-6 w-6 text-primary" />
                                ) : (
                                    <ToggleLeft className="h-6 w-6 text-muted-foreground" />
                                )}
                                <span className={isEnabled ? 'text-primary' : 'text-muted-foreground'}>
                                    {isEnabled ? 'Active' : 'Inactive'}
                                </span>
                            </button>
                        </div>

                        {/* Status preview */}
                        <div className={`rounded-lg p-4 text-sm ${isEnabled ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400' : 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400'}`}>
                            {isEnabled ? (
                                <p>✓ API popup is <strong>active</strong>. Visitors can login and register from the home page.</p>
                            ) : (
                                <p>⚠ API popup is <strong>inactive</strong>. Visitors will see a WhatsApp support contact popup instead.</p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={saving}
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity disabled:opacity-60"
                        >
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}

ApiPopupSettings.layout = {
    breadcrumbs: [
        { title: 'Admin Dashboard', href: '/admin/dashboard' },
        { title: 'API Popup Settings', href: '/admin/api-popup-settings' },
    ],
};
