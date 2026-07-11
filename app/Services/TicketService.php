<?php

namespace App\Services;

use App\Enums\ActivityAction;
use App\Enums\Role;
use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use App\Models\Ticket;
use App\Models\User;
use App\Notifications\PriorityChangedNotification;
use App\Notifications\StatusUpdatedNotification;
use App\Notifications\TechnicianChangedNotification;
use App\Notifications\TicketAssignedNotification;
use App\Notifications\TicketClosedNotification;
use App\Notifications\TicketCreatedNotification;
use App\Notifications\TicketDeclinedNotification;
use App\Notifications\TicketResolvedNotification;
use Illuminate\Support\Facades\Notification;

class TicketService
{
    public function __construct(private ActivityLogService $activityLog)
    {
    }

    /**
     * Create a new ticket on behalf of the given employee, inheriting their department
     * and computing a default due date from the priority's SLA.
     */
    public function create(User $employee, array $data): Ticket
    {
        $priority = TicketPriority::from($data['priority'] ?? TicketPriority::Medium->value);

        $ticket = Ticket::create([
            'subject' => $data['subject'],
            'description' => $data['description'],
            'category_id' => $data['category_id'],
            'department_id' => $data['department_id'] ?? $employee->department_id,
            'employee_id' => $employee->id,
            'priority' => $priority,
            'status' => TicketStatus::Open,
            'due_date' => now()->addDays($priority->slaDays()),
        ]);

        $this->activityLog->log(
            $ticket,
            $employee,
            ActivityAction::Created,
            "Ticket {$ticket->ticket_number} created by {$employee->name}.",
        );

        Notification::send(User::where('role', Role::Admin)->get(), new TicketCreatedNotification($ticket));

        return $ticket;
    }

    /**
     * Assign (or reassign) the main technician, assisting technicians, and responsible admin.
     *
     * @param  array<int>  $assistingTechnicianIds
     */
    public function assignTechnicians(
        Ticket $ticket,
        User $actor,
        ?int $mainTechnicianId,
        array $assistingTechnicianIds,
        ?int $assignedAdminId,
    ): Ticket {
        $previousMainTechnician = $ticket->mainTechnician;
        $mainTechnicianChanged = $ticket->main_technician_id !== $mainTechnicianId;

        $ticket->assigned_admin_id = $assignedAdminId;
        $ticket->main_technician_id = $mainTechnicianId;

        if ($mainTechnicianId && $ticket->status === TicketStatus::Open) {
            $ticket->status = TicketStatus::Assigned;
        }

        $ticket->save();

        $ticket->assistingTechnicians()->sync(collect($assistingTechnicianIds)->mapWithKeys(fn (int $userId) => [
            $userId => ['assigned_by' => $actor->id, 'assigned_at' => now()],
        ])->all());

        $newMainTechnician = $mainTechnicianId ? User::find($mainTechnicianId) : null;

        if ($mainTechnicianChanged) {
            if ($previousMainTechnician) {
                $this->activityLog->log(
                    $ticket,
                    $actor,
                    ActivityAction::TechnicianChanged,
                    "Main technician changed from {$previousMainTechnician->name} to ".($newMainTechnician?->name ?? 'none').'.',
                    'main_technician_id',
                    $previousMainTechnician->name,
                    $newMainTechnician?->name,
                );

                $recipients = collect([$previousMainTechnician, $newMainTechnician, $ticket->employee])->filter();
                Notification::send($recipients, new TechnicianChangedNotification($ticket));
            } elseif ($newMainTechnician) {
                $this->activityLog->log(
                    $ticket,
                    $actor,
                    ActivityAction::Assigned,
                    "{$newMainTechnician->name} assigned as main technician.",
                    'main_technician_id',
                    null,
                    $newMainTechnician->name,
                );

                $recipients = collect([$newMainTechnician, ...$ticket->assistingTechnicians])->filter();
                Notification::send($recipients, new TicketAssignedNotification($ticket));
            }
        }

        return $ticket->fresh();
    }

    public function changeStatus(Ticket $ticket, User $actor, TicketStatus $newStatus): Ticket
    {
        $oldStatus = $ticket->status;

        if ($oldStatus === $newStatus) {
            return $ticket;
        }

        $ticket->status = $newStatus;
        $ticket->closed_at = $newStatus->isClosed() ? now() : null;
        $ticket->save();

        $this->activityLog->log(
            $ticket,
            $actor,
            ActivityAction::StatusChanged,
            "Status changed from \"{$oldStatus->label()}\" to \"{$newStatus->label()}\" by {$actor->name}.",
            'status',
            $oldStatus->label(),
            $newStatus->label(),
        );

        $recipients = collect([$ticket->employee, $ticket->mainTechnician, ...$ticket->assistingTechnicians])->filter();
        Notification::send($recipients, new StatusUpdatedNotification($ticket));

        if ($newStatus === TicketStatus::Resolved) {
            Notification::send($ticket->employee, new TicketResolvedNotification($ticket));
        }

        if ($newStatus === TicketStatus::Closed) {
            $this->activityLog->log($ticket, $actor, ActivityAction::Closed, "Ticket {$ticket->ticket_number} closed by {$actor->name}.");
            Notification::send($recipients, new TicketClosedNotification($ticket));
        }

        return $ticket;
    }

    public function changePriority(Ticket $ticket, User $actor, TicketPriority $newPriority): Ticket
    {
        $oldPriority = $ticket->priority;

        if ($oldPriority === $newPriority) {
            return $ticket;
        }

        $ticket->priority = $newPriority;

        if (! $ticket->status->isClosed()) {
            $ticket->due_date = $ticket->created_at->copy()->addDays($newPriority->slaDays());
        }

        $ticket->save();

        $this->activityLog->log(
            $ticket,
            $actor,
            ActivityAction::PriorityChanged,
            "Priority changed from \"{$oldPriority->label()}\" to \"{$newPriority->label()}\" by {$actor->name}.",
            'priority',
            $oldPriority->label(),
            $newPriority->label(),
        );

        $recipients = collect([$ticket->assignedAdmin, $ticket->mainTechnician, ...$ticket->assistingTechnicians])->filter();
        Notification::send($recipients, new PriorityChangedNotification($ticket));

        return $ticket;
    }

    public function close(Ticket $ticket, User $actor): Ticket
    {
        return $this->changeStatus($ticket, $actor, TicketStatus::Closed);
    }

    /**
     * Decline (reject) a ticket with a required reason. Admin-only — sets the ticket
     * to Cancelled, stores the reason, logs the action, and notifies the employee.
     */
    public function decline(Ticket $ticket, User $actor, string $reason): Ticket
    {
        $ticket->status = TicketStatus::Cancelled;
        $ticket->decline_reason = $reason;
        $ticket->closed_at = now();
        $ticket->save();

        $this->activityLog->log(
            $ticket,
            $actor,
            ActivityAction::Declined,
            "Ticket {$ticket->ticket_number} declined by {$actor->name}. Reason: {$reason}",
            'status',
            null,
            TicketStatus::Cancelled->label(),
        );

        $recipients = collect([$ticket->employee, $ticket->mainTechnician, ...$ticket->assistingTechnicians])->filter();
        Notification::send($recipients, new TicketDeclinedNotification($ticket, $reason));

        return $ticket->fresh();
    }
}
