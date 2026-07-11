import { PriorityBadge } from '@/components/priority-badge';
import { StatCard } from '@/components/stat-card';
import { StatusBadge } from '@/components/status-badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { AlertTriangle, Clock, InboxIcon, Loader } from 'lucide-react';

interface TechStats {
    my_open: number;
    my_in_progress: number;
    due_today: number;
    overdue: number;
}

interface RecentTicket {
    id: number;
    ticket_number: string;
    subject: string;
    status: string;
    priority: string;
    due_date: string | null;
    updated_at: string;
}

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: '/dashboard' }];

export default function TechnicianDashboard({ stats, recentlyUpdated }: { stats: TechStats; recentlyUpdated: RecentTicket[] }) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="My Dashboard" />

            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard title="My Open Tickets" value={stats.my_open} icon={InboxIcon} />
                    <StatCard title="In Progress" value={stats.my_in_progress} icon={Loader} />
                    <StatCard title="Due Today" value={stats.due_today} icon={Clock} variant="warning" />
                    <StatCard title="Overdue" value={stats.overdue} icon={AlertTriangle} variant="destructive" />
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Recently Updated</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {recentlyUpdated.length === 0 ? (
                            <p className="text-sm text-muted-foreground">No tickets assigned to you.</p>
                        ) : (
                            <div className="divide-y">
                                {recentlyUpdated.map((t) => {
                                    const isOverdue = t.due_date && new Date(t.due_date) < new Date();
                                    return (
                                        <div key={t.id} className="flex items-center gap-3 py-3 text-sm">
                                            <div className="flex-1 min-w-0">
                                                <Link href={route('tickets.show', t.id)} className="font-medium hover:underline line-clamp-1">
                                                    {t.subject}
                                                </Link>
                                                <p className="text-xs text-muted-foreground">
                                                    {t.ticket_number}
                                                    {t.due_date && (
                                                        <span className={isOverdue ? 'text-destructive ml-2 font-medium' : ' ml-2'}>
                                                            Due {new Date(t.due_date).toLocaleDateString()}
                                                        </span>
                                                    )}
                                                </p>
                                            </div>
                                            <div className="flex gap-1 shrink-0">
                                                <PriorityBadge priority={t.priority as any} />
                                                <StatusBadge status={t.status as any} />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>

                <div className="flex justify-end">
                    <Link href="/kanban" className="text-sm text-primary hover:underline">
                        Open Kanban board →
                    </Link>
                </div>
            </div>
        </AppLayout>
    );
}
