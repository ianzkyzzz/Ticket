<?php

namespace App\Http\Controllers;

use App\Exports\TicketsExport;
use App\Models\Category;
use App\Models\Department;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\View;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;

class ReportController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Ticket::class);

        $filters = $request->only(['department_id', 'technician_id', 'priority', 'status', 'category_id', 'date_from', 'date_to', 'employee_id']);

        $query = Ticket::with('department', 'employee', 'mainTechnician', 'category')
            ->filter($request);

        $tickets = (clone $query)->latest()->limit(100)->get();

        // Summary aggregates
        $summary = [
            'total' => (clone $query)->count(),
            'by_priority' => (clone $query)->selectRaw('priority, COUNT(*) as count')->groupBy('priority')->pluck('count', 'priority'),
            'by_status' => (clone $query)->selectRaw('status, COUNT(*) as count')->groupBy('status')->pluck('count', 'status'),
            'by_department' => (clone $query)->join('departments', 'tickets.department_id', '=', 'departments.id')
                ->selectRaw('departments.name, COUNT(*) as count')->groupBy('departments.name')->pluck('count', 'departments.name'),
        ];

        $departments = Department::orderBy('name')->get(['id', 'name']);
        $categories = Category::orderBy('name')->get(['id', 'name']);
        $technicians = User::where('role', 'technician')->orderBy('name')->get(['id', 'name']);

        return Inertia::render('reports/index', [
            'tickets' => $tickets->map(fn ($t) => [
                'id' => $t->id,
                'ticket_number' => $t->ticket_number,
                'subject' => $t->subject,
                'priority' => $t->priority->value,
                'status' => $t->status->value,
                'department' => $t->department?->name,
                'category' => $t->category?->name,
                'employee' => $t->employee?->name,
                'main_technician' => $t->mainTechnician?->name,
                'created_at' => $t->created_at->toDateString(),
                'closed_at' => $t->closed_at?->toDateString(),
            ]),
            'summary' => $summary,
            'filters' => $filters,
            'departments' => $departments,
            'categories' => $categories,
            'technicians' => $technicians,
        ]);
    }

    public function exportExcel(Request $request)
    {
        $this->authorize('viewAny', Ticket::class);

        return Excel::download(new TicketsExport($request), 'tickets-report.xlsx');
    }

    public function exportPdf(Request $request)
    {
        $this->authorize('viewAny', Ticket::class);

        $tickets = Ticket::with('department', 'employee', 'mainTechnician', 'category')
            ->filter($request)
            ->latest()
            ->limit(500)
            ->get();

        $pdf = app(\Barryvdh\DomPDF\PDF::class)
            ->loadView('reports.pdf', ['tickets' => $tickets]);

        return $pdf->download('tickets-report.pdf');
    }
}
