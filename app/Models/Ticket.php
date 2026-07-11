<?php

namespace App\Models;

use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Http\Request;

class Ticket extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'ticket_number',
        'subject',
        'description',
        'category_id',
        'department_id',
        'employee_id',
        'assigned_admin_id',
        'main_technician_id',
        'priority',
        'status',
        'due_date',
        'closed_at',
        'decline_reason',
    ];

    protected function casts(): array
    {
        return [
            'priority' => TicketPriority::class,
            'status' => TicketStatus::class,
            'due_date' => 'datetime',
            'closed_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::created(function (Ticket $ticket) {
            $ticket->updateQuietly([
                'ticket_number' => sprintf('TCK-%s-%06d', $ticket->created_at->format('Y'), $ticket->id),
            ]);
        });
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'employee_id');
    }

    public function assignedAdmin(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_admin_id');
    }

    public function mainTechnician(): BelongsTo
    {
        return $this->belongsTo(User::class, 'main_technician_id');
    }

    public function assistingTechnicians(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'ticket_assignments')
            ->withPivot('assigned_by', 'assigned_at')
            ->withTimestamps();
    }

    public function comments(): HasMany
    {
        return $this->hasMany(TicketComment::class)->whereNull('parent_id')->latest();
    }

    public function allComments(): HasMany
    {
        return $this->hasMany(TicketComment::class);
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(TicketAttachment::class);
    }

    public function activityLogs(): HasMany
    {
        return $this->hasMany(ActivityLog::class)->latest();
    }

    /**
     * Whether the given user may see this ticket on a Kanban board (main technician only).
     */
    public function isKanbanVisibleFor(User $user): bool
    {
        return $this->main_technician_id === $user->id;
    }

    /**
     * Whether the given user participates in this ticket (owner, main/assisting tech).
     */
    public function hasParticipant(User $user): bool
    {
        return $this->employee_id === $user->id
            || $this->main_technician_id === $user->id
            || $this->assistingTechnicians()->where('users.id', $user->id)->exists();
    }

    public function scopeFilter(Builder $query, Request $request): Builder
    {
        return $query
            ->when($request->filled('department_id'), fn ($q) => $q->where('department_id', $request->input('department_id')))
            ->when($request->filled('technician_id'), function ($q) use ($request) {
                $technicianId = $request->input('technician_id');
                $q->where(function ($q) use ($technicianId) {
                    $q->where('main_technician_id', $technicianId)
                        ->orWhereHas('assistingTechnicians', fn ($q) => $q->where('users.id', $technicianId));
                });
            })
            ->when($request->filled('priority'), fn ($q) => $q->where('priority', $request->input('priority')))
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->input('status')))
            ->when($request->filled('employee_id'), fn ($q) => $q->where('employee_id', $request->input('employee_id')))
            ->when($request->filled('category_id'), fn ($q) => $q->where('category_id', $request->input('category_id')))
            ->when($request->filled('date_from'), fn ($q) => $q->whereDate('created_at', '>=', $request->input('date_from')))
            ->when($request->filled('date_to'), fn ($q) => $q->whereDate('created_at', '<=', $request->input('date_to')))
            ->when($request->filled('search'), function ($q) use ($request) {
                $search = $request->input('search');
                $q->whereFullText(['subject', 'description'], $search);
            });
    }
}
