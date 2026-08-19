import { Link, usePage } from '@inertiajs/react';
import { LayoutGrid, LayoutTemplate, Search, Shield, Users, UserCheck, Download, Settings2, BarChart2, FileText, Tv2, Bell, Code } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import type { NavItem } from '@/types';
import type { UserRole } from '@/types/auth';

function getNavItems(role: UserRole): NavItem[] {
    switch (role) {
        case 'admin':
            return [
                { title: 'Dashboard', href: '/admin/dashboard', icon: Shield },
                { title: 'Manage Users', href: '/admin/users', icon: Users },
                { title: 'Home Page Editor', href: '/admin/home-editor', icon: LayoutTemplate },
                { title: 'SEO Settings', href: '/admin/seo', icon: Search },
                { title: 'Downloadable Files', href: '/admin/downloadable-files', icon: Download },
                { title: 'Growever API Settings', href: '/admin/growever-settings', icon: Settings2 },
                { title: 'Meta Pixel Settings', href: '/admin/meta-pixel', icon: Tv2 },
                { title: 'Popup Notice', href: '/admin/popup-notice', icon: Bell },
                { title: 'API Popup Settings', href: '/admin/api-popup-settings', icon: Code },
                { title: 'ORC Page Editor', href: '/admin/orc-page-editor', icon: FileText },
                { title: 'Order Ratio Checker', href: '/order-ratio-checker', icon: BarChart2 },
            ];
        case 'manager':
            return [
                { title: 'Dashboard', href: '/manager/dashboard', icon: UserCheck },
                { title: 'Order Ratio Checker', href: '/order-ratio-checker', icon: BarChart2 },
            ];
        default:
            return [
                { title: 'Dashboard', href: '/user/dashboard', icon: LayoutGrid },
                { title: 'Order Ratio Checker', href: '/order-ratio-checker', icon: BarChart2 },
            ];
    }
}

function getDashboardHref(role: UserRole): string {
    switch (role) {
        case 'admin':
            return '/admin/dashboard';
        case 'manager':
            return '/manager/dashboard';
        default:
            return '/user/dashboard';
    }
}

const footerNavItems: NavItem[] = [];

export function AppSidebar() {
    const { auth } = usePage().props;
    const role = (auth.user?.role as UserRole) || 'user';
    const mainNavItems = getNavItems(role);
    const dashboardHref = getDashboardHref(role);

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboardHref} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
