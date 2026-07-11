import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { BarChart3, Kanban, LayoutGrid, Settings, Tag, Ticket as TicketIcon, Users } from 'lucide-react';
import AppLogo from './app-logo';

export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;
    const role = auth.user.role;

    const mainNavItems: NavItem[] = [
        { title: 'Dashboard', url: '/dashboard', icon: LayoutGrid },
        { title: 'Tickets', url: '/tickets', icon: TicketIcon },
        ...(role === 'technician' ? [{ title: 'Kanban', url: '/kanban', icon: Kanban }] : []),
        ...(role === 'admin'
            ? [
                  { title: 'Kanban', url: '/kanban', icon: Kanban },
                  { title: 'Reports', url: '/reports', icon: BarChart3 },
                  { title: 'Users', url: '/users', icon: Users },
                  { title: 'Departments', url: '/departments', icon: Settings },
                  { title: 'Categories', url: '/categories', icon: Tag },
              ]
            : []),
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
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
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
