<?php

namespace App\Exports;

use App\Models\Ticket;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class TicketsExport implements FromQuery, WithHeadings, WithMapping, WithStyles
{
    public function __construct(private Request $request)
    {
    }

    public function query()
    {
        return Ticket::with('department', 'employee', 'mainTechnician', 'category')
            ->filter($this->request)
            ->latest();
    }

    public function headings(): array
    {
        return [
            'Ticket #',
            'Subject',
            'Priority',
            'Status',
            'Department',
            'Category',
            'Employee',
            'Main Technician',
            'Created',
            'Due Date',
            'Closed',
        ];
    }

    public function map($ticket): array
    {
        return [
            $ticket->ticket_number,
            $ticket->subject,
            $ticket->priority->label(),
            $ticket->status->label(),
            $ticket->department?->name,
            $ticket->category?->name,
            $ticket->employee?->name,
            $ticket->mainTechnician?->name,
            $ticket->created_at->toDateString(),
            $ticket->due_date?->toDateString(),
            $ticket->closed_at?->toDateString(),
        ];
    }

    public function styles(Worksheet $sheet): array
    {
        return [
            1 => ['font' => ['bold' => true]],
        ];
    }
}
