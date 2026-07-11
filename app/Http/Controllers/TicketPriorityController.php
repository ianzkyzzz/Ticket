<?php

namespace App\Http\Controllers;

use App\Enums\TicketPriority;
use App\Http\Requests\UpdateTicketPriorityRequest;
use App\Models\Ticket;
use App\Services\TicketService;

class TicketPriorityController extends Controller
{
    public function update(UpdateTicketPriorityRequest $request, Ticket $ticket, TicketService $service)
    {
        $service->changePriority($ticket, $request->user(), TicketPriority::from($request->validated('priority')));

        return back()->with('success', 'Ticket priority updated.');
    }
}
