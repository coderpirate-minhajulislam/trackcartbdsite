import { Head, usePage } from '@inertiajs/react';
import { AlertCircle, BarChart2, CheckCircle2, Loader2, Package, Phone, Search, ShieldAlert, ShieldCheck, TrendingUp, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useMetaPixel } from '@/hooks/use-meta-pixel';

// ─── Types ────────────────────────────────────────────────────────────────────
type CourierData = {
    name: string;
    logo: string;
    total_parcel: number;
    success_parcel: number;
    cancelled_parcel: number;
    success_ratio: number;
};

type Summary = {
    total_parcel: number;
    success_parcel: number;
    cancelled_parcel: number;
    success_ratio: number;
};

type ResultData = {
    [courier: string]: CourierData;
} & { summary: Summary };

type Props = {
    configured: boolean;
    pageContent: Record<string, string>;
};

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

    // Ignore raw unicode token strings and fall back to default button label.
    if (/^([\\/]?u[0-9a-fA-F]{4}\s*)+$/i.test(raw)) {
        return '';
    }

    return decodeUnicodeEscapes(raw);
}

// ─── Donut Chart (pure SVG, no library) ───────────────────────────────────────
function DonutChart({ success, cancelled }: { success: number; cancelled: number }) {
    const total = success + cancelled;
    const r = 70;
    const cx = 100;
    const cy = 100;
    const circumference = 2 * Math.PI * r;

    const successPct = total === 0 ? 1 : success / total;
    const successDash = successPct * circumference;
    const cancelledDash = circumference - successDash;
    const pct = total === 0 ? 0 : Math.round((success / total) * 100);

    return (
        <div className="relative">
            <svg viewBox="0 0 200 200" className="w-44 h-44 mx-auto drop-shadow-sm">
                <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f1f5f9" strokeWidth={20} />
                {cancelled > 0 && (
                    <circle
                        cx={cx} cy={cy} r={r} fill="none"
                        stroke="#fca5a5" strokeWidth={20}
                        strokeDasharray={circumference}
                        strokeDashoffset={0}
                        transform={`rotate(-90 ${cx} ${cy})`}
                    />
                )}
                {success > 0 && (
                    <circle
                        cx={cx} cy={cy} r={r} fill="none"
                        stroke="url(#greenGrad)" strokeWidth={20}
                        strokeLinecap="round"
                        strokeDasharray={`${successDash} ${cancelledDash}`}
                        strokeDashoffset={0}
                        transform={`rotate(-90 ${cx} ${cy})`}
                    />
                )}
                <defs>
                    <linearGradient id="greenGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#22c55e" />
                        <stop offset="100%" stopColor="#10b981" />
                    </linearGradient>
                </defs>
                <text x={cx} y={cy - 8} textAnchor="middle" fontSize="26" fontWeight="800" fill="#111827">
                    {pct}%
                </text>
                <text x={cx} y={cy + 14} textAnchor="middle" fontSize="11" fill="#6b7280">
                    Success
                </text>
            </svg>
        </div>
    );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, accent, icon }: {
    label: string; value: number | string; sub: string;
    accent: string; icon: React.ReactNode;
}) {
    return (
        <div className={`relative overflow-hidden rounded-2xl p-4 sm:p-5 ${accent}`}>
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider opacity-70">{label}</p>
                    <p className="mt-1.5 text-3xl sm:text-4xl font-black">{value}</p>
                    <p className="mt-0.5 text-xs font-medium opacity-60">{sub}</p>
                </div>
                <div className="rounded-xl bg-white/20 p-2.5">{icon}</div>
            </div>
        </div>
    );
}

// ─── Results Panel ─────────────────────────────────────────────────────────────
function Results({ result }: { result: ResultData }) {
    const s = result.summary;
    const couriers = Object.entries(result).filter(([k]) => k !== 'summary') as [string, CourierData][];
    const ratio = s.success_ratio;
    const isGood = ratio >= 70;

    return (
        <div className="space-y-5">
            {/* 4 Stat Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard
                    label="Total Orders" value={s.total_parcel} sub="All time"
                    accent="bg-linear-to-br from-blue-500 to-blue-600 text-white"
                    icon={<Package className="h-5 w-5 text-white" />}
                />
                <StatCard
                    label="Successful" value={s.success_parcel} sub="Delivered"
                    accent="bg-linear-to-br from-emerald-500 to-green-600 text-white"
                    icon={<CheckCircle2 className="h-5 w-5 text-white" />}
                />
                <StatCard
                    label="Cancelled" value={s.cancelled_parcel} sub="Failed"
                    accent="bg-linear-to-br from-red-400 to-rose-500 text-white"
                    icon={<XCircle className="h-5 w-5 text-white" />}
                />
                <StatCard
                    label="Success Rate" value={`${ratio.toFixed(0)}%`} sub="Overall"
                    accent="bg-linear-to-br from-sky-500 to-cyan-600 text-white"
                    icon={<TrendingUp className="h-5 w-5 text-white" />}
                />
            </div>

            {/* Table + Donut */}
            <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
                {/* Courier table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="bg-linear-to-r from-sky-500 to-cyan-500 px-5 py-3">
                        <p className="text-sm font-bold text-white">Courier Breakdown</p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50">
                                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wide text-slate-500">Courier</th>
                                    <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wide text-slate-500">Total</th>
                                    <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wide text-slate-500">Success</th>
                                    <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wide text-slate-500">Cancel</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {couriers.map(([key, d]) => (
                                    <tr key={key} className="transition-colors hover:bg-sky-50/50">
                                        <td className="px-4 py-3 font-semibold text-sky-600">{d.name || key}</td>
                                        <td className="px-4 py-3 text-center font-semibold text-slate-700">{d.total_parcel}</td>
                                        <td className="px-4 py-3 text-center">
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-600">
                                                {d.success_parcel}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-bold text-red-500">
                                                {d.cancelled_parcel}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                <tr className="border-t-2 border-slate-200 bg-slate-50">
                                    <td className="px-4 py-3 font-extrabold text-slate-800">Total</td>
                                    <td className="px-4 py-3 text-center font-extrabold text-slate-800">{s.total_parcel}</td>
                                    <td className="px-4 py-3 text-center font-extrabold text-emerald-600">{s.success_parcel}</td>
                                    <td className="px-4 py-3 text-center font-extrabold text-red-500">{s.cancelled_parcel}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Donut */}
                <div className="flex w-full flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:w-60">
                    <p className="mb-4 text-sm font-bold text-slate-700 uppercase tracking-wide">Delivery Status</p>
                    <DonutChart success={s.success_parcel} cancelled={s.cancelled_parcel} />
                    <div className="mt-5 flex items-center gap-5 text-xs font-semibold text-slate-600">
                        <span className="flex items-center gap-1.5">
                            <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500" />
                            Successful
                        </span>
                        <span className="flex items-center gap-1.5">
                            <span className="inline-block h-2.5 w-2.5 rounded-full bg-red-400" />
                            Cancelled
                        </span>
                    </div>
                </div>
            </div>

            {/* Verdict Banner */}
            {isGood ? (
                <div className="flex items-start gap-4 rounded-2xl bg-linear-to-r from-emerald-50 to-green-50 border border-emerald-200 px-5 py-4 shadow-sm">
                    <div className="rounded-xl bg-emerald-100 p-2 shrink-0">
                        <ShieldCheck className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div>
                        <p className="font-bold text-emerald-700">High Success Rate — {ratio.toFixed(0)}%</p>
                        <p className="text-sm text-emerald-600 mt-0.5">This customer appears safe based on previous delivery records.</p>
                    </div>
                </div>
            ) : (
                <div className="flex items-start gap-4 rounded-2xl bg-linear-to-r from-red-50 to-rose-50 border border-red-200 px-5 py-4 shadow-sm">
                    <div className="rounded-xl bg-red-100 p-2 shrink-0">
                        <ShieldAlert className="h-5 w-5 text-red-500" />
                    </div>
                    <div>
                        <p className="font-bold text-red-600">Low Success Rate — {ratio.toFixed(0)}%</p>
                        <p className="text-sm text-red-500 mt-0.5">
                            High cancellation rate detected. Consider verifying before dispatch.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function OrderRatioChecker() {
    const { configured, pageContent: pc } = usePage<Props>().props;

    const pixel = useMetaPixel();
    useEffect(() => {
        pixel.trackPageView();
        pixel.trackViewContent('Order Ratio Checker');
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const [phone, setPhone] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<ResultData | null>(null);
    const [error, setError] = useState<string | null>(null);

    async function handleCheck(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        setResult(null);
        setLoading(true);

        try {
            const csrfMeta = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]');
            const res = await fetch('/order-ratio-checker/check', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    ...(csrfMeta ? { 'X-CSRF-TOKEN': csrfMeta.content } : {}),
                },
                body: JSON.stringify({ phone }),
            });
            const data = await res.json();

            if (data.status === 'success') {
                setResult(data.data);
                pixel.trackLead('Order Ratio Check');
            } else {
                setError(data.message ?? 'Something went wrong. Please try again.');
            }
        } catch {
            setError('Network error. Please check your connection and try again.');
        } finally {
            setLoading(false);
        }
    }

    const seoTitle = pc.seo_title || 'Order Ratio Checker – Track Cart BD';
    const seoDesc  = pc.seo_description || '';
    const seoKw    = pc.seo_keywords || '';
    const ogImage  = pc.og_image || '';

    // Read dynamic cards from JSON; fall back to legacy feat1/feat2/feat3 keys
    type Feat = { icon: string; title: string; desc: string; btn: string; btnText: string };
    const feats: Feat[] = (() => {
        if (pc.feat_cards) {
            try {
                const parsed = JSON.parse(pc.feat_cards) as Feat[];

                return parsed.map((f) => ({
                    icon: f.icon || '',
                    title: f.title || '',
                    desc: f.desc || '',
                    btn: f.btn || '#search-form',
                    btnText: sanitizeBtnText(f.btnText || ''),
                }));
            } catch {
                // ignore JSON parse errors – fall through to legacy keys
            }
        }

        return [1, 2, 3]
            .map((n) => ({
                icon:    pc[`feat${n}_icon`]  || '',
                title:   pc[`feat${n}_title`] || '',
                desc:    pc[`feat${n}_desc`]  || '',
                btn:     pc[`feat${n}_btn`]   || '#search-form',
                btnText: '',
            }))
            .filter((f) => f.title);
    })();

    return (
        <div className="flex min-h-screen flex-col bg-[#f0f4f8]">
            <Head title={seoTitle}>
                <meta name="description" content={seoDesc} />
                {seoKw && <meta name="keywords" content={seoKw} />}
                {ogImage && <meta property="og:image" content={ogImage} />}
                <meta property="og:title" content={seoTitle} />
                {seoDesc && <meta property="og:description" content={seoDesc} />}
            </Head>

            {/* ── Navbar ─────────────────────────────────────────── */}
            <nav className="sticky top-0 z-50 border-b border-slate-200/60 bg-white/90 shadow-sm backdrop-blur-md">
                <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
                    <a href="/" className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-blue-600 to-blue-700 text-sm font-extrabold text-white shadow-md shrink-0">
                            TC
                        </div>
                        <span className="text-lg font-extrabold bg-linear-to-r from-blue-700 to-blue-500 bg-clip-text text-transparent">
                            Track Cart BD
                        </span>
                    </a>
                    <div className="flex items-center gap-2 sm:gap-4">
                        <a
                            href="/"
                            className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                        >
                            হোম
                        </a>
                        <span className="flex items-center gap-1.5 rounded-lg bg-linear-to-r from-sky-50 to-cyan-50 border border-sky-200 px-3 py-1.5 text-sm font-semibold text-sky-700">
                            <BarChart2 className="h-4 w-4 text-sky-500 shrink-0" />
                            <span className="hidden sm:inline">অর্ডার রেশিও চেকার</span>
                        </span>
                    </div>
                </div>
            </nav>

            {/* ── Hero ───────────────────────────────────────────── */}
            <div className="relative overflow-hidden bg-linear-to-br from-[#0b63f6] via-[#0f88e9] to-[#06b6d4] py-14 text-white sm:py-20">
                {/* Decorative blobs */}
                <div className="pointer-events-none absolute -top-20 -left-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-16 -right-16 h-80 w-80 rounded-full bg-cyan-300/20 blur-3xl" />
                <div className="pointer-events-none absolute top-1/2 left-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-300/10 blur-2xl" />
                {/* Dot grid */}
                <div
                    className="pointer-events-none absolute inset-0 opacity-[0.07]"
                    style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '28px 28px' }}
                />
                <div className="relative mx-auto max-w-3xl px-4 text-center">
                    {pc.hero_badge && (
                        <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-4 py-1.5 text-xs font-semibold tracking-wide shadow-lg backdrop-blur-sm">
                            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            {pc.hero_badge}
                        </span>
                    )}
                    <h1 className="text-3xl font-black tracking-tight drop-shadow-sm sm:text-4xl lg:text-5xl">
                        {pc.hero_title || 'Check Customer Order Ratio'}
                    </h1>
                    {pc.hero_subtitle && (
                        <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-white/80 px-2">
                            {pc.hero_subtitle}
                        </p>
                    )}
                </div>
            </div>

            <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-8 sm:py-10">
                {/* API not configured warning */}
                {!configured && (
                    <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 shadow-sm">
                        <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-amber-500" />
                        <div>
                            <p className="font-semibold">API not configured</p>
                            <p className="mt-0.5 text-xs opacity-80">
                                An admin must set the Growever API key in{' '}
                                <span className="font-mono font-semibold">Admin → Growever API Settings</span> before this feature can be used.
                            </p>
                        </div>
                    </div>
                )}

                {/* ── Search form ─────────────────────────────────── */}
                <div
                    id="search-form"
                    className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-8"
                >
                    <div className="mb-5 flex items-center gap-2.5">
                        <div className="rounded-xl bg-linear-to-br from-sky-500 to-cyan-500 p-2 shadow-sm">
                            <Phone className="h-4 w-4 text-white" />
                        </div>
                        <h2 className="text-base font-extrabold text-slate-800">ফোন নম্বর দিয়ে চেক করুন</h2>
                    </div>

                    <form onSubmit={handleCheck} className="flex flex-col gap-3">
                        <label className="block text-sm font-bold text-slate-700">
                            ফোন নম্বর <span className="text-red-500">*</span>
                        </label>
                        <div className="flex items-center gap-2">
                            <div className="relative flex-1">
                                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => {
                                        setPhone(e.target.value);
                                        setError(null);
                                        setResult(null);
                                    }}
                                    placeholder="01XXXXXXXXX"
                                    maxLength={11}
                                    className="h-12 w-full rounded-xl border-2 border-slate-200 bg-slate-50 pl-10 pr-4 text-sm font-semibold text-slate-900 transition-all placeholder:font-normal placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-500/10 disabled:opacity-50"
                                    required
                                    disabled={!configured || loading}
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={!configured || loading || phone.length < 11}
                                className="group h-12 flex shrink-0 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-sky-500 to-cyan-500 px-5 text-sm font-extrabold text-white shadow-lg shadow-sky-500/25 transition-all hover:-translate-y-0.5 hover:from-sky-600 hover:to-cyan-600 hover:shadow-sky-500/40 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
                            >
                                {loading
                                    ? <Loader2 className="h-4 w-4 animate-spin" />
                                    : <Search className="h-4 w-4 transition-transform group-hover:scale-110" />}
                                {loading ? 'চেক হচ্ছে…' : 'চেক করুন'}
                            </button>
                        </div>
                        <p className="text-xs text-slate-400">বাংলাদেশ ফোন নম্বর ফরম্যাট: 01XXXXXXXXX (১১ ডিজিট)</p>
                    </form>
                </div>

                {/* ── Error ───────────────────────────────────────── */}
                {error && (
                    <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 shadow-sm">
                        <XCircle className="h-5 w-5 shrink-0 mt-0.5 text-red-500" />
                        <span>{error}</span>
                    </div>
                )}

                {/* ── Results ─────────────────────────────────────── */}
                {result && <Results result={result} />}

                {/* ── Feature cards ───────────────────────────────── */}
                {feats.length > 0 && feats.some((f) => f.title) && (
                    <div className={`grid gap-4 ${
                        feats.length === 1 ? 'grid-cols-1 max-w-sm mx-auto w-full'
                        : feats.length === 2 ? 'grid-cols-1 sm:grid-cols-2'
                        : feats.length === 4 ? 'grid-cols-2 sm:grid-cols-4'
                        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                    }`}>
                        {feats.map((f, i) =>
                            f.title ? (
                                <div
                                    key={i}
                                    className="group flex flex-col items-center rounded-3xl border border-slate-200/80 bg-white p-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg hover:shadow-sky-100"
                                >
                                    {f.icon && (
                                        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-sky-50 to-cyan-100 text-3xl shadow-inner">
                                            {f.icon}
                                        </div>
                                    )}
                                    <p className="font-extrabold text-slate-800">{f.title}</p>
                                    {f.desc && <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{f.desc}</p>}
                                    <a
                                        href={f.btn}
                                        className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-linear-to-r from-sky-500 to-cyan-500 px-4 py-2 text-xs font-bold text-white shadow-md shadow-sky-200 transition-all hover:-translate-y-0.5 hover:shadow-sky-300"
                                    >
                                        <Search className="h-3 w-3" />
                                        {f.btnText || 'চেক করুন'}
                                    </a>
                                </div>
                            ) : null
                        )}
                    </div>
                )}
            </main>

            {/* ── Footer ─────────────────────────────────────────── */}
            <footer className="mt-auto bg-linear-to-r from-slate-900 to-slate-800 py-5">
                <div className="mx-auto max-w-5xl px-4">
                    <div className="flex flex-col items-center justify-between gap-2 text-xs text-slate-400 sm:flex-row">
                        <p>© {new Date().getFullYear()} Track Cart BD. All rights reserved.</p>
                        <p>
                            Powered by{' '}
                            <a
                                href="https://growever.com.bd/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-semibold text-sky-400 transition-colors hover:text-sky-300"
                            >
                                Grow Ever
                            </a>
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
