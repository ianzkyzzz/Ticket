import { PriorityBadge } from '@/components/priority-badge';
import { StatCard } from '@/components/stat-card';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { CheckCircle, Clock, InboxIcon, PlusCircle, Ticket } from 'lucide-react';

interface EmployeeStats {
    total: number;
    open: number;
    closed: number;
    pending: number;
}

interface RecentTicket {
    id: number;
    ticket_number: string;
    subject: string;
    status: string;
    priority: string;
    created_at: string;
    main_technician?: { name: string } | null;
}

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: '/dashboard' }];

export default function EmployeeDashboard({ stats, recentTickets }: { stats: EmployeeStats; recentTickets: RecentTicket[] }) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="My Dashboard" />

            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-semibold">My Tickets</h1>
                    <Button asChild>
                        <Link href="/tickets/create">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            New Ticket
                        </Link>
                    </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard title="Total Tickets" value={stats.total} icon={Ticket} />
                    <StatCard title="Open" value={stats.open} icon={InboxIcon} />
                    <StatCard title="Pending" value={stats.pending} icon={Clock} variant="warning" />
                    <StatCard title="Closed" value={stats.closed} icon={CheckCircle} variant="success" />
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Recent Updates</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {recentTickets.length === 0 ? (
                            <div className="flex flex-col items-center gap-2 py-8 text-center text-muted-foreground">
                                <Ticket className="h-10 w-10 opacity-30" />
                                <p className="text-sm">No tickets yet.</p>
                                <Button asChild size="sm" variant="secondary">
                                    <Link href="/tickets/create">Create your first ticket</Link>
                                </Button>
                            </div>
                        ) : (
                            <div className="divide-y">
                                {recentTickets.map((t) => (
                                    <div key={t.id} className="flex items-center gap-3 py-3 text-sm">
                                        <div className="flex-1 min-w-0">
                                            <Link href={route('tickets.show', t.id)} className="font-medium hover:underline line-clamp-1">
                                                {t.subject}
                                            </Link>
                                            <p className="text-xs text-muted-foreground">
                                                {t.ticket_number}
                                                {t.main_technician && <span className="ml-2">· {t.main_technician.name}</span>}
                                                <span className="ml-2">{new Date(t.created_at).toLocaleDateString()}</span>
                                            </p>
                                        </div>
                                        <div className="flex gap-1 shrink-0">
                                            <PriorityBadge priority={t.priority as any} />
                                            <StatusBadge status={t.status as any} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
