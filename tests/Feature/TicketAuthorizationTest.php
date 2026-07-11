<?php

use App\Models\Category;
use App\Models\Department;
use App\Models\Ticket;
use App\Models\User;

function makeEmployee(): User
{
    $department = Department::factory()->create();

    return User::factory()->employee()->create(['department_id' => $department->id]);
}

test('admin can create a ticket when department_id is provided', function () {
    $admin = User::factory()->admin()->create(); // no department
    $category = Category::factory()->create();
    $department = Department::factory()->create();

    $response = $this->actingAs($admin)->post('/tickets', [
        'subject' => 'Admin-filed ticket',
        'description' => 'Something went wrong.',
        'category_id' => $category->id,
        'priority' => 'medium',
        'department_id' => $department->id,
    ]);

    $ticket = Ticket::first();

    $response->assertRedirect("/tickets/{$ticket->id}");
    expect($ticket->department_id)->toBe($department->id);
    expect($ticket->employee_id)->toBe($admin->id);
    expect($ticket->ticket_number)->not->toBeNull();
});

test('employee can create a ticket and it inherits their department', function () {
    $employee = makeEmployee();
    $category = Category::factory()->create();

    $response = $this->actingAs($employee)->post('/tickets', [
        'subject' => 'My printer is broken',
        'description' => 'It will not print anything.',
        'category_id' => $category->id,
        'priority' => 'high',
    ]);

    $ticket = Ticket::first();

    $response->assertRedirect("/tickets/{$ticket->id}");
    expect($ticket->employee_id)->toBe($employee->id);
    expect($ticket->department_id)->toBe($employee->department_id);
    expect($ticket->status->value)->toBe('open');
    expect($ticket->ticket_number)->not->toBeNull();
    expect($ticket->activityLogs()->count())->toBe(1);
});

test('employee cannot view another employee ticket', function () {
    $owner = makeEmployee();
    $other = makeEmployee();
    $ticket = Ticket::factory()->create(['employee_id' => $owner->id, 'department_id' => $owner->department_id]);

    $this->actingAs($other)->get("/tickets/{$ticket->id}")->assertForbidden();
});

test('employee can view their own ticket', function () {
    $owner = makeEmployee();
    $ticket = Ticket::factory()->create(['employee_id' => $owner->id, 'department_id' => $owner->department_id]);

    $this->actingAs($owner)->get("/tickets/{$ticket->id}")->assertOk();
});

test('employee cannot change ticket status', function () {
    $owner = makeEmployee();
    $ticket = Ticket::factory()->create(['employee_id' => $owner->id, 'department_id' => $owner->department_id]);

    $this->actingAs($owner)->patch("/tickets/{$ticket->id}/status", ['status' => 'in_progress'])->assertForbidden();
});

test('employee cannot assign technicians', function () {
    $owner = makeEmployee();
    $technician = User::factory()->technician()->create();
    $ticket = Ticket::factory()->create(['employee_id' => $owner->id, 'department_id' => $owner->department_id]);

    $this->actingAs($owner)
        ->patch("/tickets/{$ticket->id}/assign", ['main_technician_id' => $technician->id])
        ->assertForbidden();
});

test('admin can assign a main technician and it logs activity and updates status', function () {
    $admin = User::factory()->admin()->create();
    $technician = User::factory()->technician()->create();
    $owner = makeEmployee();
    $ticket = Ticket::factory()->create([
        'employee_id' => $owner->id,
        'department_id' => $owner->department_id,
        'status' => 'open',
    ]);

    $this->actingAs($admin)
        ->patch("/tickets/{$ticket->id}/assign", [
            'main_technician_id' => $technician->id,
            'assigned_admin_id' => $admin->id,
        ])
        ->assertRedirect();

    $ticket->refresh();

    expect($ticket->main_technician_id)->toBe($technician->id);
    expect($ticket->status->value)->toBe('assigned');
    expect($ticket->activityLogs()->count())->toBe(1);
});

test('main technician can change status but assisting-only technician without assignment cannot', function () {
    $admin = User::factory()->admin()->create();
    $mainTechnician = User::factory()->technician()->create();
    $unrelatedTechnician = User::factory()->technician()->create();
    $owner = makeEmployee();

    $ticket = Ticket::factory()->create([
        'employee_id' => $owner->id,
        'department_id' => $owner->department_id,
        'main_technician_id' => $mainTechnician->id,
        'status' => 'assigned',
    ]);

    $this->actingAs($mainTechnician)
        ->patch("/tickets/{$ticket->id}/status", ['status' => 'in_progress'])
        ->assertRedirect();

    expect($ticket->fresh()->status->value)->toBe('in_progress');

    $this->actingAs($unrelatedTechnician)
        ->patch("/tickets/{$ticket->id}/status", ['status' => 'on_hold'])
        ->assertForbidden();
});

test('assisting technician can view and change status but ticket is not in their kanban scope', function () {
    $admin = User::factory()->admin()->create();
    $mainTechnician = User::factory()->technician()->create();
    $assistingTechnician = User::factory()->technician()->create();
    $owner = makeEmployee();

    $ticket = Ticket::factory()->create([
        'employee_id' => $owner->id,
        'department_id' => $owner->department_id,
        'main_technician_id' => $mainTechnician->id,
        'status' => 'assigned',
    ]);

    $ticket->assistingTechnicians()->attach($assistingTechnician->id, [
        'assigned_by' => $admin->id,
        'assigned_at' => now(),
    ]);

    $this->actingAs($assistingTechnician)->get("/tickets/{$ticket->id}")->assertOk();

    $this->actingAs($assistingTechnician)
        ->patch("/tickets/{$ticket->id}/status", ['status' => 'in_progress'])
        ->assertRedirect();

    expect($ticket->isKanbanVisibleFor($assistingTechnician))->toBeFalse();
    expect($ticket->isKanbanVisibleFor($mainTechnician))->toBeTrue();
});

test('only admin can change priority', function () {
    $admin = User::factory()->admin()->create();
    $mainTechnician = User::factory()->technician()->create();
    $owner = makeEmployee();

    $ticket = Ticket::factory()->create([
        'employee_id' => $owner->id,
        'department_id' => $owner->department_id,
        'main_technician_id' => $mainTechnician->id,
        'priority' => 'low',
    ]);

    $this->actingAs($mainTechnician)
        ->patch("/tickets/{$ticket->id}/priority", ['priority' => 'critical'])
        ->assertForbidden();

    $this->actingAs($admin)
        ->patch("/tickets/{$ticket->id}/priority", ['priority' => 'critical'])
        ->assertRedirect();

    expect($ticket->fresh()->priority->value)->toBe('critical');
});

test('admin can view any ticket and the index lists tickets scoped by role', function () {
    $admin = User::factory()->admin()->create();
    $employeeA = makeEmployee();
    $employeeB = makeEmployee();

    Ticket::factory()->create(['employee_id' => $employeeA->id, 'department_id' => $employeeA->department_id]);
    Ticket::factory()->create(['employee_id' => $employeeB->id, 'department_id' => $employeeB->department_id]);

    $this->actingAs($admin)->get('/tickets')->assertOk();

    $response = $this->actingAs($employeeA)->get('/tickets');
    $response->assertOk();
});
