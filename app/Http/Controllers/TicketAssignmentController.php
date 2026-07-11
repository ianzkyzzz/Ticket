<?php

namespace App\Http\Controllers;

use App\Http\Requests\AssignTicketRequest;
use App\Models\Ticket;
use App\Services\TicketService;

class TicketAssignmentController extends Controller
{
    public function update(AssignTicketRequest $request, Ticket $ticket, TicketService $service)
    {
        $service->assignTechnicians(
            $ticket,
            $request->user(),
            $request->validated('main_technician_id'),
            $request->validated('assisting_technician_ids') ?? [],
            $request->validated('assigned_admin_id'),
        );

        return back()->with('success', 'Ticket assignment updated.');
    }
}
