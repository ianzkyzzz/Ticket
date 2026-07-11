import { PaginationLinks } from '@/components/pagination-links';
import { PriorityBadge } from '@/components/priority-badge';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { priorityMeta, priorityOptions, statusMeta, statusOptions } from '@/lib/ticket-meta';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Category, Ticket } from '@/types/ticket';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Tickets', href: '/tickets' }];

interface Paginated<T> {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    total: number;
}

interface Option {
    id: number;
    name: string;
}

export default function TicketsIndex({
    tickets,
    filters,
    departments,
    categories,
    technicians,
}: {
    tickets: Paginated<Ticket>;
    filters: Record<string, string | undefined>;
    departments: Option[];
    categories: Category[];
    technicians: Option[];
}) {
    const { auth } = usePage<SharedData>().props;
    const [search, setSearch] = useState(filters.search ?? '');

    const applyFilter = (key: string, value: string) => {
        router.get(
            route('tickets.index'),
            { ...filters, [key]: value === 'all' ? undefined : value },
            { preserveState: true, replace: true },
        );
    };

    const submitSearch: FormEventHandler = (e) => {
        e.preventDefault();
        applyFilter('search', search);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tickets" />

            <div className="flex flex-1 flex-col gap-4 p-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-semibold">Tickets</h1>
                    {auth.user.role === 'employee' && (
                        <Button asChild>
                            <Link href={route('tickets.create')}>New Ticket</Link>
                        </Button>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <form onSubmit={submitSearch} className="flex items-center gap-2">
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search subject or description..."
                            className="w-64"
                        />
                        <Button type="submit" variant="secondary">
                            Search
                        </Button>
                    </form>

                    <Select value={filters.status ?? 'all'} onValueChange={(v) => applyFilter('status', v)}>
                        <SelectTrigger className="w-48"><SelectValue placeholder="Status" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All statuses</SelectItem>
                            {statusOptions.map((s) => (
                                <SelectItem key={s} value={s}>{statusMeta[s].label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select value={filters.priority ?? 'all'} onValueChange={(v) => applyFilter('priority', v)}>
                        <SelectTrigger className="w-40"><SelectValue placeholder="Priority" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All priorities</SelectItem>
                            {priorityOptions.map((p) => (
                                <SelectItem key={p} value={p}>{priorityMeta[p].label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select value={filters.category_id ?? 'all'} onValueChange={(v) => applyFilter('category_id', v)}>
                        <SelectTrigger className="w-44"><SelectValue placeholder="Category" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All categories</SelectItem>
                            {categories.map((c) => (
                                <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {auth.user.role === 'admin' && (
                        <>
                            <Select value={filters.department_id ?? 'all'} onValueChange={(v) => applyFilter('department_id', v)}>
                                <SelectTrigger className="w-44"><SelectValue placeholder="Department" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All departments</SelectItem>
                                    {departments.map((d) => (
                                        <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select value={filters.technician_id ?? 'all'} onValueChange={(v) => applyFilter('technician_id', v)}>
                                <SelectTrigger className="w-48"><SelectValue placeholder="Technician" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All technicians</SelectItem>
                                    {technicians.map((t) => (
                                        <SelectItem key={t.id} value={String(t.id)}>{t.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </>
                    )}
                </div>

                <div className="rounded-xl border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Ticket #</TableHead>
                                <TableHead>Subject</TableHead>
                                <TableHead>Requester</TableHead>
                                <TableHead>Department</TableHead>
                                <TableHead>Main Technician</TableHead>
                                <TableHead>Priority</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Created</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {tickets.data.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={8} className="py-10 text-center text-muted-foreground">
                                        No tickets found.
                                    </TableCell>
                                </TableRow>
                            )}
                            {tickets.data.map((ticket) => (
                                <TableRow key={ticket.id} className="cursor-pointer" onClick={() => router.visit(route('tickets.show', ticket.id))}>
                                    <TableCell className="font-mono text-xs">{ticket.ticket_number}</TableCell>
                                    <TableCell className="max-w-64 truncate">{ticket.subject}</TableCell>
                                    <TableCell>{ticket.employee?.name}</TableCell>
                                    <TableCell>{ticket.department?.name}</TableCell>
                                    <TableCell>{ticket.main_technician?.name ?? '—'}</TableCell>
                                    <TableCell><PriorityBadge priority={ticket.priority} /></TableCell>
                                    <TableCell><StatusBadge status={ticket.status} /></TableCell>
                                    <TableCell className="text-muted-foreground text-sm">
                                        {new Date(ticket.created_at).toLocaleDateString()}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>

                <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">{tickets.total} total tickets</p>
                    <PaginationLinks links={tickets.links} />
                </div>
            </div>
        </AppLayout>
    );
}
