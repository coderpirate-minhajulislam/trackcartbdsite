import { Head } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { useMetaPixel } from '@/hooks/use-meta-pixel';
import { PopupNotice } from '@/components/popup-notice';

// ─── YouTube Video Modal ───────────────────────────────────────────────────
function getYouTubeEmbedUrl(url: string): string | null {
    try {
        const u = new URL(url);
        let id: string | null = null;
        if (u.hostname.includes('youtu.be')) id = u.pathname.slice(1);
        else if (u.hostname.includes('youtube.com')) id = u.searchParams.get('v');
        return id ? `https://www.youtube.com/embed/${id}?autoplay=1` : null;
    } catch { return null; }
}

function VideoModal({ url, onClose }: { url: string; onClose: () => void }) {
    const embedUrl = getYouTubeEmbedUrl(url);
    useEffect(() => {
        const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, [onClose]);
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-3xl rounded-2xl overflow-hidden shadow-2xl"
                onClick={e => e.stopPropagation()}
            >
                <button
                    onClick={onClose}
                    className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                >
                    ✕
                </button>
                {embedUrl ? (
                    <iframe
                        src={embedUrl}
                        className="h-[200px] w-full sm:h-[400px] md:h-[480px]"
                        allow="autoplay; encrypted-media"
                        allowFullScreen
                        title="ভিডিও"
                    />
                ) : (
                    <div className="flex h-48 items-center justify-center bg-gray-900 text-white">
                        <p>Invalid YouTube URL</p>
                    </div>
                )}
            </div>
        </div>
    );
}

// ─── Countdown Timer ─────────────────────────────────────────────────────────
function CountdownTimer({ initH = 2, initM = 14, initS = 44 }: { initH?: number; initM?: number; initS?: number }) {
    const target = useRef(Date.now() + initH * 3600000 + initM * 60000 + initS * 1000);
    const [time, setTime] = useState({ h: initH, m: initM, s: initS });

    useEffect(() => {
        const id = setInterval(() => {
            const diff = Math.max(0, target.current - Date.now());
            setTime({
                h: Math.floor(diff / 3600000),
                m: Math.floor((diff % 3600000) / 60000),
                s: Math.floor((diff % 60000) / 1000),
            });
        }, 1000);
        return () => clearInterval(id);
    }, []);

    const pad = (n: number) => String(n).padStart(2, '0');

    return (
        <div className="flex items-center gap-2">
            {[
                { label: 'ঘণ্টা', val: pad(time.h) },
                { label: 'মিনিট', val: pad(time.m) },
                { label: 'সেকেন্ড', val: pad(time.s) },
            ].map(({ label, val }) => (
                <div key={label} className="flex flex-col items-center">
                    <span className="flex h-12 w-14 items-center justify-center rounded-lg bg-[#1e3a8a] text-2xl font-bold text-white border border-white/20">
                        {val}
                    </span>
                    <span className="mt-1 text-xs text-white/80">{label}</span>
                </div>
            ))}
        </div>
    );
}

// ─── FAQ Item ─────────────────────────────────────────────────────────────────
function FaqItem({ q, a }: { q: string; a: string }) {
    const [open, setOpen] = useState(false);
    return (
        <div className="border-b border-gray-200">
            <button
                onClick={() => setOpen(!open)}
                className="flex w-full items-center justify-between py-4 text-left font-semibold text-gray-800 hover:text-[#1d4ed8]"
            >
                <span>{q}</span>
                <svg
                    className={`h-5 w-5 flex-shrink-0 text-[#1d4ed8] transition-transform ${open ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            {open && <p className="pb-4 text-sm leading-relaxed text-gray-600">{a}</p>}
        </div>
    );
}

// ─── Review Image Slider ──────────────────────────────────────────────────────
// To add real screenshots: place images in public/images/reviews/ and update the src paths below.
const DEFAULT_REVIEW_IMAGES = [
    { src: '/images/reviews/review-1.jpg', alt: 'কাস্টমার রিভিউ ১' },
    { src: '/images/reviews/review-2.jpg', alt: 'কাস্টমার রিভিউ ২' },
    { src: '/images/reviews/review-3.jpg', alt: 'কাস্টমার রিভিউ ৩' },
    { src: '/images/reviews/review-4.jpg', alt: 'কাস্টমার রিভিউ ৪' },
    { src: '/images/reviews/review-5.jpg', alt: 'কাস্টমার রিভিউ ৫' },
    { src: '/images/reviews/review-6.jpg', alt: 'কাস্টমার রিভিউ ৬' },
];

function ReviewImageSlider({ images }: { images: { src: string; alt: string }[] }) {
    const REVIEW_IMAGES = images.length > 0 ? images : DEFAULT_REVIEW_IMAGES;
    const [current, setCurrent] = useState(0);
    const total = REVIEW_IMAGES.length;

    // Auto-play
    useEffect(() => {
        const id = setInterval(() => setCurrent((c) => (c + 1) % total), 3500);
        return () => clearInterval(id);
    }, [total]);

    const prev = () => setCurrent((c) => (c - 1 + total) % total);
    const next = () => setCurrent((c) => (c + 1) % total);

    // Touch / mouse drag support
    const dragStart = useRef<number | null>(null);
    const onPointerDown = (e: React.PointerEvent) => {
        dragStart.current = e.clientX;
        // Capture the pointer so onPointerUp fires even when the finger
        // leaves the element – critical for reliable mobile swipe detection.
        e.currentTarget.setPointerCapture(e.pointerId);
    };
    const onPointerUp = (e: React.PointerEvent) => {
        if (dragStart.current === null) return;
        const diff = dragStart.current - e.clientX;
        if (diff > 40) next();
        else if (diff < -40) prev();
        dragStart.current = null;
    };
    const onPointerCancel = () => { dragStart.current = null; };

    // 3 visible on desktop
    const indices = [current % total, (current + 1) % total, (current + 2) % total];

    return (
        <div
            className="relative select-none"
            style={{ touchAction: 'pan-y' }}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerCancel}
        >
            {/* Desktop: 3 images */}
            <div className="hidden md:grid md:grid-cols-3 gap-5">
                {indices.map((imgIdx, pos) => {
                    const img = REVIEW_IMAGES[imgIdx];
                    return (
                        <div
                            key={`${imgIdx}-${pos}`}
                            className={`overflow-hidden rounded-2xl shadow-md border border-gray-100 transition-all duration-500 ${
                                pos === 1 ? 'scale-105 shadow-xl ring-2 ring-[#3b82f6]/40' : 'scale-100 opacity-80'
                            }`}
                        >
                            <ReviewImageCard img={img} />
                        </div>
                    );
                })}
            </div>

            {/* Mobile: 1 image */}
            <div className="md:hidden overflow-hidden rounded-2xl shadow-md border border-gray-100">
                <ReviewImageCard img={REVIEW_IMAGES[current]} />
            </div>

            {/* Controls */}
            <div className="mt-8 flex items-center justify-center gap-4">
                <button
                    onClick={prev}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm hover:bg-[#eff6ff] hover:border-[#3b82f6] transition-colors"
                >
                    <svg className="h-5 w-5 text-[#1d4ed8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </button>

                <div className="flex gap-2">
                    {REVIEW_IMAGES.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => setCurrent(i)}
                            className={`h-2 rounded-full transition-all duration-300 ${
                                i === current ? 'w-6 bg-[#2563eb]' : 'w-2 bg-gray-300'
                            }`}
                        />
                    ))}
                </div>

                <button
                    onClick={next}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm hover:bg-[#eff6ff] hover:border-[#3b82f6] transition-colors"
                >
                    <svg className="h-5 w-5 text-[#1d4ed8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                </button>
            </div>
        </div>
    );
}

function ReviewImageCard({ img }: { img: { src: string; alt: string } }) {
    const [errored, setErrored] = useState(false);
    return errored ? (
        // Placeholder shown until real screenshot is added
        <div className="flex h-64 w-full flex-col items-center justify-center gap-3 bg-gray-50">
            <svg className="h-10 w-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-xs font-medium text-gray-400">{img.alt}</p>
            <p className="text-xs text-gray-300">public{img.src}</p>
        </div>
    ) : (
        <img
            src={img.src}
            alt={img.alt}
            onError={() => setErrored(true)}
            className="h-64 w-full object-cover object-top"
        />
    );
}

// ─── Types ───────────────────────────────────────────────────────────────────
type PricingPlan = {
    name: string; price: string; original_price: string;
    discount: string; period: string; highlight: boolean;
    features: string[];
};
type FeatureStep = {
    num: string; badge: string; color: string;
    title_line1: string; title_line2: string;
    description: string;
    bullets: { icon: string; text: string }[];
};
type FaqEntry = { q: string; a: string };
type ReviewImg = { src: string; alt: string };

// Full class strings so Tailwind does NOT purge them
const STEP_COLORS: Record<string, { num: string; badge: string; title: string; bullet: string }> = {
    red:    { num: 'bg-red-100 text-red-600',         badge: 'bg-red-100 text-red-600',         title: 'text-red-500',    bullet: 'bg-red-50/50 border border-red-50' },
    blue:   { num: 'bg-[#dbeafe] text-[#1d4ed8]',    badge: 'bg-[#dbeafe] text-[#1d4ed8]',     title: 'text-[#2563eb]',  bullet: 'bg-[#eff6ff]' },
    orange: { num: 'bg-orange-100 text-orange-600',   badge: 'bg-orange-100 text-orange-700',   title: 'text-orange-500', bullet: 'bg-orange-50/60 border border-orange-50' },
    purple: { num: 'bg-purple-100 text-purple-600',   badge: 'bg-purple-100 text-purple-700',   title: 'text-purple-600', bullet: 'bg-purple-50/60 border border-purple-50' },
    green:  { num: 'bg-green-100 text-green-600',     badge: 'bg-green-100 text-green-700',     title: 'text-green-600',  bullet: 'bg-green-50/60 border border-green-50' },
};
function stepCol(color: string) { return STEP_COLORS[color] ?? STEP_COLORS.red; }

// ─── Growever API Auth ────────────────────────────────────────────────────────
const GROWEVER_BASE = 'https://app.growever.bd/api';
const STORAGE_KEY = 'growever_api_key';

type GroweverUser = {
    id: number;
    name: string;
    email: string;
    allowed_domain: string;
    api_key?: string;
    is_active: boolean;
    is_expired?: boolean;
    status_expires_at: string | null;
};

async function groweverLogin(email: string, password: string): Promise<GroweverUser> {
    const res = await fetch(`${GROWEVER_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.message ?? 'লগইন ব্যর্থ হয়েছে');
    return data.user as GroweverUser;
}

async function groweverRegister(fields: {
    name: string; email: string; password: string;
    password_confirmation: string; allowed_domain: string;
}): Promise<GroweverUser> {
    let res: Response;
    try {
        res = await fetch(`${GROWEVER_BASE}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(fields),
        });
    } catch {
        // Network error or CORS blocked on error response (e.g. 422 without CORS headers)
        throw new Error('NETWORK_OR_DOMAIN_TAKEN');
    }
    const data = await res.json();
    if (!res.ok) {
        if (data?.errors) {
            const msgs = Object.values(data.errors as Record<string, string[]>).flat();
            throw new Error(msgs.join(' '));
        }
        throw new Error(data?.message ?? 'রেজিস্ট্রেশন ব্যর্থ হয়েছে');
    }
    return data.user as GroweverUser;
}

async function groweverMe(apiKey: string): Promise<GroweverUser> {
    const res = await fetch(`${GROWEVER_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${apiKey}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.message ?? 'অ্যাকাউন্ট তথ্য লোড ব্যর্থ');
    return data.user as GroweverUser;
}

function GroweverApiModal({ onClose, waNumber }: { onClose: () => void; waNumber: string }) {
    const [tab, setTab] = useState<'login' | 'register'>('login');
    const [user, setUser] = useState<GroweverUser | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [registered, setRegistered] = useState(false);
    const pixel = useMetaPixel();

    // Login form
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');

    // Register form
    const [regName, setRegName] = useState('');
    const [regEmail, setRegEmail] = useState('');
    const [regPassword, setRegPassword] = useState('');
    const [regPasswordConf, setRegPasswordConf] = useState('');
    const [regDomain, setRegDomain] = useState('');

    const sanitizeDomain = (value: string): string => {
        let v = value.trim();
        // If it looks like a URL (has protocol or path/query), extract just the hostname
        if (v.includes('://') || v.startsWith('//')) {
            try {
                const url = new URL(v.startsWith('//') ? 'https:' + v : v);
                v = url.hostname;
            } catch {
                // Strip protocol manually
                v = v.replace(/^https?:\/\//i, '').replace(/^\/\//, '');
            }
        }
        // Remove any path, query string, or hash after the domain
        v = v.split('/')[0].split('?')[0].split('#')[0];
        return v;
    };

    // On open: check localStorage for existing key
    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            setLoading(true);
            groweverMe(stored)
                .then(u => { setUser({ ...u, api_key: stored }); })
                .catch(() => { localStorage.removeItem(STORAGE_KEY); })
                .finally(() => setLoading(false));
        }
    }, []);

    // Close on Escape
    useEffect(() => {
        const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, [onClose]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(''); setLoading(true);
        try {
            const u = await groweverLogin(loginEmail, loginPassword);
            if (u.api_key) localStorage.setItem(STORAGE_KEY, u.api_key);
            setUser(u);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'লগইন ব্যর্থ হয়েছে');
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(''); setLoading(true);
        try {
            await groweverRegister({
                name: regName, email: regEmail,
                password: regPassword, password_confirmation: regPasswordConf,
                allowed_domain: sanitizeDomain(regDomain),
            });
            setRegistered(true);
            pixel.trackLead('API Registration');
            pixel.trackCompleteRegistration();
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : '';
            if (msg === 'NETWORK_OR_DOMAIN_TAKEN') {
                setError('এই ডোমেইনটি ইতিমধ্যে নিবন্ধিত আছে। অন্য একটি ডোমেইন ব্যবহার করুন।');
            } else {
                setError(msg || 'রেজিস্ট্রেশন ব্যর্থ হয়েছে');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem(STORAGE_KEY);
        setUser(null);
        setLoginEmail(''); setLoginPassword('');
    };

    const inputCls = "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#2563eb] focus:outline-none focus:ring-1 focus:ring-[#2563eb]";

    return (
        <div
            className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 p-4"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-100 bg-linear-to-r from-[#1d4ed8] to-[#2563eb] px-6 py-4">
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20">
                            <svg className="h-4 w-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                            </svg>
                        </div>
                        <span className="font-bold text-white">Growever API</span>
                    </div>
                    <button onClick={onClose} className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors">
                        ✕
                    </button>
                </div>

                <div className="p-6">
                    {loading && !user && (
                        <div className="flex flex-col items-center gap-3 py-10">
                            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#2563eb] border-t-transparent" />
                            <p className="text-sm text-gray-500">লোড হচ্ছে...</p>
                        </div>
                    )}

                    {/* ── Dashboard (logged in) ── */}
                    {!loading && user && (
                        <div>
                            <div className="mb-4 flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#dbeafe] text-xl font-bold text-[#1d4ed8]">
                                    {user.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900">{user.name}</p>
                                    <p className="text-sm text-gray-500">{user.email}</p>
                                </div>
                            </div>

                            {/* Status badges */}
                            <div className="mb-4 flex gap-2 flex-wrap">
                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${user.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {user.is_active ? '✓ সক্রিয়' : '✗ নিষ্ক্রিয়'}
                                </span>
                                {user.is_expired && (
                                    <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">মেয়াদ উত্তীর্ণ</span>
                                )}
                                {!user.is_expired && user.status_expires_at && (
                                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#1d4ed8]">
                                        মেয়াদ: {new Date(user.status_expires_at).toLocaleDateString('bn-BD')}
                                    </span>
                                )}
                            </div>

                            {/* Info cards */}
                            <div className="space-y-2 mb-4">
                                {user.allowed_domain && (
                                    <div className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-2.5">
                                        <span className="text-xs font-medium text-gray-500">অনুমোদিত ডোমেইন</span>
                                        <span className="text-sm font-semibold text-gray-800">{user.allowed_domain}</span>
                                    </div>
                                )}
                                {user.api_key && user.is_active && (
                                    <div className="rounded-lg bg-gray-50 px-4 py-2.5">
                                        <p className="mb-1 text-xs font-medium text-gray-500">API Key</p>
                                        <div className="flex items-center gap-2">
                                            <code className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-xs font-mono text-gray-800 bg-white rounded border border-gray-200 px-2 py-1">
                                                {user.api_key.slice(0, 16)}••••••••{user.api_key.slice(-8)}
                                            </code>
                                            <button
                                                onClick={() => navigator.clipboard?.writeText(user.api_key ?? '')}
                                                className="shrink-0 rounded border border-gray-200 bg-white px-2 py-1 text-xs font-medium text-[#1d4ed8] hover:bg-[#eff6ff] transition-colors"
                                            >
                                                কপি
                                            </button>
                                        </div>
                                    </div>
                                )}
                                {!user.is_active && (
                                    <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 space-y-2">
                                        <p className="text-xs text-red-800">আপনার অ্যাকাউন্ট নিষ্ক্রিয় করা হয়েছে। মেয়াদ বাড়ানোর জন্য অ্যাডমিনের সাথে যোগাযোগ করুন।</p>
                                        <a
                                            href={`https://wa.me/${waNumber}?text=${encodeURIComponent(`আমার Growever API অ্যাকাউন্ট পুনরায় সক্রিয় করুন। Email: ${user.email}`)}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 rounded-lg bg-[#25d366] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1ebe59] transition-colors"
                                        >
                                            <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
                                            দ্রুত অ্যাকাউন্ট সক্রিয় করুন
                                        </a>
                                    </div>
                                )}
                            </div>

                            <button
                                onClick={handleLogout}
                                className="w-full rounded-lg border border-gray-200 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                            >
                                লগআউট
                            </button>
                        </div>
                    )}

                    {/* ── Auth forms ── */}
                    {!loading && !user && (
                        <>
                            {registered ? (
                                <div className="py-6 text-center">
                                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-3xl">✓</div>
                                    <h3 className="mb-2 text-lg font-bold text-gray-900">রেজিস্ট্রেশন সফল!</h3>
                                    <p className="mb-1 text-sm text-gray-600">আপনার অ্যাকাউন্ট তৈরি এবং স্বয়ংক্রিয়ভাবে সক্রিয় করা হয়েছে।</p>
                                    <p className="mb-4 text-xs text-green-700 font-semibold">✓ ৭ দিনের জন্য সক্রিয় — এখনই লগইন করে API Key পান।</p>
                                    <div className="flex flex-col items-center gap-2">
                                        <button
                                            onClick={() => { setRegistered(false); setTab('login'); setLoginEmail(regEmail); }}
                                            className="w-full rounded-lg bg-[#2563eb] py-2.5 text-sm font-bold text-white hover:bg-[#1d4ed8] transition-colors"
                                        >
                                            লগইন করুন
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    {/* Tabs */}
                                    <div className="mb-5 flex rounded-lg bg-gray-100 p-1">
                                        <button
                                            onClick={() => { setTab('login'); setError(''); }}
                                            className={`flex-1 rounded-md py-2 text-sm font-semibold transition-colors ${tab === 'login' ? 'bg-white text-[#1d4ed8] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                        >
                                            লগইন
                                        </button>
                                        <button
                                            onClick={() => { setTab('register'); setError(''); }}
                                            className={`flex-1 rounded-md py-2 text-sm font-semibold transition-colors ${tab === 'register' ? 'bg-white text-[#1d4ed8] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                        >
                                            নতুন অ্যাকাউন্ট
                                        </button>
                                    </div>

                                    {error && (
                                        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                            {error}
                                        </div>
                                    )}

                                    {/* Login Form */}
                                    {tab === 'login' && (
                                        <form onSubmit={handleLogin} className="space-y-3">
                                            <div>
                                                <label className="mb-1 block text-xs font-medium text-gray-700">ইমেইল</label>
                                                <input type="email" required value={loginEmail} onChange={e => setLoginEmail(e.target.value)} className={inputCls} placeholder="আপনার ইমেইল লিখুন" />
                                            </div>
                                            <div>
                                                <label className="mb-1 block text-xs font-medium text-gray-700">পাসওয়ার্ড</label>
                                                <input type="password" required value={loginPassword} onChange={e => setLoginPassword(e.target.value)} className={inputCls} placeholder="পাসওয়ার্ড লিখুন" />
                                            </div>
                                            <button
                                                type="submit"
                                                disabled={loading}
                                                className="mt-1 w-full rounded-lg bg-[#2563eb] py-2.5 text-sm font-bold text-white hover:bg-[#1d4ed8] disabled:opacity-60 transition-colors"
                                            >
                                                {loading ? 'লগইন হচ্ছে...' : 'লগইন করুন'}
                                            </button>
                                        </form>
                                    )}

                                    {/* Register Form */}
                                    {tab === 'register' && (
                                        <form onSubmit={handleRegister} className="space-y-3">
                                            <div>
                                                <label className="mb-1 block text-xs font-medium text-gray-700">নাম</label>
                                                <input type="text" required value={regName} onChange={e => setRegName(e.target.value)} className={inputCls} placeholder="আপনার পুরো নাম" />
                                            </div>
                                            <div>
                                                <label className="mb-1 block text-xs font-medium text-gray-700">ইমেইল</label>
                                                <input type="email" required value={regEmail} onChange={e => setRegEmail(e.target.value)} className={inputCls} placeholder="আপনার ইমেইল" />
                                            </div>
                                            <div className="grid grid-cols-2 gap-2">
                                                <div>
                                                    <label className="mb-1 block text-xs font-medium text-gray-700">পাসওয়ার্ড</label>
                                                    <input type="password" required minLength={8} value={regPassword} onChange={e => setRegPassword(e.target.value)} className={inputCls} placeholder="মিনিমাম ৮ অক্ষর" />
                                                </div>
                                                <div>
                                                    <label className="mb-1 block text-xs font-medium text-gray-700">পাসওয়ার্ড নিশ্চিত</label>
                                                    <input type="password" required value={regPasswordConf} onChange={e => setRegPasswordConf(e.target.value)} className={inputCls} placeholder="পুনরায় লিখুন" />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="mb-1 block text-xs font-medium text-gray-700">
                                                    অনুমোদিত ডোমেইন <span className="text-red-500">*</span>
                                                </label>
                                                <input type="text" required value={regDomain} onChange={e => setRegDomain(sanitizeDomain(e.target.value))} className={inputCls} placeholder="yoursite.com" />
                                                <p className="mt-1 text-xs text-gray-400"> API কল করবেন যে ডোমেইন থেকে</p>
                                            </div>
                                            <button
                                                type="submit"
                                                disabled={loading}
                                                className="mt-1 w-full rounded-lg bg-[#2563eb] py-2.5 text-sm font-bold text-white hover:bg-[#1d4ed8] disabled:opacity-60 transition-colors"
                                            >
                                                {loading ? 'রেজিস্ট্রেশন হচ্ছে...' : 'অ্যাকাউন্ট তৈরি করুন'}
                                            </button>
                                        </form>
                                    )}
                                </>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function Welcome({ content = {}, downloadFile = null, seo = {}, popup = {}, apiPopup = {} }: {
    content?: Record<string, string>;
    downloadFile?: { id: number; name: string; original_name: string; size: number } | null;
    seo?: Record<string, string>;
    popup?: Record<string, string>;
    apiPopup?: { enabled?: string };
}) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [apiModalOpen, setApiModalOpen] = useState(false);
    const [waSupportOpen, setWaSupportOpen] = useState(false);
    const isApiPopupEnabled = apiPopup?.enabled !== '0';

    // ─── Meta Pixel tracking ─────────────────────────────────────────────
    const pixel = useMetaPixel();
    useEffect(() => {
        pixel.trackPageView();
        pixel.trackViewContent('Home Page');
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Content helpers
    const c = (key: string, fallback: string) => content[key] ?? fallback;
    const cJson = <T,>(key: string, fallback: T): T => {
        try {
            return content[key] ? (JSON.parse(content[key]) as T) : fallback;
        } catch {
            return fallback;
        }
    };

    // Dynamic data
    const featureSteps = cJson<FeatureStep[]>('features.steps', []);
    const videoUrl = c('hero.video_url', '');
    const [videoOpen, setVideoOpen] = useState(false);
    const pricingPlans = cJson<PricingPlan[]>('pricing.plans', []);
    const faqItems     = cJson<FaqEntry[]>('faq.items', []);
    const reviewImages = cJson<ReviewImg[]>('testimonials.images', [
        { src: '/images/reviews/review-1.jpg', alt: 'কাস্টমার রিভিউ ১' },
        { src: '/images/reviews/review-2.jpg', alt: 'কাস্টমার রিভিউ ২' },
        { src: '/images/reviews/review-3.jpg', alt: 'কাস্টমার রিভিউ ৩' },
        { src: '/images/reviews/review-4.jpg', alt: 'কাস্টমার রিভিউ ৪' },
        { src: '/images/reviews/review-5.jpg', alt: 'কাস্টমার রিভিউ ৫' },
        { src: '/images/reviews/review-6.jpg', alt: 'কাস্টমার রিভিউ ৬' },
    ]);

    const waNumber = c('cta.whatsapp_number', '8801XXXXXXXXX');

    // SEO helpers
    const s = (group: string, key: string, fallback = '') => seo[`seo.${group}.${key}`] || fallback;

    const seoTitle       = s('basic', 'meta_title', 'Track Cart BD – ফেক অর্ডার ও রিটার্ন কমিয়ে বাবসার প্রফিট বাড়ান');
    const seoDesc        = s('basic', 'meta_description', 'Track Cart BD – ফেক অর্ডার ও রিটার্ন কমিয়ে বাবসার প্রফিট বাড়ান।');
    const seoKeywords    = s('basic', 'meta_keywords');
    const seoCanonical   = s('basic', 'canonical_url');
    const seoRobots      = s('basic', 'robots', 'index, follow');
    const ogTitle        = s('og', 'og_title', seoTitle);
    const ogDesc         = s('og', 'og_description', seoDesc);
    const ogImage        = s('og', 'og_image');
    const ogType         = s('og', 'og_type', 'website');
    const ogLocale       = s('og', 'og_locale', 'en_US');
    const twCard         = s('twitter', 'twitter_card', 'summary_large_image');
    const twTitle        = s('twitter', 'twitter_title', seoTitle);
    const twDesc         = s('twitter', 'twitter_description', seoDesc);
    const twImage        = s('twitter', 'twitter_image', ogImage);
    const twSite         = s('twitter', 'twitter_site');
    const googleVerify   = s('verify', 'google_site_verification');
    const bingVerify     = s('verify', 'bing_site_verification');
    const fbAppId        = s('verify', 'facebook_app_id');
    const gaId           = s('verify', 'google_analytics_id');
    const gtmId          = s('verify', 'google_tag_manager_id');
    const schemaJson     = s('advanced', 'schema_json');
    const customHead     = s('advanced', 'custom_head_code');

    const showPopup = popup.enabled !== '0';

    return (
        <>
            {showPopup && (
                <PopupNotice
                    title={popup.title ?? 'গুরুত্বপূর্ণ নোটিশ'}
                    message={popup.message ?? ''}
                    btnText={popup.btn_text ?? 'বুঝেছি, ঠিক আছে'}
                />
            )}
            <Head title={seoTitle}>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link
                    href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&display=swap"
                    rel="stylesheet"
                />
                {/* ── Basic SEO ── */}
                <meta name="description" content={seoDesc} />
                {seoKeywords  && <meta name="keywords" content={seoKeywords} />}
                <meta name="robots" content={seoRobots} />
                {seoCanonical && <link rel="canonical" href={seoCanonical} />}

                {/* ── Open Graph ── */}
                <meta property="og:type"        content={ogType} />
                <meta property="og:title"       content={ogTitle} />
                <meta property="og:description" content={ogDesc} />
                <meta property="og:locale"      content={ogLocale} />
                {seoCanonical && <meta property="og:url" content={seoCanonical} />}
                {ogImage      && <meta property="og:image" content={ogImage} />}
                {fbAppId      && <meta property="fb:app_id" content={fbAppId} />}

                {/* ── Twitter Card ── */}
                <meta name="twitter:card"        content={twCard} />
                <meta name="twitter:title"       content={twTitle} />
                <meta name="twitter:description" content={twDesc} />
                {twImage && <meta name="twitter:image" content={twImage} />}
                {twSite  && <meta name="twitter:site"  content={twSite} />}

                {/* ── Site Verification ── */}
                {googleVerify && <meta name="google-site-verification" content={googleVerify} />}
                {bingVerify   && <meta name="msvalidate.01"            content={bingVerify} />}

                {/* ── Google Analytics 4 ── */}
                {gaId && (
                    <>
                        <script async src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} />
                        <script
                            dangerouslySetInnerHTML={{
                                __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`,
                            }}
                        />
                    </>
                )}

                {/* ── Google Tag Manager ── */}
                {gtmId && (
                    <script
                        dangerouslySetInnerHTML={{
                            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`,
                        }}
                    />
                )}

                {/* ── JSON-LD Structured Data ── */}
                {schemaJson && (
                    <script
                        type="application/ld+json"
                        dangerouslySetInnerHTML={{ __html: schemaJson }}
                    />
                )}

                {/* ── Custom Head Code ── */}
                {customHead && (
                    <script dangerouslySetInnerHTML={{ __html: `/* custom */` }} />
                )}
            </Head>

            <div className="min-h-screen font-[Hind_Siliguri,sans-serif] text-gray-800">

                {/* Growever API Modal */}
                {apiModalOpen && <GroweverApiModal onClose={() => setApiModalOpen(false)} waNumber={waNumber} />}

                {/* WhatsApp Support Popup (when API popup is disabled) */}
                {waSupportOpen && (
                    <div
                        className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 p-4"
                        onClick={() => setWaSupportOpen(false)}
                    >
                        <div
                            className="relative w-full max-w-sm rounded-2xl bg-white shadow-2xl overflow-hidden"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between border-b border-gray-100 bg-linear-to-r from-[#25d366] to-[#1ebe59] px-6 py-4">
                                <div className="flex items-center gap-2">
                                    <svg className="h-5 w-5 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
                                    <span className="font-bold text-white">API সাপোর্ট</span>
                                </div>
                                <button onClick={() => setWaSupportOpen(false)} className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors">
                                    ✕
                                </button>
                            </div>
                            <div className="p-6 text-center">
                                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#dcfce7]">
                                    <svg className="h-8 w-8 text-[#25d366]" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
                                </div>
                                <h3 className="mb-2 text-lg font-bold text-gray-900">API সার্ভিস বর্তমানে নিষ্ক্রিয়</h3>
                                <p className="mb-5 text-sm text-gray-500">
                                    API অ্যাকাউন্ট তৈরি বা লগইনের জন্য অনুগ্রহ করে আমাদের সাপোর্ট টিমের সাথে WhatsApp এ যোগাযোগ করুন।
                                </p>
                                <a
                                    href={`https://wa.me/${waNumber}?text=${encodeURIComponent('আমি API অ্যাকাউন্ট সম্পর্কে জানতে চাই')}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25d366] px-6 py-3 text-base font-bold text-white shadow-lg hover:bg-[#1ebe59] transition-all"
                                >
                                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
                                    WhatsApp এ যোগাযোগ করুন
                                </a>
                            </div>
                        </div>
                    </div>
                )}

                {/* Topbar */}
                <div className="bg-[#2563eb] px-4 py-2 text-center text-xs sm:text-sm text-white">
                    {c('topbar.text', '🎉 সীমিত সময়ের অফার! এখনই সাবস্ক্রাইব করুন এবং ৪০% ছাড় পান')}
                </div>

                {/* Navbar */}
                <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white shadow-sm">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
                        <div className="flex items-center gap-2">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563eb] text-lg font-bold text-white">
                                TC
                            </div>
                            <span className="text-xl font-bold text-[#1d4ed8]">Track Cart BD</span>
                        </div>
                        <div className="hidden items-center gap-6 text-sm md:flex">
                            {downloadFile && (
                                <a
                                    href={`/download/${downloadFile.id}`}
                                    onClick={(e) => {
                                        if (pixel.isEnabled) {
                                            const eid = pixel.trackDownload(downloadFile.name, downloadFile.id);
                                            (e.currentTarget as HTMLAnchorElement).href = `/download/${downloadFile.id}?eid=${eid}`;
                                        }
                                    }}
                                    className="inline-flex items-center gap-2 rounded-lg bg-[#1d4ed8] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#1e40af] transition-colors"
                                >
                                    ডাউনলোড করুন
                                </a>
                            )}
                            <a href="/order-ratio-checker" className="hover:text-[#1d4ed8]">📊 অর্ডার রেশিও চেকার</a>
                            <button
                                onClick={() => isApiPopupEnabled ? setApiModalOpen(true) : setWaSupportOpen(true)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#2563eb] bg-[#eff6ff] px-3 py-1.5 text-sm font-semibold text-[#1d4ed8] hover:bg-[#dbeafe] transition-colors"
                            >
                                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                                </svg>
                                API
                            </button>
                        </div>
                        <div className="flex items-center gap-2">
                            <a
                                href={`https://wa.me/${waNumber}?text=${encodeURIComponent('Track Cart সম্পর্কে জানতে চাই')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => pixel.trackLead('WhatsApp')}
                                className="inline-flex items-center gap-2 rounded-lg bg-[#25d366] px-3 sm:px-4 py-2 text-sm font-semibold text-white hover:bg-[#1ebe59] transition-colors"
                            >
                                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                </svg>
                                <span className="hidden sm:inline">WhatsApp</span>
                            </a>
                            {/* Hamburger */}
                            <button
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                className="md:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                                aria-label="Toggle menu"
                            >
                                {mobileMenuOpen ? (
                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                ) : (
                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                    </svg>
                                )}
                            </button>
                        </div>
                    </div>
                    {/* Mobile menu dropdown */}
                    {mobileMenuOpen && (
                        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-1 shadow-lg">
                            {downloadFile && (
                                <a
                                    href={`/download/${downloadFile.id}`}
                                    onClick={(e) => {
                                        setMobileMenuOpen(false);
                                        if (pixel.isEnabled) {
                                            const eid = pixel.trackDownload(downloadFile.name, downloadFile.id);
                                            (e.currentTarget as HTMLAnchorElement).href = `/download/${downloadFile.id}?eid=${eid}`;
                                        }
                                    }}
                                    className="block py-3 text-sm font-semibold text-[#1d4ed8] hover:text-[#1e40af] border-b border-gray-50"
                                >
                                    ⬇ ডাউনলোড করুন
                                </a>
                            )}
                            <a href="/order-ratio-checker" onClick={() => setMobileMenuOpen(false)} className="block py-3 text-sm font-semibold text-gray-700 hover:text-[#1d4ed8] border-b border-gray-50">📊 অর্ডার রেশিও চেকার</a>
                            <button
                                onClick={() => { setMobileMenuOpen(false); isApiPopupEnabled ? setApiModalOpen(true) : setWaSupportOpen(true); }}
                                className="block w-full py-3 text-left text-sm font-semibold text-[#1d4ed8] hover:text-[#1e40af]"
                            >
                                🔌 API অ্যাকাউন্ট
                            </button>
                        </div>
                    )}
                </nav>

                {/* Hero */}
                <section className="bg-gradient-to-br from-[#eff6ff] via-white to-[#eff6ff] py-16 md:py-24">
                    <div className="mx-auto max-w-6xl px-4 text-center">
                        <span className="mb-4 inline-block rounded-full bg-[#3b82f6]/20 px-4 py-1 text-sm font-semibold text-[#1d4ed8]">
                            {c('hero.badge', '✅ বাংলাদেশের #১ ই-কমার্স ম্যানেজমেন্ট প্লাগিন')}
                        </span>
                        <h1 className="mb-4 text-2xl font-bold leading-tight text-gray-900 sm:text-4xl md:text-5xl">
                            {c('hero.title_line1', 'ফেক অর্ডার ও রিটার্ন কমিয়ে')}<br className="hidden sm:block" />{' '}
                            <span className="text-[#1d4ed8]">{c('hero.title_line2', 'বাবসার প্রফিট বাড়ান')}</span>
                        </h1>
                        <p className="mx-auto mb-8 max-w-2xl text-base sm:text-lg text-gray-600">
                            {c('hero.subtitle', 'আর্টিফিশিয়াল ইন্টেলিজেন্স ট্র্যাকিং সিস্টেম ব্যবহার করে ফেক অর্ডার সনাক্ত করুন এবং আপনার ব্যবসার আসল প্রফিট নিশ্চিত করুন। বাংলাদেশের ১০০০+ উদ্যোক্তার বিশ্বাসের জায়গা।')}
                        </p>
                        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                            <a href="#pricing-plans" className="inline-flex items-center gap-2 rounded-xl bg-[#f97316] px-8 py-3.5 text-lg font-bold text-white shadow-lg hover:bg-[#ea6c0a] transition-all">
                                {c('hero.cta_primary', '🚀 স্পেশাল অফার নিন')}
                            </a>
                            {videoUrl ? (
                                <button
                                    onClick={() => setVideoOpen(true)}
                                    className="inline-flex items-center gap-2 rounded-xl border-2 border-[#3b82f6] px-8 py-3.5 text-lg font-semibold text-[#1d4ed8] hover:bg-[#eff6ff] transition-all"
                                >
                                    {c('hero.cta_secondary', '▶ ভিডিও দেখুন')}
                                </button>
                            ) : (
                                <a href="#features" className="inline-flex items-center gap-2 rounded-xl border-2 border-[#3b82f6] px-8 py-3.5 text-lg font-semibold text-[#1d4ed8] hover:bg-[#eff6ff] transition-all">
                                    {c('hero.cta_secondary', '▶ ভিডিও দেখুন')}
                                </a>
                            )}
                        </div>
                        {videoOpen && videoUrl && <VideoModal url={videoUrl} onClose={() => setVideoOpen(false)} />}
                        <p className="mt-4 text-sm text-gray-400">
                            {c('hero.trust_text', '✓ কোনো ক্রেডিট কার্ড দরকার নেই | ✓ ৭ দিনের মানি-ব্যাক গ্যারান্টি')}
                        </p>

                        {/* Download Plugin Button */}
                        {downloadFile && (
                            <div className="mx-auto mt-8 max-w-3xl">
                                <div className="flex flex-col items-center gap-5 rounded-2xl border border-[#3b82f6]/30 bg-[#eff6ff] px-6 sm:px-8 py-5 md:flex-row">
                                    <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-[#2563eb]">
                                        <svg className="h-7 w-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <div className="text-center md:text-left flex-1">
                                        <h3 className="text-lg font-bold text-gray-900">{c('trial.title', '৭ দিনের ফ্রি ট্রায়াল')}</h3>
                                        <p className="mt-0.5 text-sm text-gray-600">
                                            {c('trial.description', 'কোনো ক্রেডিট কার্ড ছাড়াই ৭ দিন সম্পূর্ণ বিনামূল্যে ব্যবহার করুন। পছন্দ না হলে কোনো চার্জ নেই।')}
                                        </p>
                                    </div>
                                    <a
                                        href={`/download/${downloadFile.id}`}
                                        onClick={(e) => {
                                            if (pixel.isEnabled) {
                                                const eid = pixel.trackDownload(downloadFile.name, downloadFile.id);
                                                (e.currentTarget as HTMLAnchorElement).href = `/download/${downloadFile.id}?eid=${eid}`;
                                            }
                                        }}
                                        className="flex-shrink-0 inline-flex items-center gap-2 rounded-xl bg-[#2563eb] px-7 py-3 text-sm font-bold text-white shadow-lg hover:bg-[#1d4ed8] transition-all whitespace-nowrap"
                                    >
                                        {c('trial.button_text', 'ফ্রি ট্রায়াল শুরু করুন →')}
                                    </a>
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                {/* Offer Banner */}
                <section id="pricing" className="bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] py-10">
                    <div className="mx-auto max-w-6xl px-4">
                        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
                            <div className="text-white text-center md:text-left">
                                <p className="text-xs font-semibold uppercase tracking-wider text-white/60">{c('offer_banner.label', 'সীমিত সময়ের অফার')}</p>
                                <h2 className="mt-1 text-xl sm:text-2xl font-bold">{c('offer_banner.title', 'লিমিটেড এক্সপ্রেস অফার!')}</h2>
                                <p className="mt-1 text-sm text-white/80">{c('offer_banner.subtitle', 'এই অফারে সাবস্ক্রাইব করলে সমস্ত প্রিমিয়াম ফিচার পাবেন বিশেষ ছাড়ে')}</p>
                            </div>
                            <div className="flex items-center gap-6 flex-wrap justify-center">
                                <CountdownTimer
                                    initH={parseInt(c('timer.hours', '2')) || 2}
                                    initM={parseInt(c('timer.minutes', '14')) || 14}
                                    initS={parseInt(c('timer.seconds', '44')) || 44}
                                />
                                <div className="text-center text-white">
                                    <p className="text-sm line-through text-white/50">{c('offer_banner.original_price', '৳৪,৯৯০')}</p>
                                    <p className="text-4xl font-bold">{c('offer_banner.price', '৳২,৪৯০')}</p>
                                    <p className="text-xs text-white/70">{c('offer_banner.period', 'প্রতি বছর')}</p>
                                </div>
                                <a href="#pricing-plans" className="rounded-xl bg-[#f97316] px-6 py-3 font-bold text-white hover:bg-[#ea6c0a] transition-colors whitespace-nowrap">
                                    {c('offer_banner.button_text', 'এখনই নিন →')}
                                </a>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Problem Statement */}
                <section className="bg-gray-50 py-16">
                    <div className="mx-auto max-w-4xl px-4 text-center">
                        <span className="mb-3 inline-block rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-600">{c('problem.badge', 'সবচেয়ে বড় সমস্যা')}</span>
                        <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl md:text-4xl">{c('problem.title', 'ফেক অর্ডার থামান, প্রফিট বাড়ান')}</h2>
                        <p className="mt-3 text-xl font-semibold text-[#1d4ed8]">{c('problem.subtitle', 'এক প্ল্যাটফর্মে সব সমাধান')}</p>
                        <p className="mx-auto mt-4 max-w-2xl text-gray-600">
                            {c('problem.description', 'আপনার ওয়ার্ডপ্রেস WooCommerce স্টোরে ফেক অর্ডার, রিটার্ন এবং হারানো কাস্টমারের সমস্যা সমাধান করতে Track Cart একটি সম্পূর্ণ অল-ইন-ওয়ান সমাধান।')}
                        </p>
                    </div>
                </section>

                {/* Features */}
                <section id="features" className="bg-white py-16">
                    <div className="mx-auto flex max-w-6xl flex-col px-4">

                        {/* Step Labels */}
                        <div className="mb-16 text-center">
                            <p className="text-sm font-semibold uppercase tracking-widest text-[#1d4ed8]">{c('features.label', '৫টি শক্তিশালী ফিচার')}</p>
                            <h2 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl md:text-4xl">{c('features.title', 'ধাপে ধাপে আপনার ব্যবসা সুরক্ষিত করুন')}</h2>
                        </div>

                        {/* ── Step 1 ── */}
                        {(() => { const s = featureSteps[0]; const col = stepCol(s?.color ?? 'red'); const bullets = s?.bullets?.length ? s.bullets : [{icon:'🚫',text:'একই নম্বর থেকে একাধিক অর্ডার অটো-ব্লক'},{icon:'🌐',text:'সন্দেহজনক IP অ্যাড্রেস তাৎক্ষণিক ব্লক'},{icon:'⚡',text:'রিয়েল-টাইম সতর্কতা নোটিফিকেশন'},{icon:'📋',text:'ব্লক লিস্ট ম্যানেজমেন্ট ড্যাশবোর্ড'}]; return (
                        <div className="order-5 mb-20 grid items-center gap-12 md:grid-cols-2">
                            <div>
                                <div className="mb-4 flex items-center gap-3">
                                    <span className={`flex h-8 w-8 items-center justify-center rounded-full ${col.num} text-sm font-bold`}>{s?.num ?? '৫'}</span>
                                    <span className={`rounded-full ${col.badge} px-3 py-1 text-xs font-semibold`}>{s?.badge ?? 'Smart Shield – Fraud Block'}</span>
                                </div>
                                <h3 className="mb-4 text-xl font-bold text-gray-900 sm:text-2xl md:text-3xl">
                                    {s?.title_line1 ?? 'মাল্টিপল অর্ডার ব্লক'}<br />
                                    <span className={col.title}>{s?.title_line2 ?? '& IP ব্লক সিস্টেম'}</span>
                                </h3>
                                <p className="mb-6 text-gray-600 leading-relaxed">{s?.description ?? 'একই ফোন নম্বর বা IP থেকে বারবার ফেক অর্ডার করা প্রতারকদের স্বয়ংক্রিয়ভাবে চিহ্নিত করুন এবং ব্লক করুন। রিয়েল-টাইম সতর্কতায় আপনার স্টোর সুরক্ষিত রাখুন।'}</p>
                                <div className="space-y-3">
                                    {bullets.map(({ icon, text }) => (
                                        <div key={text} className={`flex items-center gap-3 rounded-lg ${col.bullet} px-4 py-2.5`}>
                                            <span>{icon}</span>
                                            <span className="text-sm font-medium text-gray-700">{text}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="rounded-2xl bg-gradient-to-br from-red-50 to-white p-6 shadow-lg">
                                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">Smart Shield – Protection Report</p>
                                <div className="space-y-3">
                                    {[
                                        { label: 'Multiple Order Blocker', active: true },
                                        { label: 'IP Address Blocker', active: true },
                                        { label: 'Block Fake Numbers', active: true },
                                        { label: 'COD Restriction', active: true },
                                    ].map(({ label, active }) => (
                                        <div key={label} className="flex items-center justify-between rounded-xl bg-white p-3 shadow-sm">
                                            <span className="text-sm font-medium text-gray-700">{label}</span>
                                            <div className="relative h-6 w-11 rounded-full bg-[#2563eb]">
                                                <div className="absolute right-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>); })()}

                        {/* ── Step 2 ── */}
                        {(() => { const s = featureSteps[1]; const col = stepCol(s?.color ?? 'blue'); const bullets = s?.bullets?.length ? s.bullets : [{icon:'🚀',text:'অর্ডার প্লেসের সাথে সাথে কুরিয়ারে পুশ'},{icon:'🔗',text:'Steadfast, Pathao, Redx সরাসরি সংযুক্ত'},{icon:'📋',text:'ম্যানুয়াল এন্ট্রি সম্পূর্ণ বন্ধ'},{icon:'✅',text:'ট্র্যাকিং নম্বর অটো-আপডেট'}]; return (
                        <div className="order-4 mb-20 grid items-center gap-12 md:grid-cols-2">
                            <div className="order-2 md:order-1 rounded-2xl bg-gradient-to-br from-sky-50 to-white p-6 shadow-lg">
                                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">Courier Integration Panel</p>
                                <div className="mb-4 flex items-center justify-between gap-2">
                                    <div className="flex flex-col items-center gap-1">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#dbeafe] text-xl">🛒</div>
                                        <span className="text-xs font-semibold text-gray-600">WooCommerce</span>
                                    </div>
                                    <div className="flex flex-1 flex-col items-center gap-1 px-2">
                                        <div className="flex w-full items-center gap-1">
                                            <div className="h-0.5 flex-1 bg-[#3b82f6]"></div>
                                            <span className="rounded-full bg-[#2563eb] px-2 py-0.5 text-xs font-bold text-white">AUTO</span>
                                            <div className="h-0.5 flex-1 bg-[#3b82f6]"></div>
                                        </div>
                                        <span className="text-xs text-gray-400">অর্ডার ডিটেলস পুশ</span>
                                    </div>
                                    <div className="flex flex-col items-center gap-1">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-xl">🚚</div>
                                        <span className="text-xs font-semibold text-gray-600">Courier API</span>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    {[
                                        { courier: 'Steadfast', status: 'সফল', color: 'bg-green-100 text-green-700', time: '২ সেকেন্ড' },
                                        { courier: 'Pathao', status: 'সফল', color: 'bg-green-100 text-green-700', time: '৩ সেকেন্ড' },
                                        { courier: 'Redx', status: 'প্রসেসিং', color: 'bg-yellow-100 text-yellow-700', time: '৫ সেকেন্ড' },
                                        { courier: 'Carrybee', status: 'সফল', color: 'bg-green-100 text-green-700', time: '৪ সেকেন্ড' },
                                    ].map(({ courier, status, color, time }) => (
                                        <div key={courier} className="flex items-center justify-between rounded-lg bg-white p-2.5 shadow-sm">
                                            <div className="flex items-center gap-2">
                                                <span className="h-2 w-2 rounded-full bg-green-400"></span>
                                                <span className="text-sm font-medium text-gray-700">{courier}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-gray-400">{time}</span>
                                                <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${color}`}>{status}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="order-1 md:order-2">
                                <div className="mb-4 flex items-center gap-3">
                                    <span className={`flex h-8 w-8 items-center justify-center rounded-full ${col.num} text-sm font-bold`}>{s?.num ?? '৪'}</span>
                                    <span className={`rounded-full ${col.badge} px-3 py-1 text-xs font-semibold`}>{s?.badge ?? 'Courier Integration'}</span>
                                </div>
                                <h3 className="mb-4 text-xl font-bold text-gray-900 sm:text-2xl md:text-3xl">
                                    {s?.title_line1 ?? 'কুরিয়ার ইন্টিগ্রেশন'}<br />
                                    <span className={col.title}>{s?.title_line2 ?? 'অর্ডার অটো-পুশ সিস্টেম'}</span>
                                </h3>
                                <p className="mb-6 text-gray-600 leading-relaxed">{s?.description ?? 'অর্ডার প্লেস হওয়ার সাথে সাথেই সরাসরি কুরিয়ার কোম্পানির সিস্টেমে অর্ডার ডিটেলস পাঠিয়ে দিন। ম্যানুয়াল এন্ট্রির ঝামেলা নেই, ভুল হওয়ার সুযোগ নেই।'}</p>
                                <div className="space-y-3">
                                    {bullets.map(({ icon, text }) => (
                                        <div key={text} className={`flex items-center gap-3 rounded-lg ${col.bullet} px-4 py-2.5`}>
                                            <span>{icon}</span>
                                            <span className="text-sm font-medium text-gray-700">{text}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>); })()}

                        {/* ── Step 3 ── */}
                        {(() => { const s = featureSteps[2]; const col = stepCol(s?.color ?? 'blue'); const bullets = s?.bullets?.length ? s.bullets : [{icon:'📡',text:'Facebook CAPI Server-Side সংযুক্তি'},{icon:'🎯',text:'Event Match Quality স্কোর উন্নতি'},{icon:'🔒',text:'iOS ১৪+ এর পরেও নির্ভুল ডেটা'},{icon:'💰',text:'বিজ্ঞাপনের ROAS ২-৩x বৃদ্ধি'}]; return (
                        <div className="order-1 mb-20 grid items-center gap-12 md:grid-cols-2">
                            <div>
                                <div className="mb-4 flex items-center gap-3">
                                    <span className={`flex h-8 w-8 items-center justify-center rounded-full ${col.num} text-sm font-bold`}>{s?.num ?? '১'}</span>
                                    <span className={`rounded-full ${col.badge} px-3 py-1 text-xs font-semibold`}>{s?.badge ?? 'Server Side Tracking'}</span>
                                </div>
                                <h3 className="mb-4 text-xl font-bold text-gray-900 sm:text-2xl md:text-3xl">
                                    {s?.title_line1 ?? 'সার্ভার সাইড ট্র্যাকিং'}<br />
                                    <span className={col.title}>{s?.title_line2 ?? '& ইভেন্ট ম্যাচ কোয়ালিটি বুস্ট'}</span>
                                </h3>
                                <p className="mb-6 text-gray-600 leading-relaxed">{s?.description ?? 'Facebook CAPI (Conversion API) দিয়ে Server-Side থেকে সরাসরি ইভেন্ট পাঠান। iOS ১৪+ ব্লকের পরেও ১০০% কনভার্শন ডেটা পান এবং বিজ্ঞাপনের ROAS ২-৩ গুণ বাড়ান।'}</p>
                                <div className="space-y-3">
                                    {bullets.map(({ icon, text }) => (
                                        <div key={text} className={`flex items-center gap-3 rounded-lg ${col.bullet} px-4 py-2.5`}>
                                            <span>{icon}</span>
                                            <span className="text-sm font-medium text-gray-700">{text}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="rounded-2xl bg-gradient-to-br from-blue-50 to-white p-6 shadow-lg">
                                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">Server Side Tracking – CAPI Dashboard</p>
                                {/* Server → FB flow */}
                                <div className="mb-4 flex items-center justify-between rounded-xl bg-white p-4 shadow-sm">
                                    <div className="flex flex-col items-center gap-1">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-100 text-lg">🖥️</div>
                                        <span className="text-xs font-semibold text-gray-500">Server</span>
                                    </div>
                                    <div className="flex flex-1 flex-col items-center px-2">
                                        <div className="flex w-full items-center gap-1">
                                            <div className="h-0.5 flex-1 bg-blue-300"></div>
                                            <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs font-bold text-white">CAPI</span>
                                            <div className="h-0.5 flex-1 bg-blue-300"></div>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-center gap-1">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white font-bold text-sm">fb</div>
                                        <span className="text-xs font-semibold text-gray-500">Facebook</span>
                                    </div>
                                </div>
                                {/* Event Match Quality bars */}
                                <div className="space-y-2.5">
                                    {[
                                        { event: 'Purchase', score: 9.2, pct: 'w-[92%]', color: 'bg-green-500' },
                                        { event: 'Add to Cart', score: 8.7, pct: 'w-[87%]', color: 'bg-[#2563eb]' },
                                        { event: 'Initiate Checkout', score: 8.4, pct: 'w-[84%]', color: 'bg-[#3b82f6]' },
                                        { event: 'View Content', score: 7.9, pct: 'w-[79%]', color: 'bg-blue-300' },
                                    ].map(({ event, score, pct, color }) => (
                                        <div key={event} className="rounded-lg bg-white p-2.5 shadow-sm">
                                            <div className="mb-1 flex items-center justify-between">
                                                <span className="text-xs font-medium text-gray-700">{event}</span>
                                                <span className="text-xs font-bold text-gray-600">{score}/10</span>
                                            </div>
                                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                                                <div className={`h-1.5 rounded-full ${color} ${pct}`} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>); })()}

                        {/* ── Step 4 ── */}
                        {(() => { const s = featureSteps[3]; const col = stepCol(s?.color ?? 'orange'); const bullets = s?.bullets?.length ? s.bullets : [{icon:'🔎',text:'নম্বর সার্চে সম্পূর্ণ অর্ডার হিস্ট্রি'},{icon:'📊',text:'রিটার্ন রেশিও স্বয়ংক্রিয় গণনা'},{icon:'⚠️',text:'উচ্চ-ঝুঁকি নম্বর রিয়েল-টাইম সতর্কতা'},{icon:'🛡️',text:'চেকআউটে ঝুঁকির নম্বর অটো-ফ্ল্যাগ'}]; return (
                        <div className="order-2 mb-20 grid items-center gap-12 md:grid-cols-2">
                            <div className="order-2 md:order-1 overflow-hidden rounded-2xl bg-white shadow-lg border border-gray-100">
                                {/* Card header */}
                                <div className="flex items-center justify-between px-5 pt-5 pb-3">
                                    <h4 className="text-lg font-bold text-gray-900">Courier Report</h4>
                                    <span className="flex items-center gap-1.5 rounded-md border border-gray-200 px-2.5 py-1 text-xs font-semibold text-gray-600">
                                        <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                                        Live Data
                                    </span>
                                </div>
                                {/* Table */}
                                <div className="overflow-x-auto px-5 pb-4">
                                    <table className="w-full min-w-[300px] text-sm">
                                        <thead>
                                            <tr className="border-b border-gray-100">
                                                <th className="py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">Courier</th>
                                                <th className="py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-gray-400">Total</th>
                                                <th className="py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-gray-400">Delivered</th>
                                                <th className="py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-gray-400">Canceled</th>
                                                <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-400">Success</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {[
                                                { courier: 'Steadfast', total: 0,  delivered: 0,  canceled: 0, success: 0 },
                                                { courier: 'Pathao',    total: 13, delivered: 12, canceled: 1, success: 92 },
                                                { courier: 'RedX',      total: 2,  delivered: 2,  canceled: 0, success: 100 },
                                                { courier: 'Paperfly',  total: 0,  delivered: 0,  canceled: 0, success: 0 },
                                                { courier: 'Carrybee',  total: 5,  delivered: 5,  canceled: 0, success: 100 },
                                            ].map(({ courier, total, delivered, canceled, success }) => (
                                                <tr key={courier} className="border-b border-gray-50 last:border-0">
                                                    <td className="py-3 font-medium text-gray-800">{courier}</td>
                                                    <td className="py-3 text-center text-gray-600">{total}</td>
                                                    <td className="py-3 text-center text-gray-600">{delivered}</td>
                                                    <td className="py-3 text-center text-gray-600">{canceled}</td>
                                                    <td className={`py-3 text-right font-bold ${success >= 80 ? 'text-green-500' : success > 0 ? 'text-orange-500' : 'text-red-500'}`}>
                                                        {success}%
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                            </div>
                            <div className="order-1 md:order-2">
                                <div className="mb-4 flex items-center gap-3">
                                    <span className={`flex h-8 w-8 items-center justify-center rounded-full ${col.num} text-sm font-bold`}>{s?.num ?? '২'}</span>
                                    <span className={`rounded-full ${col.badge} px-3 py-1 text-xs font-semibold`}>{s?.badge ?? 'Order Ratio Check'}</span>
                                </div>
                                <h3 className="mb-4 text-xl font-bold text-gray-900 sm:text-2xl md:text-3xl">
                                    {s?.title_line1 ?? 'ফোন নম্বর দিয়ে'}<br />
                                    <span className={col.title}>{s?.title_line2 ?? 'অর্ডার রেশিও বিশ্লেষণ'}</span>
                                </h3>
                                <p className="mb-6 text-gray-600 leading-relaxed">{s?.description ?? 'যে কোনো ফোন নম্বরের অর্ডার হিস্ট্রি বিশ্লেষণ করুন। ডেলিভারি সাফল্যের রেট, রিটার্নের সংখ্যা এবং ঝুঁকির মাত্রা দেখে অর্ডার গ্রহণ বা বাতিলের সিদ্ধান্ত নিন।'}</p>
                                <div className="space-y-3">
                                    {bullets.map(({ icon, text }) => (
                                        <div key={text} className={`flex items-center gap-3 rounded-lg ${col.bullet} px-4 py-2.5`}>
                                            <span>{icon}</span>
                                            <span className="text-sm font-medium text-gray-700">{text}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>); })()}

                        {/* ── Step 5 ── */}
                        {(() => { const s = featureSteps[4]; const col = stepCol(s?.color ?? 'purple'); const bullets = s?.bullets?.length ? s.bullets : [{icon:'🔒',text:'ঝুঁকিপূর্ণ নম্বরে COD অপশন অটো-অফ'},{icon:'💳',text:'বিকাশ / নগদ / রকেট অগ্রিম পেমেন্ট'},{icon:'⚙️',text:'কাস্টম রুল: রেশিও অনুযায়ী COD নিয়ন্ত্রণ'},{icon:'📉',text:'ফেক অর্ডার ৯০% পর্যন্ত হ্রাস নিশ্চিত'}]; return (
                        <div className="order-3 mb-20 grid items-center gap-12 md:grid-cols-2">
                            <div>
                                <div className="mb-4 flex items-center gap-3">
                                    <span className={`flex h-8 w-8 items-center justify-center rounded-full ${col.num} text-sm font-bold`}>{s?.num ?? '৩'}</span>
                                    <span className={`rounded-full ${col.badge} px-3 py-1 text-xs font-semibold`}>{s?.badge ?? 'Advance Payment'}</span>
                                </div>
                                <h3 className="mb-4 text-xl font-bold text-gray-900 sm:text-2xl md:text-3xl">
                                    {s?.title_line1 ?? 'অ্যাডভান্স পেমেন্ট'}<br />
                                    <span className={col.title}>{s?.title_line2 ?? 'COD ফ্রড প্রতিরোধ সিস্টেম'}</span>
                                </h3>
                                <p className="mb-6 text-gray-600 leading-relaxed">{s?.description ?? 'ঝুঁকিপূর্ণ কাস্টমারের জন্য COD অপশন বন্ধ করুন এবং অগ্রিম পেমেন্ট বাধ্যতামূলক করুন। বিকাশ, নগদ, রকেটে পেমেন্ট নিশ্চিত করে তারপর অর্ডার প্রসেস করুন।'}</p>
                                <div className="space-y-3">
                                    {bullets.map(({ icon, text }) => (
                                        <div key={text} className={`flex items-center gap-3 rounded-lg ${col.bullet} px-4 py-2.5`}>
                                            <span>{icon}</span>
                                            <span className="text-sm font-medium text-gray-700">{text}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="overflow-hidden rounded-2xl bg-[#eff6ff] shadow-lg border border-gray-100">

                                {/* Warning banner */}
                                <div className="bg-yellow-50 border-b border-yellow-100 px-4 py-3">
                                    <p className="text-xs leading-relaxed text-yellow-800">
                                        ⚠️ <strong>দুঃখিত!</strong> আপনার পূর্বের কিছু অর্ডার সফলভাবে ডেলিভারি হয়নি, তাই বর্তমানে{' '}
                                        <strong>Cash on Delivery (COD) সুবিধা সীমিত।</strong> 💛 অর্ডার নিশ্চিত করতে মাত্র{' '}
                                        <strong>১০০ টাকা অগ্রিম পেমেন্ট</strong> করতে হবে।
                                    </p>
                                </div>

                                <div className="p-4 space-y-4">
                                    {/* Info box */}
                                    <div className="rounded-xl bg-white border border-blue-100 px-4 py-3">
                                        <p className="text-xs leading-relaxed text-gray-700">
                                            🔒 আপনার অর্ডারটি কনফার্ম করতে মাত্র <strong>১০০ টাকা অগ্রিম পেমেন্ট</strong> করুন।{' '}
                                            ✅ বাকি টাকা ডেলিভারির সময় পরিশোধ করবেন <strong>(COD Available)</strong>
                                        </p>
                                    </div>

                                    {/* Send to */}
                                    <div className="rounded-xl bg-white border border-gray-100 px-4 py-3">
                                        <p className="mb-1 text-sm font-bold text-[#2563eb]">Send to: 01328230123</p>
                                        <p className="text-xs leading-relaxed text-gray-600">
                                            📌 পেমেন্ট করার নিয়ম: 1️⃣ bKash থেকে Send Money করুন 2️⃣ উপরের নাম্বারে ১০০ টাকা পাঠান{' '}
                                            3️⃣ Reference এ আপনার নাম বা অর্ডার আইডি লিখুন 4️⃣ পেমেন্ট শেষ স্ক্রিনশট আপলোড করুন{' '}
                                            ⚡ বাকি টাকা ডেলিভারির সময় পরিশোধ করবেন
                                        </p>

                                        {/* Account number field */}
                                        <div className="mt-3">
                                            <label className="mb-1 block text-xs font-semibold text-gray-700">Your Account Number <span className="text-red-500">*</span></label>
                                            <div className="rounded-lg border border-gray-200 bg-white px-3 py-2">
                                                <span className="text-sm text-gray-400">01XXXXXXXXX</span>
                                            </div>
                                            <p className="mt-1 text-xs text-gray-400">The number you sent payment from.</p>
                                        </div>

                                        {/* Payment amount field */}
                                        <div className="mt-3">
                                            <label className="mb-1 block text-xs font-semibold text-gray-700">Payment Amount (৳) <span className="text-red-500">*</span></label>
                                            <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 h-9"></div>
                                        </div>

                                        {/* Screenshot upload */}
                                        <div className="mt-3">
                                            <label className="mb-1 block text-xs font-semibold text-gray-700">Payment Screenshot <span className="text-red-500">*</span></label>
                                            <div className="flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 bg-white px-3 py-2.5">
                                                <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                                </svg>
                                                <span className="text-xs font-medium text-gray-500">Upload screenshot</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>


                            </div>
                        </div>); })()}

                    </div>
                </section>

                {/* Testimonials */}
                <section className="bg-gray-50 py-16">
                    <div className="mx-auto max-w-6xl px-4">
                        <div className="mb-10 text-center">
                            <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">{c('testimonials.title', 'যারা আমাদের উপর আস্থা রেখেছেন')}</h2>
                            <p className="mt-2 text-gray-500">{c('testimonials.subtitle', 'বাংলাদেশের সফল উদ্যোক্তাদের রিভিউ')}</p>
                        </div>
                        <ReviewImageSlider images={reviewImages} />
                    </div>
                </section>

                {/* Pricing */}
                <section id="pricing-plans" className="bg-white py-16">
                    <div className="mx-auto max-w-5xl px-4">
                        <div className="mb-12 text-center">
                            <p className="text-sm font-semibold uppercase tracking-widest text-[#1d4ed8]">{c('pricing.label', 'মূল্য পরিকল্পনা')}</p>
                            <h2 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl md:text-4xl">{c('pricing.title', 'সহজ ও সাশ্রয়ী মূল্য')}</h2>
                            <p className="mt-3 text-gray-500">{c('pricing.subtitle', 'আপনার ব্যবসার আকার অনুযায়ী প্ল্যান বেছে নিন')}</p>
                        </div>
                        <div className="grid gap-6 sm:gap-8 md:grid-cols-3">
                            {(pricingPlans.length > 0 ? pricingPlans : [
                                { name: 'স্টার্টার', price: '৳১,২৯০', original_price: '৳২,৫৯০', discount: '৫০%', period: '/বছর', highlight: false, features: ['Smart Shield (ফ্রড ব্লক)', 'কুরিয়ার ইন্টিগ্রেশন', 'অর্ডার রেশিও চেক', '১টি ওয়েবসাইট', 'ইমেইল সাপোর্ট'] },
                                { name: 'প্রো', price: '৳২,৪৯০', original_price: '৳৪,৯৯০', discount: '৫০%', period: '/বছর', highlight: true, features: ['সব স্টার্টার ফিচার', 'Facebook CAPI ট্র্যাকিং', 'অ্যাডভান্স পেমেন্ট COD', 'ইভেন্ট ম্যাচ কোয়ালিটি', 'প্রায়রিটি সাপোর্ট', '৩টি ওয়েবসাইট'] },
                                { name: 'এজেন্সি', price: '৳৪,৯৯০', original_price: '৳৯,৯৯০', discount: '৫০%', period: '/বছর', highlight: false, features: ['সব প্রো ফিচার', 'আনলিমিটেড ওয়েবসাইট', 'হোয়াইট-লেবেল রিপোর্ট', 'ডেডিকেটেড ম্যানেজার', '২৪/৭ ফোন সাপোর্ট'] },
                            ] as PricingPlan[]).map(({ name, price, original_price, discount, period, highlight, features }) => (
                                <div
                                    key={name}
                                    className={`relative rounded-2xl p-7 shadow-sm ${
                                        highlight
                                            ? 'bg-gradient-to-b from-[#2563eb] to-[#1d4ed8] text-white ring-4 ring-[#3b82f6]/40'
                                            : 'border border-gray-200 bg-white text-gray-800'
                                    }`}
                                >
                                    {highlight && (
                                        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#f97316] px-4 py-1 text-xs font-bold text-white whitespace-nowrap">
                                            সবচেয়ে জনপ্রিয়
                                        </span>
                                    )}
                                    <p className={`text-sm font-semibold ${highlight ? 'text-white/80' : 'text-gray-500'}`}>{name}</p>
                                    <div className="mt-2 flex items-center gap-2">
                                        <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${highlight ? 'bg-white/20 text-white' : 'bg-red-100 text-red-600'}`}>
                                            {discount} ছাড়
                                        </span>
                                        <span className={`text-base line-through font-medium ${highlight ? 'text-white/50' : 'text-gray-400'}`}>{original_price}</span>
                                    </div>
                                    <div className="my-3 flex items-end gap-1">
                                        <span className={`text-4xl font-bold ${highlight ? 'text-white' : 'text-gray-900'}`}>{price}</span>
                                        <span className={`mb-1 text-sm ${highlight ? 'text-white/70' : 'text-gray-400'}`}>{period}</span>
                                    </div>
                                    <ul className="mb-6 space-y-2">
                                        {features.map((f) => (
                                            <li key={f} className={`flex items-center gap-2 text-sm ${highlight ? 'text-white/90' : 'text-gray-600'}`}>
                                                <svg className={`h-4 w-4 flex-shrink-0 ${highlight ? 'text-white' : 'text-[#2563eb]'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                </svg>
                                                {f}
                                            </li>
                                        ))}
                                    </ul>
                                    <a
                                        href={`https://wa.me/${waNumber}?text=${encodeURIComponent(`আমি Track Cart এর "${name}" প্ল্যানে আগ্রহী। দয়া করে বিস্তারিত জানান।`)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={() => pixel.trackLead(`Plan: ${name}`)}
                                        className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-center text-sm font-bold transition-all ${
                                            highlight
                                                ? 'bg-white text-[#1d4ed8] hover:bg-[#eff6ff]'
                                                : 'bg-[#2563eb] text-white hover:bg-[#1d4ed8]'
                                        }`}
                                    >
                                        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                        </svg>
                                        এখনই শুরু করুন
                                    </a>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* FAQ */}
                <section id="faq" className="bg-gray-50 py-16">
                    <div className="mx-auto max-w-3xl px-4">
                        <div className="mb-10 text-center">
                            <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">{c('faq.title', 'সাধারণ প্রশ্নোত্তর')}</h2>
                            <p className="mt-2 text-gray-500">{c('faq.subtitle', 'আপনার মনে যত প্রশ্ন আছে')}</p>
                        </div>
                        <div className="rounded-2xl bg-white p-6 shadow-sm">
                            {faqItems.length > 0 ? faqItems.map(({ q, a }) => (
                                <FaqItem key={q} q={q} a={a} />
                            )) : [
                                { q: 'Track Cart কি সব ধরনের WooCommerce স্টোরে কাজ করে?', a: 'হ্যাঁ, Track Cart যেকোনো WooCommerce স্টোরে কাজ করে। আপনার শুধু একটি WordPress সাইট এবং WooCommerce প্লাগিন থাকলেই হবে।' },
                                { q: 'প্লাগিন ইন্সটল করতে কি টেকনিক্যাল জ্ঞান দরকার?', a: 'না! সহজ ৩ ধাপে ইন্সটল করুন: ডাউনলোড → আপলোড → অ্যাক্টিভেট। আমাদের সাপোর্ট টিম সর্বদা সহায়তার জন্য প্রস্তুত।' },
                                { q: 'Facebook CAPI সেটআপ কি কঠিন?', a: 'আমাদের ওয়ান-ক্লিক CAPI সেটআপ উইজার্ড দিয়ে মাত্র কয়েক মিনিটে সম্পন্ন করা যায়। বিস্তারিত ভিডিও গাইড পাওয়া যাচ্ছে।' },
                                { q: 'কোন কুরিয়ার সার্ভিসগুলো সাপোর্ট করে?', a: 'বর্তমানে Steadfast, Pathao, Redx, Paperfly এবং আরও কুরিয়ার সাপোর্টেড। নিয়মিত নতুন কুরিয়ার যুক্ত হচ্ছে।' },
                                { q: 'মানি-ব্যাক গ্যারান্টি কীভাবে কাজ করে?', a: '৩০ দিনের মধ্যে সন্তুষ্ট না হলে সম্পূর্ণ টাকা ফেরত দেওয়া হবে। কোনো প্রশ্ন করা হবে না।' },
                            ].map(({ q, a }) => (
                                <FaqItem key={q} q={q} a={a} />
                            ))}
                        </div>
                    </div>
                </section>

                {/* Final CTA */}
                <section className="bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] py-20 text-center text-white">
                    <div className="mx-auto max-w-3xl px-4">
                        <h2 className="text-2xl font-bold sm:text-3xl md:text-4xl">{c('cta.title', 'আজই শুরু করুন')}</h2>
                        <p className="mt-4 text-base sm:text-lg text-white/80">
                            {c('cta.description', 'বাংলাদেশের ১০০০+ উদ্যোক্তার পছন্দের প্লাগিন এখন আপনার স্টোরে যুক্ত করুন।')}
                        </p>
                        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
                            {/* WhatsApp */}
                            <a
                                href={`https://wa.me/${waNumber}?text=${encodeURIComponent('Track Cart সম্পর্কে জানতে চাই')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => pixel.trackLead('WhatsApp CTA')}
                                className="inline-flex items-center gap-2.5 rounded-xl bg-[#25d366] px-8 py-4 text-base font-bold text-white shadow-xl hover:bg-[#1ebe59] transition-all"
                            >
                                {/* WhatsApp icon */}
                                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                </svg>
                                {c('cta.whatsapp_text', 'WhatsApp করুন')}
                            </a>

                            {/* Contact Us */}
                            <a
                                href={`https://wa.me/${waNumber}?text=${encodeURIComponent('Track Cart সম্পর্কে যোগাযোগ করতে চাই')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => pixel.trackLead('WhatsApp Contact')}
                                className="inline-flex items-center gap-2.5 rounded-xl bg-white/15 border border-white/30 px-8 py-4 text-base font-bold text-white shadow-xl hover:bg-white/25 transition-all backdrop-blur-sm"
                            >
                                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                                {c('cta.contact_text', 'এখনই যোগাযোগ করুন')}
                            </a>
                        </div>
                        <p className="mt-5 text-sm text-white/50">{c('cta.trust_text', '✓ কোনো ক্রেডিট কার্ড লাগবে না | ✓ ৭ দিনের ফ্রি ট্রায়াল')}</p>
                    </div>
                </section>

                {/* Footer */}
                <footer className="bg-gray-900 py-6 text-gray-500">
                    <div className="mx-auto max-w-6xl px-4">
                        <div className="flex flex-col items-center justify-between gap-2 border-t border-gray-800 pt-6 text-xs sm:flex-row text-center sm:text-left">
                            <p>© {new Date().getFullYear()} {c('footer.copyright', 'Track Cart BD. All rights reserved.')}</p>
                            <p>Powered by <a href="https://growever.com.bd/" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#3b82f6] hover:text-[#60a5fa] transition-colors">{c('footer.powered_by', 'Grow Ever')}</a></p>
                        </div>
                    </div>
                </footer>

            </div>
        </>
    );
}
