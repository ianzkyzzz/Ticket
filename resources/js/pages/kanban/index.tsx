import { PriorityBadge } from '@/components/priority-badge';
import AppLayout from '@/layouts/app-layout';
import { kanbanColumns, statusMeta } from '@/lib/ticket-meta';
import { type BreadcrumbItem } from '@/types';
import { TicketPriority, TicketStatus } from '@/types/ticket';
import {
    DndContext,
    DragEndEvent,
    DragOverlay,
    DragStartEvent,
    PointerSensor,
    useDroppable,
    useDraggable,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import { Head, Link, router } from '@inertiajs/react';
import { AlertTriangle, Calendar } from 'lucide-react';
import { useState } from 'react';

interface KanbanTicket {
    id: number;
    ticket_number: string;
    subject: string;
    priority: TicketPriority;
    status: TicketStatus;
    due_date: string | null;
    category: string | null;
    department: string | null;
    employee: string | null;
    technician: string | null;
}

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Kanban', href: '/kanban' }];

function TicketCard({ ticket, isDragging = false }: { ticket: KanbanTicket; isDragging?: boolean }) {
    const isOverdue = ticket.due_date && new Date(ticket.due_date) < new Date();

    return (
        <div className={`rounded-lg border bg-card p-3 shadow-sm transition-shadow ${isDragging ? 'rotate-1 opacity-80 shadow-lg ring-2 ring-primary' : 'hover:shadow-md'}`}>
            <div className="mb-1 flex items-start justify-between gap-2">
                <Link
                    href={route('tickets.show', ticket.id)}
                    className="font-mono text-xs text-muted-foreground hover:underline"
                    onClick={(e) => isDragging && e.preventDefault()}
                >
                    {ticket.ticket_number}
                </Link>
                <PriorityBadge priority={ticket.priority} />
            </div>
            <p className="mb-2 line-clamp-2 text-sm font-medium leading-snug">{ticket.subject}</p>
            <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                {ticket.employee && <span>{ticket.employee}</span>}
                {ticket.category && <span>· {ticket.category}</span>}
            </div>
            {ticket.due_date && (
                <div className={`mt-2 flex items-center gap-1 text-xs ${isOverdue ? 'text-destructive font-medium' : 'text-muted-foreground'}`}>
                    {isOverdue ? <AlertTriangle className="h-3 w-3" /> : <Calendar className="h-3 w-3" />}
                    {new Date(ticket.due_date).toLocaleDateString()}
                </div>
            )}
        </div>
    );
}

function DraggableCard({ ticket }: { ticket: KanbanTicket }) {
    const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
        id: ticket.id,
        data: { ticket },
    });

    return (
        <div
            ref={setNodeRef}
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing"
            style={{ opacity: isDragging ? 0.3 : 1 }}
        >
            <TicketCard ticket={ticket} />
        </div>
    );
}

function KanbanColumn({ status, tickets }: { status: TicketStatus; tickets: KanbanTicket[] }) {
    const meta = statusMeta[status];
    const { setNodeRef, isOver } = useDroppable({ id: status });

    return (
        <div className="flex w-72 shrink-0 flex-col gap-2">
            <div className="flex items-center justify-between px-1">
                <span className="text-sm font-semibold">{meta.label}</span>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{tickets.length}</span>
            </div>
            <div
                ref={setNodeRef}
                className={`flex min-h-32 flex-col gap-2 rounded-lg p-2 transition-colors ${isOver ? 'bg-muted/80 ring-2 ring-primary/40' : 'bg-muted/40'}`}
                style={{ borderTop: `3px solid ${meta.hex}` }}
            >
                {tickets.map((t) => (
                    <DraggableCard key={t.id} ticket={t} />
                ))}
                {tickets.length === 0 && (
                    <div className={`flex flex-1 items-center justify-center py-6 text-xs text-muted-foreground ${isOver ? 'opacity-60' : ''}`}>
                        Drop here
                    </div>
                )}
            </div>
        </div>
    );
}

export default function KanbanIndex({ tickets: initialTickets }: { tickets: KanbanTicket[] }) {
    const [tickets, setTickets] = useState(initialTickets);
    const [activeTicket, setActiveTicket] = useState<KanbanTicket | null>(null);

    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

    const byColumn = (status: TicketStatus) => tickets.filter((t) => t.status === status);

    const handleDragStart = ({ active }: DragStartEvent) => {
        const ticket = tickets.find((t) => t.id === active.id);
        setActiveTicket(ticket ?? null);
    };

    const handleDragEnd = ({ active, over }: DragEndEvent) => {
        setActiveTicket(null);
        if (!over) return;

        const newStatus = over.id as TicketStatus;
        const ticket = tickets.find((t) => t.id === active.id);
        if (!ticket || ticket.status === newStatus) return;

        // Optimistic update
        setTickets((prev) => prev.map((t) => (t.id === ticket.id ? { ...t, status: newStatus } : t)));

        const csrfToken = decodeURIComponent(document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] ?? '');

        fetch(route('kanban.status', ticket.id), {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'X-XSRF-TOKEN': csrfToken,
            },
            body: JSON.stringify({ status: newStatus }),
        }).then((res) => {
            if (!res.ok) {
                setTickets((prev) => prev.map((t) => (t.id === ticket.id ? { ...t, status: ticket.status } : t)));
            }
        }).catch(() => {
            setTickets((prev) => prev.map((t) => (t.id === ticket.id ? { ...t, status: ticket.status } : t)));
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kanban" />

            <div className="flex flex-1 flex-col p-4">
                <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
                    <div className="flex gap-4 overflow-x-auto pb-4">
                        {kanbanColumns.map((col) => (
                            <KanbanColumn key={col} status={col} tickets={byColumn(col)} />
                        ))}
                    </div>

                    <DragOverlay dropAnimation={null}>
                        {activeTicket && <TicketCard ticket={activeTicket} isDragging />}
                    </DragOverlay>
                </DndContext>
            </div>
        </AppLayout>
    );
}
