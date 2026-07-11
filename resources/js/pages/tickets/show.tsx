import { AssignmentPanel } from '@/components/assignment-panel';
import { AttachmentUploader } from '@/components/attachment-uploader';
import { CommentThread } from '@/components/comment-thread';
import { PriorityBadge } from '@/components/priority-badge';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { priorityMeta, priorityOptions, statusMeta, statusOptions } from '@/lib/ticket-meta';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Ticket } from '@/types/ticket';
import { Head, router, usePage } from '@inertiajs/react';
import { toast } from 'sonner';

interface Option {
    id: number;
    name: string;
}

export default function ShowTicket({ ticket, technicians, admins }: { ticket: Ticket; technicians: Option[]; admins: Option[] }) {
    const { auth } = usePage<SharedData>().props;
    const isAdmin = auth.user.role === 'admin';
    const isMainTechnician = ticket.main_technician_id === auth.user.id;
    const isAssistingTechnician = (ticket.assisting_technicians ?? []).some((t) => t.id === auth.user.id);
    const canChangeStatus = isAdmin || isMainTechnician || isAssistingTechnician;
    const isOwner = ticket.employee?.id === auth.user.id;
    const canReopen = isOwner && ticket.status === 'resolved';

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Tickets', href: '/tickets' },
        { title: ticket.ticket_number, href: route('tickets.show', ticket.id) },
    ];

    const updateStatus = (status: string) => {
        router.patch(
            route('tickets.status', ticket.id),
            { status },
            { preserveScroll: true, onSuccess: () => toast.success('Status updated') },
        );
    };

    const reopenTicket = () => {
        router.patch(
            route('tickets.reopen', ticket.id),
            {},
            { preserveScroll: true, onSuccess: () => toast.success('Ticket reopened') },
        );
    };

    const updatePriority = (priority: string) => {
        router.patch(
            route('tickets.priority', ticket.id),
            { priority },
            { preserveScroll: true, onSuccess: () => toast.success('Priority updated') },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={ticket.ticket_number} />

            <div className="grid flex-1 gap-4 p-4 lg:grid-cols-3">
                <div className="space-y-4 lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="font-mono text-xs text-muted-foreground">{ticket.ticket_number}</p>
                                    <CardTitle className="mt-1">{ticket.subject}</CardTitle>
                                </div>
                                <div className="flex gap-2">
                                    <PriorityBadge priority={ticket.priority} />
                                    <StatusBadge status={ticket.status} />
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="whitespace-pre-wrap text-sm">{ticket.description}</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Attachments</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <AttachmentUploader ticketId={ticket.id} attachments={ticket.attachments ?? []} />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Comments</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <CommentThread ticketId={ticket.id} comments={ticket.comments ?? []} />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Activity</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {(ticket.activity_logs ?? []).length === 0 && (
                                <p className="text-sm text-muted-foreground">No activity yet.</p>
                            )}
                            <ul className="space-y-3">
                                {(ticket.activity_logs ?? []).map((log) => (
                                    <li key={log.id} className="text-sm">
                                        <span className="text-muted-foreground">{new Date(log.created_at).toLocaleString()}</span>
                                        {' — '}
                                        {log.description}
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Requester</span>
                                <span>{ticket.employee?.name}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Department</span>
                                <span>{ticket.department?.name}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Category</span>
                                <span>{ticket.category?.name}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Due date</span>
                                <span>{ticket.due_date ? new Date(ticket.due_date).toLocaleDateString() : '—'}</span>
                            </div>
                            {ticket.closed_at && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Closed</span>
                                    <span>{new Date(ticket.closed_at).toLocaleDateString()}</span>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {canChangeStatus && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Status</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Select value={ticket.status} onValueChange={updateStatus}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {statusOptions.map((s) => (
                                            <SelectItem key={s} value={s}>
                                                {statusMeta[s].label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </CardContent>
                        </Card>
                    )}

                    {canReopen && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Not resolved?</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <p className="text-sm text-muted-foreground">
                                    If this issue isn't actually fixed, you can reopen the ticket and send it back to the technician.
                                </p>
                                <Button variant="outline" className="w-full" onClick={reopenTicket}>
                                    Reopen ticket
                                </Button>
                            </CardContent>
                        </Card>
                    )}

                    {isAdmin && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Priority</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Select value={ticket.priority} onValueChange={updatePriority}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {priorityOptions.map((p) => (
                                            <SelectItem key={p} value={p}>
                                                {priorityMeta[p].label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </CardContent>
                        </Card>
                    )}

                    {isAdmin && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Assignment</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <AssignmentPanel ticket={ticket} technicians={technicians} admins={admins} />
                            </CardContent>
                        </Card>
                    )}

                    {!isAdmin && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Assigned To</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Main Technician</span>
                                    <span>{ticket.main_technician?.name ?? 'Unassigned'}</span>
                                </div>
                                {(ticket.assisting_technicians ?? []).length > 0 && (
                                    <div>
                                        <span className="text-muted-foreground">Assisting</span>
                                        <ul className="mt-1 list-inside list-disc">
                                            {(ticket.assisting_technicians ?? []).map((t) => (
                                                <li key={t.id}>{t.name}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>

            <Separator className="my-2" />
        </AppLayout>
    );
}
