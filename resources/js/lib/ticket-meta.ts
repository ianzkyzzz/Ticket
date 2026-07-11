import { TicketPriority, TicketStatus } from '@/types/ticket';

export const priorityMeta: Record<TicketPriority, { label: string; color: string; hex: string }> = {
    low: { label: 'Low', color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300', hex: '#64748b' },
    medium: { label: 'Medium', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300', hex: '#3b82f6' },
    high: { label: 'High', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300', hex: '#f59e0b' },
    critical: { label: 'Critical', color: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300', hex: '#ef4444' },
};

export const statusMeta: Record<TicketStatus, { label: string; color: string; hex: string }> = {
    open: { label: 'Open', color: 'bg-sky-100 text-sky-700 dark:bg-sky-900 dark:text-sky-300', hex: '#0ea5e9' },
    assigned: { label: 'Assigned', color: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300', hex: '#6366f1' },
    in_progress: { label: 'In Progress', color: 'bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-300', hex: '#8b5cf6' },
    waiting_for_employee: { label: 'Waiting for Employee', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300', hex: '#f59e0b' },
    on_hold: { label: 'On Hold', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300', hex: '#f97316' },
    resolved: { label: 'Resolved', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300', hex: '#10b981' },
    closed: { label: 'Closed', color: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300', hex: '#64748b' },
    cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300', hex: '#ef4444' },
};

export const kanbanColumns: TicketStatus[] = ['open', 'assigned', 'in_progress', 'waiting_for_employee', 'on_hold', 'resolved'];

export const priorityOptions: TicketPriority[] = ['low', 'medium', 'high', 'critical'];
export const statusOptions: TicketStatus[] = ['open', 'assigned', 'in_progress', 'waiting_for_employee', 'on_hold', 'resolved', 'closed', 'cancelled'];
