import { PriorityBadge } from '@/components/priority-badge';
import { StatCard } from '@/components/stat-card';
import { StatusBadge } from '@/components/status-badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { AlertTriangle, Clock, Ticket, TrendingUp, Users, XCircle } from 'lucide-react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

interface AdminStats {
    total: number;
    open: number;
    in_progress: number;
    closed_today: number;
    critical: number;
    overdue: number;
    avg_resolution_hours: number | null;
}

interface NameCount { name: string; count: number; }
interface PriorityCount { priority: string; count: number; }
interface RecentTicket {
    id: number;
    ticket_number: string;
    subject: string;
    status: string;
    priority: string;
    created_at: string;
    employee?: { name: string } | null;
}

interface Props {
    stats: AdminStats;
    workload: NameCount[];
    byDepartment: NameCount[];
    byPriority: PriorityCount[];
    recentTickets: RecentTicket[];
    period: string;
}

const PRIORITY_COLORS: Record<string, string> = {
    low: '#64748b',
    medium: '#3b82f6',
    high: '#f59e0b',
    critical: '#ef4444',
};

const PERIODS = [
    { key: 'today', label: 'Today' },
    { key: 'week',  label: 'This Week' },
    { key: 'month', label: 'This Month' },
    { key: 'year',  label: 'This Year' },
    { key: 'all',   label: 'All Time' },
];

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: '/dashboard' }];

const BarTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="rounded-md border bg-popover px-3 py-2 text-sm shadow-md">
            <p className="font-medium mb-1">{label}</p>
            <p className="text-primary">{payload[0].value} ticket{payload[0].value !== 1 ? 's' : ''}</p>
        </div>
    );
};

const PieTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="rounded-md border bg-popover px-3 py-2 text-sm shadow-md">
            <p className="font-medium" style={{ color: payload[0].payload.fill }}>{payload[0].name}</p>
            <p>{payload[0].value} ticket{payload[0].value !== 1 ? 's' : ''}</p>
        </div>
    );
};

export default function AdminDashboard({ stats, workload, byDepartment, byPriority, recentTickets, period }: Props) {
    const priorityData = byPriority.map((p) => ({
        name: p.priority.charAt(0).toUpperCase() + p.priority.slice(1),
        value: p.count,
        fill: PRIORITY_COLORS[p.priority] ?? '#64748b',
    }));

    const setPeriod = (p: string) => router.get('/dashboard', { period: p }, { preserveScroll: true, replace: true });

    const closedLabel = period === 'today' ? 'Closed Today'
        : period === 'week'  ? 'Closed This Week'
        : period === 'month' ? 'Closed This Month'
        : period === 'year'  ? 'Closed This Year'
        : 'Closed (All)';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Admin Dashboard" />

            <div className="flex flex-1 flex-col gap-6 p-6">

                {/* Period Tabs */}
                <div className="flex gap-1 rounded-lg border bg-muted p-1 w-fit">
                    {PERIODS.map((p) => (
                        <button
                            key={p.key}
                            onClick={() => setPeriod(p.key)}
                            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
                                period === p.key
                                    ? 'bg-background text-foreground shadow-sm'
                                    : 'text-muted-foreground hover:text-foreground'
                            }`}
                        >
                            {p.label}
                        </button>
                    ))}
                </div>

                {/* Stats row */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
                    <StatCard title="Total Tickets" value={stats.total} icon={Ticket} />
                    <StatCard title="Open" value={stats.open} icon={TrendingUp} />
                    <StatCard title="In Progress" value={stats.in_progress} icon={TrendingUp} variant="default" />
                    <StatCard title={closedLabel} value={stats.closed_today} icon={XCircle} variant="success" />
                    <StatCard title="Critical" value={stats.critical} icon={AlertTriangle} variant="destructive" />
                    <StatCard title="Overdue" value={stats.overdue} icon={Clock} variant="warning" />
                    <StatCard
                        title="Avg Resolution"
                        value={stats.avg_resolution_hours != null ? `${stats.avg_resolution_hours}h` : '—'}
                        icon={Clock}
                        description="average hours to close"
                    />
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                    {/* By Department */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Open Tickets by Department</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={250}>
                                <BarChart data={byDepartment} layout="vertical" margin={{ left: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                                    <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11 }} />
                                    <Tooltip content={<BarTooltip />} />
                                    <Bar dataKey="count" name="Tickets" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    {/* By Priority */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Open Tickets by Priority</CardTitle>
                        </CardHeader>
                        <CardContent className="flex items-center justify-center">
                            <ResponsiveContainer width="100%" height={250}>
                                <PieChart>
                                    <Pie data={priorityData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, value }) => `${value}`}>
                                        {priorityData.map((entry, i) => (
                                            <Cell key={i} fill={entry.fill} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<PieTooltip />} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                    {/* Technician Workload */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Technician Workload</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {workload.length === 0 ? (
                                <p className="text-sm text-muted-foreground">No technicians assigned.</p>
                            ) : (
                                <ResponsiveContainer width="100%" height={Math.max(workload.length * 36, 120)}>
                                    <BarChart data={workload} layout="vertical" margin={{ left: 20 }}>
                                        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                        <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                                        <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11 }} />
                                        <Tooltip content={<BarTooltip />} />
                                        <Bar dataKey="count" name="Open Tickets" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </CardContent>
                    </Card>

                    {/* Recent Tickets */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Recent Tickets</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {recentTickets.map((t) => (
                                    <div key={t.id} className="flex items-start gap-3 text-sm">
                                        <div className="flex-1 min-w-0">
                                            <Link href={route('tickets.show', t.id)} className="font-medium hover:underline line-clamp-1">
                                                {t.subject}
                                            </Link>
                                            <p className="text-xs text-muted-foreground">
                                                {t.ticket_number} · {t.employee?.name}
                                            </p>
                                        </div>
                                        <div className="flex gap-1 shrink-0">
                                            <PriorityBadge priority={t.priority as any} />
                                            <StatusBadge status={t.status as any} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
