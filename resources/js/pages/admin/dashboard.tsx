import { Head, Link, usePage } from '@inertiajs/react';
import { Ban, Clock, Eye, Globe, LayoutTemplate, Search, Shield, TrendingUp, Users, UserCheck, BarChart2, Settings2 } from 'lucide-react';

type Stats = {
    totalUsers: number;
    totalAdmins: number;
    totalManagers: number;
    totalRegularUsers: number;
    pendingApproval: number;
    inactiveUsers: number;
};

type DayData = {
    date: string;
    pageViews: number;
    uniqueVisitors: number;
};

type PageBreakdown = {
    home: number;
    ratioChecker: number;
};

type VisitorStats = {
    todayVisitors: number;
    todayPageViews: number;
    totalVisitors: number;
    totalPageViews: number;
    last7Days: DayData[];
    pageBreakdown: PageBreakdown;
};

export default function AdminDashboard() {
    const { stats, visitorStats } = usePage<{ stats: Stats; visitorStats: VisitorStats }>().props;

    const maxPageViews = Math.max(...visitorStats.last7Days.map((d) => d.pageViews), 1);

    const cards = [
        { title: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-blue-600 dark:text-blue-400', href: '/admin/users' },
        { title: 'Admins', value: stats.totalAdmins, icon: Shield, color: 'text-red-600 dark:text-red-400', href: '/admin/users?role=admin' },
        { title: 'Managers', value: stats.totalManagers, icon: UserCheck, color: 'text-amber-600 dark:text-amber-400', href: '/admin/users?role=manager' },
        { title: 'Users', value: stats.totalRegularUsers, icon: Users, color: 'text-green-600 dark:text-green-400', href: '/admin/users?role=user' },
        { title: 'Pending Approval', value: stats.pendingApproval, icon: Clock, color: 'text-orange-600 dark:text-orange-400', href: '/admin/users?approved=0' },
        { title: 'Inactive Users', value: stats.inactiveUsers, icon: Ban, color: 'text-gray-600 dark:text-gray-400', href: '/admin/users?active=0' },
    ];

    return (
        <>
            <Head title="Admin Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Admin Dashboard</h2>
                    <p className="text-muted-foreground">Overview of your application.</p>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {cards.map((card) => (
                        <Link
                            key={card.title}
                            href={card.href}
                            className="rounded-xl border border-sidebar-border/70 bg-card p-6 transition-colors hover:bg-accent/50 dark:border-sidebar-border"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                                <card.icon className={`h-5 w-5 ${card.color}`} />
                            </div>
                            <p className="mt-2 text-3xl font-bold">{card.value}</p>
                            <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary">
                                See More →
                            </span>
                        </Link>
                    ))}
                </div>

                {/* Visitor Tracking Section */}
                <div>
                    <h3 className="mb-3 text-lg font-semibold">Website Visitor Tracking</h3>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 dark:border-sidebar-border">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-muted-foreground">Today's Visitors</p>
                                <Globe className="h-5 w-5 text-cyan-500" />
                            </div>
                            <p className="mt-2 text-3xl font-bold">{visitorStats.todayVisitors}</p>
                            <p className="mt-1 text-xs text-muted-foreground">Unique IPs today</p>
                        </div>
                        <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 dark:border-sidebar-border">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-muted-foreground">Today's Page Views</p>
                                <Eye className="h-5 w-5 text-purple-500" />
                            </div>
                            <p className="mt-2 text-3xl font-bold">{visitorStats.todayPageViews}</p>
                            <p className="mt-1 text-xs text-muted-foreground">Total hits today</p>
                        </div>
                        <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 dark:border-sidebar-border">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-muted-foreground">Total Unique Visitors</p>
                                <Users className="h-5 w-5 text-indigo-500" />
                            </div>
                            <p className="mt-2 text-3xl font-bold">{visitorStats.totalVisitors}</p>
                            <p className="mt-1 text-xs text-muted-foreground">All time unique IPs</p>
                        </div>
                        <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 dark:border-sidebar-border">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-muted-foreground">Total Page Views</p>
                                <TrendingUp className="h-5 w-5 text-emerald-500" />
                            </div>
                            <p className="mt-2 text-3xl font-bold">{visitorStats.totalPageViews}</p>
                            <p className="mt-1 text-xs text-muted-foreground">All time hits</p>
                        </div>
                    </div>
                </div>

                {/* Per-Page Breakdown */}
                <div>
                    <h3 className="mb-3 text-lg font-semibold">Page Visit Breakdown</h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 dark:border-sidebar-border">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-muted-foreground">Home Page</p>
                                <LayoutTemplate className="h-5 w-5 text-blue-500" />
                            </div>
                            <p className="mt-2 text-3xl font-bold">{visitorStats.pageBreakdown.home}</p>
                            <p className="mt-1 text-xs text-muted-foreground">All time visits to /</p>
                        </div>
                        <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 dark:border-sidebar-border">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-muted-foreground">Order Ratio Checker</p>
                                <BarChart2 className="h-5 w-5 text-green-500" />
                            </div>
                            <p className="mt-2 text-3xl font-bold">{visitorStats.pageBreakdown.ratioChecker}</p>
                            <p className="mt-1 text-xs text-muted-foreground">All time visits to /order-ratio-checker</p>
                        </div>
                    </div>
                </div>

                {/* Last 7 Days Chart */}
                <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 dark:border-sidebar-border">
                    <h3 className="mb-4 text-lg font-semibold">Last 7 Days — Page Views</h3>
                    <div className="flex flex-col gap-2">
                        {/* Bar area: 160px tall, bars grow from bottom */}
                        <div className="flex h-40 items-end gap-2">
                            {visitorStats.last7Days.map((day) => {
                                const barPx = maxPageViews > 0 ? Math.max((day.pageViews / maxPageViews) * 160, day.pageViews > 0 ? 6 : 0) : 0;
                                return (
                                    <div key={day.date} className="group relative flex-1">
                                        <div className="absolute bottom-full left-1/2 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded bg-foreground px-2 py-1 text-xs text-background group-hover:block">
                                            {day.pageViews} views · {day.uniqueVisitors} visitors
                                        </div>
                                        <div
                                            className="w-full rounded-t-md bg-cyan-500/80 transition-all duration-300 hover:bg-cyan-500"
                                            style={{ height: `${barPx}px` }}
                                        />
                                    </div>
                                );
                            })}
                        </div>
                        {/* Labels row */}
                        <div className="flex gap-2">
                            {visitorStats.last7Days.map((day) => {
                                const label = new Date(day.date).toLocaleDateString('en-US', {
                                    weekday: 'short',
                                    month: 'short',
                                    day: 'numeric',
                                });
                                return (
                                    <span key={day.date} className="flex-1 text-center text-[10px] text-muted-foreground">
                                        {label}
                                    </span>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 dark:border-sidebar-border">
                        <h3 className="text-lg font-semibold">Quick Actions</h3>
                        <div className="mt-4 space-y-2">
                            <a
                                href="/admin/users"
                                className="flex items-center gap-2 rounded-lg p-3 text-sm hover:bg-accent"
                            >
                                <Users className="h-4 w-4" />
                                Manage Users
                            </a>
                            <a
                                href="/admin/users/create"
                                className="flex items-center gap-2 rounded-lg p-3 text-sm hover:bg-accent"
                            >
                                <UserCheck className="h-4 w-4" />
                                Create New User
                            </a>
                            <a
                                href="/admin/home-editor"
                                className="flex items-center gap-2 rounded-lg p-3 text-sm hover:bg-accent"
                            >
                                <LayoutTemplate className="h-4 w-4" />
                                Home Page Editor
                            </a>
                            <a
                                href="/admin/seo"
                                className="flex items-center gap-2 rounded-lg p-3 text-sm hover:bg-accent"
                            >
                                <Search className="h-4 w-4 text-blue-500" />
                                SEO Settings
                            </a>
                            <a
                                href="/admin/growever-settings"
                                className="flex items-center gap-2 rounded-lg p-3 text-sm hover:bg-accent"
                            >
                                <Settings2 className="h-4 w-4 text-purple-500" />
                                Growever API Settings
                            </a>
                            <a
                                href="/order-ratio-checker"
                                className="flex items-center gap-2 rounded-lg p-3 text-sm hover:bg-accent"
                            >
                                <BarChart2 className="h-4 w-4 text-green-500" />
                                Order Ratio Checker
                            </a>
                        </div>
                    </div>

                    <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 dark:border-sidebar-border">
                        <h3 className="text-lg font-semibold">System Info</h3>
                        <div className="mt-4 space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Total Accounts</span>
                                <span className="font-medium">{stats.totalUsers}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Admin Accounts</span>
                                <span className="font-medium">{stats.totalAdmins}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Manager Accounts</span>
                                <span className="font-medium">{stats.totalManagers}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">User Accounts</span>
                                <span className="font-medium">{stats.totalRegularUsers}</span>
                            </div>
                        </div>


                    </div>
                </div>
            </div>
        </>
    );
}

AdminDashboard.layout = {
    breadcrumbs: [
        {
            title: 'Admin Dashboard',
            href: '/admin/dashboard',
        },
    ],
};
