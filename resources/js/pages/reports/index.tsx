import { PriorityBadge } from '@/components/priority-badge';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { priorityOptions, statusOptions } from '@/lib/ticket-meta';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Download, FileSpreadsheet, Filter } from 'lucide-react';
import { useState } from 'react';

interface FilterOption { id: number; name: string; }
interface TicketRow {
    id: number; ticket_number: string; subject: string;
    priority: string; status: string; department: string | null;
    category: string | null; employee: string | null;
    main_technician: string | null; created_at: string; closed_at: string | null;
}
interface Summary {
    total: number;
    by_priority: Record<string, number>;
    by_status: Record<string, number>;
    by_department: Record<string, number>;
}
interface Filters {
    department_id?: string; technician_id?: string; priority?: string;
    status?: string; category_id?: string; date_from?: string; date_to?: string;
}

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Reports', href: '/reports' }];

export default function ReportsIndex({
    tickets, summary, filters, departments, categories, technicians,
}: {
    tickets: TicketRow[]; summary: Summary; filters: Filters;
    departments: FilterOption[]; categories: FilterOption[]; technicians: FilterOption[];
}) {
    const [form, setForm] = useState<Filters>(filters);

    const applyFilters = () => {
        router.get(route('reports.index'), form as Record<string, string>, { preserveState: true });
    };

    const clearFilters = () => {
        setForm({});
        router.get(route('reports.index'));
    };

    const exportUrl = (type: 'excel' | 'pdf') => {
        const params = new URLSearchParams(form as Record<string, string>).toString();
        const base = type === 'excel' ? route('reports.export.excel') : route('reports.export.pdf');
        return params ? `${base}?${params}` : base;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Reports" />
            <div className="flex flex-1 flex-col gap-6 p-6">

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base"><Filter className="h-4 w-4" />Filters</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="space-y-1">
                                <Label className="text-xs">Department</Label>
                                <Select value={form.department_id ?? ''} onValueChange={(v) => setForm((f) => ({ ...f, department_id: v || undefined }))}>
                                    <SelectTrigger><SelectValue placeholder="All" /></SelectTrigger>
                                    <SelectContent>
                                        {departments.map((d) => <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Technician</Label>
                                <Select value={form.technician_id ?? ''} onValueChange={(v) => setForm((f) => ({ ...f, technician_id: v || undefined }))}>
                                    <SelectTrigger><SelectValue placeholder="All" /></SelectTrigger>
                                    <SelectContent>
                                        {technicians.map((t) => <SelectItem key={t.id} value={String(t.id)}>{t.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Priority</Label>
                                <Select value={form.priority ?? ''} onValueChange={(v) => setForm((f) => ({ ...f, priority: v || undefined }))}>
                                    <SelectTrigger><SelectValue placeholder="All" /></SelectTrigger>
                                    <SelectContent>
                                        {priorityOptions.map((p) => <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Status</Label>
                                <Select value={form.status ?? ''} onValueChange={(v) => setForm((f) => ({ ...f, status: v || undefined }))}>
                                    <SelectTrigger><SelectValue placeholder="All" /></SelectTrigger>
                                    <SelectContent>
                                        {statusOptions.map((s) => <SelectItem key={s} value={s} className="capitalize">{s.replace('_', ' ')}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Category</Label>
                                <Select value={form.category_id ?? ''} onValueChange={(v) => setForm((f) => ({ ...f, category_id: v || undefined }))}>
                                    <SelectTrigger><SelectValue placeholder="All" /></SelectTrigger>
                                    <SelectContent>
                                        {categories.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Date From</Label>
                                <Input type="date" value={form.date_from ?? ''} onChange={(e) => setForm((f) => ({ ...f, date_from: e.target.value || undefined }))} />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Date To</Label>
                                <Input type="date" value={form.date_to ?? ''} onChange={(e) => setForm((f) => ({ ...f, date_to: e.target.value || undefined }))} />
                            </div>
                        </div>
                        <div className="mt-4 flex gap-2">
                            <Button onClick={applyFilters}>Apply</Button>
                            <Button variant="ghost" onClick={clearFilters}>Clear</Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Summary */}
                <div className="grid gap-4 sm:grid-cols-3">
                    <Card>
                        <CardHeader><CardTitle className="text-sm">Total Tickets</CardTitle></CardHeader>
                        <CardContent><p className="text-3xl font-bold">{summary.total}</p></CardContent>
                    </Card>
                    <Card>
                        <CardHeader><CardTitle className="text-sm">By Priority</CardTitle></CardHeader>
                        <CardContent>
                            <div className="space-y-1 text-sm">
                                {Object.entries(summary.by_priority).map(([k, v]) => (
                                    <div key={k} className="flex justify-between"><span className="capitalize">{k}</span><span className="font-medium">{v}</span></div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader><CardTitle className="text-sm">By Status</CardTitle></CardHeader>
                        <CardContent>
                            <div className="space-y-1 text-sm">
                                {Object.entries(summary.by_status).map(([k, v]) => (
                                    <div key={k} className="flex justify-between"><span className="capitalize">{k.replace('_', ' ')}</span><span className="font-medium">{v}</span></div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Export */}
                <div className="flex gap-2">
                    <Button asChild variant="outline">
                        <a href={exportUrl('excel')}><FileSpreadsheet className="mr-2 h-4 w-4" />Export Excel</a>
                    </Button>
                    <Button asChild variant="outline">
                        <a href={exportUrl('pdf')}><Download className="mr-2 h-4 w-4" />Export PDF</a>
                    </Button>
                </div>

                {/* Table */}
                <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Ticket #</TableHead>
                                <TableHead>Subject</TableHead>
                                <TableHead>Priority</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Department</TableHead>
                                <TableHead>Employee</TableHead>
                                <TableHead>Technician</TableHead>
                                <TableHead>Created</TableHead>
                                <TableHead>Closed</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {tickets.length === 0 && (
                                <TableRow><TableCell colSpan={9} className="text-center text-muted-foreground py-8">No tickets found.</TableCell></TableRow>
                            )}
                            {tickets.map((t) => (
                                <TableRow key={t.id}>
                                    <TableCell>
                                        <Link href={route('tickets.show', t.id)} className="font-mono text-xs hover:underline">{t.ticket_number}</Link>
                                    </TableCell>
                                    <TableCell className="max-w-48 truncate">{t.subject}</TableCell>
                                    <TableCell><PriorityBadge priority={t.priority as any} /></TableCell>
                                    <TableCell><StatusBadge status={t.status as any} /></TableCell>
                                    <TableCell>{t.department ?? '—'}</TableCell>
                                    <TableCell>{t.employee ?? '—'}</TableCell>
                                    <TableCell>{t.main_technician ?? '—'}</TableCell>
                                    <TableCell className="text-xs">{t.created_at}</TableCell>
                                    <TableCell className="text-xs">{t.closed_at ?? '—'}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </AppLayout>
    );
}
