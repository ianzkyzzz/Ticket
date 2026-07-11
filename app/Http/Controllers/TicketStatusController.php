<?php

namespace App\Http\Controllers;

use App\Enums\TicketStatus;
use App\Http\Requests\DeclineTicketRequest;
use App\Http\Requests\UpdateTicketStatusRequest;
use App\Models\Ticket;
use App\Services\TicketService;
use Illuminate\Http\Request;

class TicketStatusController extends Controller
{
    public function update(UpdateTicketStatusRequest $request, Ticket $ticket, TicketService $service)
    {
        $service->changeStatus($ticket, $request->user(), TicketStatus::from($request->validated('status')));

        return back()->with('success', 'Ticket status updated.');
    }

    /**
     * Reopen a resolved ticket back to "In Progress" — used by the requesting
     * employee when they feel the issue is not actually done.
     */
    public function reopen(Request $request, Ticket $ticket, TicketService $service)
    {
        $this->authorize('reopen', $ticket);

        $service->changeStatus($ticket, $request->user(), TicketStatus::InProgress);

        return back()->with('success', 'Ticket reopened.');
    }

    /**
     * Decline/reject a ticket with a required reason (admin only).
     */
    public function decline(DeclineTicketRequest $request, Ticket $ticket, TicketService $service)
    {
        $service->decline($ticket, $request->user(), $request->validated('reason'));

        return back()->with('success', 'Ticket declined.');
    }
}
