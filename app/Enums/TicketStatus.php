<?php

namespace App\Enums;

enum TicketStatus: string
{
    case Open = 'open';
    case Assigned = 'assigned';
    case InProgress = 'in_progress';
    case WaitingForEmployee = 'waiting_for_employee';
    case OnHold = 'on_hold';
    case Resolved = 'resolved';
    case Closed = 'closed';
    case Cancelled = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::Open => 'Open',
            self::Assigned => 'Assigned',
            self::InProgress => 'In Progress',
            self::WaitingForEmployee => 'Waiting for Employee',
            self::OnHold => 'On Hold',
            self::Resolved => 'Resolved',
            self::Closed => 'Closed',
            self::Cancelled => 'Cancelled',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::Open => 'bg-sky-100 text-sky-700 dark:bg-sky-900 dark:text-sky-300',
            self::Assigned => 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300',
            self::InProgress => 'bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-300',
            self::WaitingForEmployee => 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300',
            self::OnHold => 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
            self::Resolved => 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300',
            self::Closed => 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
            self::Cancelled => 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
        };
    }

    public function hex(): string
    {
        return match ($this) {
            self::Open => '#0ea5e9',
            self::Assigned => '#6366f1',
            self::InProgress => '#8b5cf6',
            self::WaitingForEmployee => '#f59e0b',
            self::OnHold => '#f97316',
            self::Resolved => '#10b981',
            self::Closed => '#64748b',
            self::Cancelled => '#ef4444',
        };
    }

    /**
     * Statuses shown as columns on the Kanban board.
     *
     * @return array<int, self>
     */
    public static function kanbanColumns(): array
    {
        return [
            self::Open,
            self::Assigned,
            self::InProgress,
            self::WaitingForEmployee,
            self::OnHold,
            self::Resolved,
        ];
    }

    public function isClosed(): bool
    {
        return in_array($this, [self::Resolved, self::Closed, self::Cancelled], true);
    }
}
