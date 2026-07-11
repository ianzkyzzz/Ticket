<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
    body { font-family: Arial, sans-serif; font-size: 11px; color: #222; }
    .header { display: flex; align-items: center; margin-bottom: 8px; }
    .header img { width: 52px; height: 52px; margin-right: 12px; }
    .header-text h1 { font-size: 18px; font-weight: bold; margin: 0 0 2px 0; color: #1e293b; letter-spacing: 0.5px; }
    .meta { color: #666; font-size: 10px; margin-bottom: 16px; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #1e293b; color: #fff; padding: 6px 8px; text-align: left; font-size: 10px; }
    td { padding: 5px 8px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
    tr:nth-child(even) td { background: #f8fafc; }
    .badge { display: inline-block; padding: 1px 6px; border-radius: 4px; font-size: 9px; font-weight: bold; }
    .priority-low    { background: #e2e8f0; color: #475569; }
    .priority-medium { background: #dbeafe; color: #1d4ed8; }
    .priority-high   { background: #fef3c7; color: #b45309; }
    .priority-critical { background: #fee2e2; color: #b91c1c; }
    .status-open     { background: #e0f2fe; color: #0369a1; }
    .status-assigned { background: #e0e7ff; color: #4338ca; }
    .status-in_progress { background: #ede9fe; color: #6d28d9; }
    .status-resolved { background: #d1fae5; color: #065f46; }
    .status-closed   { background: #e2e8f0; color: #475569; }
    .status-on_hold  { background: #ffedd5; color: #c2410c; }
    .status-waiting_for_employee { background: #fef3c7; color: #92400e; }
    .status-cancelled { background: #fee2e2; color: #991b1b; }
</style>
</head>
<body>

@php
    $logoPath = public_path('images/logo-full.png');
    $logoBase64 = file_exists($logoPath) ? 'data:image/png;base64,' . base64_encode(file_get_contents($logoPath)) : null;
@endphp

<div style="margin-bottom:10px;">
    @if($logoBase64)
        <img src="{{ $logoBase64 }}" style="height:70px; object-fit:contain;" />
    @endif
</div>
<div style="font-size:16px; font-weight:bold; color:#1e293b; margin-bottom:4px;">LPDHI TICKET REPORT</div>

<p class="meta">Generated on {{ now()->format('Y-m-d H:i') }} · {{ count($tickets) }} ticket(s)</p>

<table>
    <thead>
        <tr>
            <th>Ticket #</th>
            <th>Subject</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Department</th>
            <th>Employee</th>
            <th>Technician</th>
            <th>Created</th>
            <th>Due</th>
        </tr>
    </thead>
    <tbody>
        @foreach($tickets as $t)
        <tr>
            <td style="white-space:nowrap;">{{ $t->ticket_number }}</td>
            <td>{{ $t->subject }}</td>
            <td><span class="badge priority-{{ $t->priority->value }}">{{ $t->priority->label() }}</span></td>
            <td><span class="badge status-{{ $t->status->value }}">{{ $t->status->label() }}</span></td>
            <td>{{ $t->department?->name }}</td>
            <td>{{ $t->employee?->name }}</td>
            <td>{{ $t->mainTechnician?->name ?? '—' }}</td>
            <td style="white-space:nowrap;">{{ $t->created_at->toDateString() }}</td>
            <td style="white-space:nowrap;">{{ $t->due_date?->toDateString() ?? '—' }}</td>
        </tr>
        @endforeach
    </tbody>
</table>
</body>
</html>
