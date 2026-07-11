<?php

namespace App\Policies;

use App\Enums\Role;
use App\Enums\TicketStatus;
use App\Models\Ticket;
use App\Models\User;

class TicketPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return true;
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Ticket $ticket): bool
    {
        return match ($user->role) {
            Role::Admin => true,
            Role::Technician => $ticket->main_technician_id === $user->id
                || $ticket->assistingTechnicians()->where('users.id', $user->id)->exists(),
            Role::Employee => $ticket->employee_id === $user->id,
        };
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return in_array($user->role, [Role::Employee, Role::Admin], true);
    }

    /**
     * Determine whether the user can update the model's core fields (subject/description/category).
     * Employees cannot edit after submission; only admins may.
     */
    public function update(User $user, Ticket $ticket): bool
    {
        return $user->role === Role::Admin;
    }

    /**
     * Determine whether the user can assign/reassign technicians and the admin.
     */
    public function assign(User $user, Ticket $ticket): bool
    {
        return $user->role === Role::Admin;
    }

    /**
     * Determine whether the user can change ticket priority.
     */
    public function changePriority(User $user, Ticket $ticket): bool
    {
        return $user->role === Role::Admin;
    }

    /**
     * Determine whether the user can change ticket status.
     * Main technician and assisting technicians may update progress; admin always may.
     */
    public function changeStatus(User $user, Ticket $ticket): bool
    {
        return match ($user->role) {
            Role::Admin => true,
            Role::Technician => $ticket->main_technician_id === $user->id
                || $ticket->assistingTechnicians()->where('users.id', $user->id)->exists(),
            Role::Employee => false,
        };
    }

    /**
     * Determine whether the user can reopen a resolved ticket.
     * The requesting employee (owner) may reopen their own ticket if it was resolved
     * but they feel the issue is not actually done. Admins may always reopen.
     */
    public function reopen(User $user, Ticket $ticket): bool
    {
        if ($ticket->status !== TicketStatus::Resolved) {
            return false;
        }

        return match ($user->role) {
            Role::Admin => true,
            Role::Employee => $ticket->employee_id === $user->id,
            default => false,
        };
    }

    /**
     * Determine whether the user can decline/reject a ticket with a reason.
     * Admin only, and only while the ticket is still active (not already closed).
     */
    public function decline(User $user, Ticket $ticket): bool
    {
        return $user->role === Role::Admin && ! $ticket->status->isClosed();
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, Ticket $ticket): bool
    {
        return $user->role === Role::Admin;
    }
}
