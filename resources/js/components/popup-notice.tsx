import { useEffect, useState } from 'react';
import { Bell, X } from 'lucide-react';

type Props = {
    title: string;
    message: string;
    btnText: string;
};

const STORAGE_KEY = 'popup_notice_dismissed';

export function PopupNotice({ title, message, btnText }: Props) {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        // Show once per browser session
        if (!sessionStorage.getItem(STORAGE_KEY)) {
            setVisible(true);
        }
    }, []);

    function dismiss() {
        sessionStorage.setItem(STORAGE_KEY, '1');
        setVisible(false);
    }

    if (!visible) return null;

    return (
        <div
            className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="popup-notice-title"
        >
            <div className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                {/* Close button */}
                <button
                    onClick={dismiss}
                    className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-muted text-muted-foreground hover:bg-muted/80 transition-colors"
                    aria-label="Close"
                >
                    <X className="h-4 w-4" />
                </button>

                {/* Icon + title */}
                <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/40">
                        <Bell className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                    </div>
                    <h2
                        id="popup-notice-title"
                        className="text-lg font-bold leading-tight text-foreground"
                    >
                        {title}
                    </h2>
                </div>

                {/* Message */}
                <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
                    {message}
                </p>

                {/* Dismiss */}
                <button
                    onClick={dismiss}
                    className="mt-5 w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                    {btnText}
                </button>
            </div>
        </div>
    );
}
