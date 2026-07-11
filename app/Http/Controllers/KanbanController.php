<?php

namespace App\Http\Controllers;

use App\Enums\Role;
use App\Enums\TicketStatus;
use App\Http\Requests\UpdateTicketStatusRequest;
use App\Models\Ticket;
use App\Services\TicketService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class KanbanController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        $query = Ticket::with(['category', 'department', 'employee', 'mainTechnician'])
            ->whereIn('status', array_map(fn ($s) => $s->value, TicketStatus::kanbanColumns()));

        // Admins see all tickets; technicians see only their own
        if ($user->role !== Role::Admin) {
            $query->where('main_technician_id', $user->id);
        }

        $tickets = $query
            ->orderBy('due_date')
            ->get()
            ->map(fn (Ticket $t) => [
                'id' => $t->id,
                'ticket_number' => $t->ticket_number,
                'subject' => $t->subject,
                'priority' => $t->priority->value,
                'status' => $t->status->value,
                'due_date' => $t->due_date?->toDateString(),
                'category' => $t->category?->name,
                'department' => $t->department?->name,
                'employee' => $t->employee?->name,
                'technician' => $t->mainTechnician?->name,
            ]);

        return Inertia::render('kanban/index', [
            'tickets' => $tickets,
        ]);
    }

    public function update(UpdateTicketStatusRequest $request, Ticket $ticket, TicketService $ticketService)
    {
        // Admins can move any ticket; technicians only their own
        if ($request->user()->role !== Role::Admin) {
            abort_unless($ticket->main_technician_id === $request->user()->id, 403);
        }

        $ticketService->changeStatus($ticket, $request->user(), TicketStatus::from($request->validated('status')));

        return response()->json(['ok' => true]);
    }
}
