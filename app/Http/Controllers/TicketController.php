<?php

namespace App\Http\Controllers;

use App\Enums\Role;
use App\Http\Requests\StoreTicketRequest;
use App\Models\Category;
use App\Models\Department;
use App\Models\Ticket;
use App\Models\User;
use App\Services\TicketService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TicketController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        $query = Ticket::query()->with(['employee', 'department', 'category', 'mainTechnician']);

        match ($user->role) {
            Role::Admin => null,
            Role::Technician => $query->where(function ($q) use ($user) {
                $q->where('main_technician_id', $user->id)
                    ->orWhereHas('assistingTechnicians', fn ($q) => $q->where('users.id', $user->id));
            }),
            Role::Employee => $query->where('employee_id', $user->id),
        };

        $tickets = $query->filter($request)
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('tickets/index', [
            'tickets' => $tickets,
            'filters' => $request->only(['search', 'department_id', 'technician_id', 'priority', 'status', 'employee_id', 'category_id', 'date_from', 'date_to']),
            'departments' => $user->role === Role::Admin ? Department::orderBy('name')->get(['id', 'name']) : [],
            'categories' => Category::orderBy('name')->get(['id', 'name']),
            'technicians' => $user->role === Role::Admin ? User::where('role', Role::Technician)->orderBy('name')->get(['id', 'name']) : [],
        ]);
    }

    public function create(Request $request): Response
    {
        $this->authorize('create', Ticket::class);

        return Inertia::render('tickets/create', [
            'categories' => Category::orderBy('name')->get(['id', 'name']),
            'departments' => Department::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(StoreTicketRequest $request, TicketService $service)
    {
        $ticket = $service->create($request->user(), $request->validated());

        return to_route('tickets.show', $ticket)->with('success', "Ticket {$ticket->ticket_number} created.");
    }

    public function show(Request $request, Ticket $ticket): Response
    {
        $this->authorize('view', $ticket);

        $ticket->load([
            'employee.department',
            'department',
            'category',
            'assignedAdmin',
            'mainTechnician',
            'assistingTechnicians',
            'comments.user',
            'comments.attachments',
            'comments.replies',
            'attachments.user',
            'activityLogs.user',
        ]);

        return Inertia::render('tickets/show', [
            'ticket' => $ticket,
            'technicians' => User::where('role', Role::Technician)->orderBy('name')->get(['id', 'name']),
            'admins' => User::where('role', Role::Admin)->orderBy('name')->get(['id', 'name']),
        ]);
    }
}
