<?php

namespace App\Enums;

enum TicketPriority: string
{
    case Low = 'low';
    case Medium = 'medium';
    case High = 'high';
    case Critical = 'critical';

    public function label(): string
    {
        return ucfirst($this->value);
    }

    /**
     * Tailwind color classes used consistently across badges/charts.
     */
    public function color(): string
    {
        return match ($this) {
            self::Low => 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
            self::Medium => 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
            self::High => 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300',
            self::Critical => 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
        };
    }

    public function hex(): string
    {
        return match ($this) {
            self::Low => '#64748b',
            self::Medium => '#3b82f6',
            self::High => '#f59e0b',
            self::Critical => '#ef4444',
        };
    }

    /**
     * Default SLA offset (in days) used to compute a due date at ticket creation.
     */
    public function slaDays(): int
    {
        return match ($this) {
            self::Critical => 1,
            self::High => 3,
            self::Medium => 5,
            self::Low => 7,
        };
    }
}
