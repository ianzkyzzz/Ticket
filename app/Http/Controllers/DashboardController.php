<?php

namespace App\Http\Controllers;

use App\Enums\Role;
use App\Enums\TicketStatus;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        return match ($user->role) {
            Role::Admin => $this->adminDashboard($request),
            Role::Technician => $this->technicianDashboard($user),
            Role::Employee => $this->employeeDashboard($user),
        };
    }

    private function periodRange(string $period): ?array
    {
        return match ($period) {
            'today'  => [now()->startOfDay(), now()->endOfDay()],
            'week'   => [now()->startOfWeek(), now()->endOfWeek()],
            'month'  => [now()->startOfMonth(), now()->endOfMonth()],
            'year'   => [now()->startOfYear(), now()->endOfYear()],
            default  => null,
        };
    }

    private function applyPeriod($query, ?array $range, string $column = 'created_at')
    {
        if ($range) {
            $query->whereBetween($column, $range);
        }
        return $query;
    }

    private function adminDashboard(Request $request): Response
    {
        $period = in_array($request->get('period'), ['today', 'week', 'month', 'year', 'all'])
            ? $request->get('period', 'all')
            : 'all';

        $range = $this->periodRange($period);
        $closedStatuses = [TicketStatus::Closed->value, TicketStatus::Resolved->value, TicketStatus::Cancelled->value];

        $base = fn () => $this->applyPeriod(Ticket::query(), $range);

        $stats = [
            'total'       => $base()->count(),
            'open'        => $base()->where('status', TicketStatus::Open->value)->count(),
            'in_progress' => $base()->where('status', TicketStatus::InProgress->value)->count(),
            'closed_today' => $this->applyPeriod(
                Ticket::whereIn('status', $closedStatuses), $range, 'closed_at'
            )->count(),
            'critical' => $base()->where('priority', 'critical')
                ->whereNotIn('status', $closedStatuses)->count(),
            'overdue' => $base()->whereNotNull('due_date')
                ->where('due_date', '<', now())
                ->whereNotIn('status', $closedStatuses)->count(),
        ];

        $avgResolution = $this->applyPeriod(Ticket::whereNotNull('closed_at'), $range, 'closed_at')
            ->selectRaw('AVG(TIMESTAMPDIFF(HOUR, created_at, closed_at)) as avg_hours')
            ->value('avg_hours');
        $stats['avg_resolution_hours'] = $avgResolution ? round($avgResolution, 1) : null;

        // Technician workload
        $workload = User::where('role', Role::Technician->value)
            ->withCount([
                'ticketsAsMainTechnician as open_tickets' => fn ($q) =>
                    $this->applyPeriod($q->whereNotIn('status', $closedStatuses), $range),
            ])
            ->orderByDesc('open_tickets')
            ->limit(10)
            ->get(['id', 'name', 'open_tickets'])
            ->map(fn ($u) => ['name' => $u->name, 'count' => $u->open_tickets]);

        // Tickets by department
        $deptQuery = DB::table('tickets')
            ->join('departments', 'tickets.department_id', '=', 'departments.id')
            ->whereNotIn('tickets.status', $closedStatuses)
            ->groupBy('departments.id', 'departments.name')
            ->select('departments.name', DB::raw('COUNT(*) as count'))
            ->orderByDesc('count');
        if ($range) {
            $deptQuery->whereBetween('tickets.created_at', $range);
        }
        $byDepartment = $deptQuery->get();

        // Tickets by priority
        $prioQuery = DB::table('tickets')
            ->whereNotIn('status', $closedStatuses)
            ->groupBy('priority')
            ->select('priority', DB::raw('COUNT(*) as count'));
        if ($range) {
            $prioQuery->whereBetween('created_at', $range);
        }
        $byPriority = $prioQuery->get();

        // Recent activity
        $recent = $base()->with('employee', 'department')
            ->latest()
            ->limit(5)
            ->get(['id', 'ticket_number', 'subject', 'status', 'priority', 'employee_id', 'department_id', 'created_at']);

        return Inertia::render('dashboard/admin', [
            'stats'        => $stats,
            'workload'     => $workload,
            'byDepartment' => $byDepartment,
            'byPriority'   => $byPriority,
            'recentTickets'=> $recent,
            'period'       => $period,
        ]);
    }

    private function technicianDashboard(User $user): Response
    {
        $closedStatuses = [TicketStatus::Closed->value, TicketStatus::Resolved->value, TicketStatus::Cancelled->value];

        $myTickets = Ticket::where('main_technician_id', $user->id)
            ->whereNotIn('status', $closedStatuses);

        $stats = [
            'my_open' => (clone $myTickets)->where('status', TicketStatus::Open->value)->count(),
            'my_in_progress' => (clone $myTickets)->where('status', TicketStatus::InProgress->value)->count(),
            'due_today' => (clone $myTickets)->whereDate('due_date', today())->count(),
            'overdue' => (clone $myTickets)->where('due_date', '<', now())->count(),
        ];

        $recentlyUpdated = Ticket::where('main_technician_id', $user->id)
            ->whereNotIn('status', $closedStatuses)
            ->orderBy('updated_at', 'desc')
            ->limit(8)
            ->get(['id', 'ticket_number', 'subject', 'status', 'priority', 'due_date', 'updated_at']);

        return Inertia::render('dashboard/technician', [
            'stats' => $stats,
            'recentlyUpdated' => $recentlyUpdated,
        ]);
    }

    private function employeeDashboard(User $user): Response
    {
        $closedStatuses = [TicketStatus::Closed->value, TicketStatus::Resolved->value, TicketStatus::Cancelled->value];

        $stats = [
            'total' => Ticket::where('employee_id', $user->id)->count(),
            'open' => Ticket::where('employee_id', $user->id)
                ->where('status', TicketStatus::Open->value)->count(),
            'closed' => Ticket::where('employee_id', $user->id)
                ->whereIn('status', $closedStatuses)->count(),
            'pending' => Ticket::where('employee_id', $user->id)
                ->whereNotIn('status', $closedStatuses)->count(),
        ];

        $recentTickets = Ticket::where('employee_id', $user->id)
            ->with('mainTechnician')
            ->latest()
            ->limit(5)
            ->get(['id', 'ticket_number', 'subject', 'status', 'priority', 'created_at', 'main_technician_id']);

        return Inertia::render('dashboard/employee', [
            'stats' => $stats,
            'recentTickets' => $recentTickets,
        ]);
    }
}
