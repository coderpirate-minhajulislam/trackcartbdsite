import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Bell, ToggleLeft, ToggleRight, MessageSquare, Type, CheckCircle2 } from 'lucide-react';

type Settings = {
    enabled: string;
    message: string;
    title: string;
    btn_text: string;
};

type Props = { settings: Settings };

export default function PopupNotice() {
    const { settings } = usePage<Props>().props;

    const [form, setForm] = useState({
        enabled:  settings.enabled ?? '1',
        message:  settings.message ?? '',
        title:    settings.title ?? '',
        btn_text: settings.btn_text ?? '',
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
            '/admin/popup-notice',
            { settings: form },
            {
                onSuccess: () => toast.success('Popup notice updated!'),
                onError:   (errors) => Object.values(errors).forEach((msg) => toast.error(msg as string)),
                onFinish:  () => setSaving(false),
            },
        );
    }

    return (
        <>
            <Head title="Popup Notice" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4 max-w-2xl">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Popup Notice</h2>
                    <p className="text-muted-foreground">
                        Edit the notice popup shown to every visitor when they first open the site.
                    </p>
                </div>

                {/* Preview */}
                <div className="rounded-xl border border-sidebar-border/70 bg-muted/30 p-5 dark:border-sidebar-border">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Preview</p>
                    <div className="rounded-xl border border-border bg-card p-5 shadow-lg max-w-sm mx-auto">
                        <div className="mb-3 flex items-center gap-2">
                            <Bell className="h-5 w-5 text-amber-500" />
                            <h3 className="font-bold text-base">{form.title || 'Notice Title'}</h3>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">{form.message || 'Notice message will appear here.'}</p>
                        <button
                            type="button"
                            className="mt-4 w-full rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
                        >
                            {form.btn_text || 'OK'}
                        </button>
                    </div>
                </div>

                <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 dark:border-sidebar-border">
                    <form onSubmit={handleSave} className="space-y-5">

                        {/* Enable toggle */}
                        <div className="flex items-center justify-between rounded-lg border border-input bg-background px-4 py-3">
                            <div>
                                <p className="text-sm font-medium">Enable Popup Notice</p>
                                <p className="text-xs text-muted-foreground">Show this notice to visitors when they land on the site.</p>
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
                                    {isEnabled ? 'Enabled' : 'Disabled'}
                                </span>
                            </button>
                        </div>

                        {/* Title */}
                        <div className="space-y-1">
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                <Type className="h-4 w-4" />
                                Popup Title
                            </label>
                            <input
                                type="text"
                                value={form.title}
                                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                                placeholder="e.g. গুরুত্বপূর্ণ নোটিশ"
                                maxLength={200}
                                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                            />
                        </div>

                        {/* Message */}
                        <div className="space-y-1">
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                <MessageSquare className="h-4 w-4" />
                                Notice Message
                            </label>
                            <textarea
                                value={form.message}
                                onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                                placeholder="Enter the notice message..."
                                rows={4}
                                maxLength={2000}
                                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40 resize-none"
                            />
                            <p className="text-xs text-muted-foreground text-right">{form.message.length}/2000</p>
                        </div>

                        {/* Button text */}
                        <div className="space-y-1">
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                <CheckCircle2 className="h-4 w-4" />
                                Dismiss Button Text
                            </label>
                            <input
                                type="text"
                                value={form.btn_text}
                                onChange={(e) => setForm((p) => ({ ...p, btn_text: e.target.value }))}
                                placeholder="e.g. বুঝেছি, ঠিক আছে"
                                maxLength={100}
                                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                            />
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

PopupNotice.layout = {
    breadcrumbs: [
        { title: 'Admin Dashboard', href: '/admin/dashboard' },
        { title: 'Popup Notice', href: '/admin/popup-notice' },
    ],
};
