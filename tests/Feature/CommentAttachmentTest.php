<?php

use App\Models\Category;
use App\Models\Department;
use App\Models\Ticket;
use App\Models\TicketComment;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

function makeParticipantTicket(): array
{
    $dept = Department::factory()->create();
    $employee = User::factory()->employee()->create(['department_id' => $dept->id]);
    $admin = User::factory()->admin()->create();
    $mainTech = User::factory()->technician()->create();
    $assistingTech = User::factory()->technician()->create();

    $ticket = Ticket::factory()->create([
        'employee_id' => $employee->id,
        'department_id' => $dept->id,
        'main_technician_id' => $mainTech->id,
        'assigned_admin_id' => $admin->id,
    ]);

    $ticket->assistingTechnicians()->attach($assistingTech->id, [
        'assigned_by' => $admin->id,
        'assigned_at' => now(),
    ]);

    return compact('ticket', 'employee', 'admin', 'mainTech', 'assistingTech');
}

// ─── Comment Store ────────────────────────────────────────────────────────────

test('ticket owner can post a comment', function () {
    ['ticket' => $ticket, 'employee' => $employee] = makeParticipantTicket();

    $response = $this->actingAs($employee)
        ->post(route('tickets.comments.store', $ticket), ['body' => 'Hello from the employee.']);

    $response->assertRedirect();
    expect(TicketComment::where('ticket_id', $ticket->id)->count())->toBe(1);
    expect($ticket->activityLogs()->count())->toBe(1);
});

test('main technician can post a comment', function () {
    ['ticket' => $ticket, 'mainTech' => $mainTech] = makeParticipantTicket();

    $this->actingAs($mainTech)
        ->post(route('tickets.comments.store', $ticket), ['body' => 'Working on it.'])
        ->assertRedirect();

    expect(TicketComment::where('ticket_id', $ticket->id)->count())->toBe(1);
});

test('assisting technician can post a comment', function () {
    ['ticket' => $ticket, 'assistingTech' => $assistingTech] = makeParticipantTicket();

    $this->actingAs($assistingTech)
        ->post(route('tickets.comments.store', $ticket), ['body' => 'Helping out.'])
        ->assertRedirect();

    expect(TicketComment::where('ticket_id', $ticket->id)->count())->toBe(1);
});

test('admin can post a comment on any ticket', function () {
    ['ticket' => $ticket, 'admin' => $admin] = makeParticipantTicket();

    $this->actingAs($admin)
        ->post(route('tickets.comments.store', $ticket), ['body' => 'Admin note.'])
        ->assertRedirect();

    expect(TicketComment::where('ticket_id', $ticket->id)->count())->toBe(1);
});

test('unrelated employee cannot post a comment', function () {
    ['ticket' => $ticket] = makeParticipantTicket();

    $otherDept = Department::factory()->create();
    $outsider = User::factory()->employee()->create(['department_id' => $otherDept->id]);

    $this->actingAs($outsider)
        ->post(route('tickets.comments.store', $ticket), ['body' => 'Sneaky comment.'])
        ->assertForbidden();
});

test('unrelated technician cannot post a comment', function () {
    ['ticket' => $ticket] = makeParticipantTicket();

    $outsider = User::factory()->technician()->create();

    $this->actingAs($outsider)
        ->post(route('tickets.comments.store', $ticket), ['body' => 'Sneaky tech.'])
        ->assertForbidden();
});

// ─── Threaded replies ─────────────────────────────────────────────────────────

test('participant can reply to a comment creating a threaded reply', function () {
    ['ticket' => $ticket, 'employee' => $employee, 'mainTech' => $mainTech] = makeParticipantTicket();

    $parent = TicketComment::factory()->create([
        'ticket_id' => $ticket->id,
        'user_id' => $employee->id,
    ]);

    $this->actingAs($mainTech)
        ->post(route('tickets.comments.store', $ticket), [
            'body' => 'Replying to you.',
            'parent_id' => $parent->id,
        ])
        ->assertRedirect();

    $reply = TicketComment::where('parent_id', $parent->id)->first();
    expect($reply)->not->toBeNull();
    expect($reply->body)->toBe('Replying to you.');
});

test('cannot reply with a parent_id from a different ticket', function () {
    ['ticket' => $ticket, 'employee' => $employee] = makeParticipantTicket();

    $dept2 = Department::factory()->create();
    $emp2 = User::factory()->employee()->create(['department_id' => $dept2->id]);
    $otherTicket = Ticket::factory()->create(['employee_id' => $emp2->id, 'department_id' => $dept2->id]);

    $foreignComment = TicketComment::factory()->create([
        'ticket_id' => $otherTicket->id,
        'user_id' => $emp2->id,
    ]);

    $this->actingAs($employee)
        ->post(route('tickets.comments.store', $ticket), [
            'body' => 'Cross-ticket reply attempt.',
            'parent_id' => $foreignComment->id,
        ])
        ->assertSessionHasErrors('parent_id');
});

// ─── Comment Update ───────────────────────────────────────────────────────────

test('comment author can edit their own comment', function () {
    ['ticket' => $ticket, 'employee' => $employee] = makeParticipantTicket();

    $comment = TicketComment::factory()->create([
        'ticket_id' => $ticket->id,
        'user_id' => $employee->id,
        'body' => 'Original body.',
    ]);

    $this->actingAs($employee)
        ->patch(route('comments.update', $comment), ['body' => 'Updated body.'])
        ->assertRedirect();

    $comment->refresh();
    expect($comment->body)->toBe('Updated body.');
    expect($comment->is_edited)->toBeTrue();
    expect($comment->edited_at)->not->toBeNull();
});

test('other user cannot edit someone else comment', function () {
    ['ticket' => $ticket, 'employee' => $employee, 'mainTech' => $mainTech] = makeParticipantTicket();

    $comment = TicketComment::factory()->create([
        'ticket_id' => $ticket->id,
        'user_id' => $employee->id,
        'body' => 'My comment.',
    ]);

    $this->actingAs($mainTech)
        ->patch(route('comments.update', $comment), ['body' => 'Hijacked.'])
        ->assertForbidden();
});

// ─── Comment Delete ───────────────────────────────────────────────────────────

test('comment author can delete their own comment', function () {
    ['ticket' => $ticket, 'employee' => $employee] = makeParticipantTicket();

    $comment = TicketComment::factory()->create([
        'ticket_id' => $ticket->id,
        'user_id' => $employee->id,
    ]);

    $this->actingAs($employee)
        ->delete(route('comments.destroy', $comment))
        ->assertRedirect();

    expect(TicketComment::find($comment->id))->toBeNull();
});

test('admin can delete any comment', function () {
    ['ticket' => $ticket, 'employee' => $employee, 'admin' => $admin] = makeParticipantTicket();

    $comment = TicketComment::factory()->create([
        'ticket_id' => $ticket->id,
        'user_id' => $employee->id,
    ]);

    $this->actingAs($admin)
        ->delete(route('comments.destroy', $comment))
        ->assertRedirect();

    expect(TicketComment::find($comment->id))->toBeNull();
});

test('unrelated technician cannot delete a comment', function () {
    ['ticket' => $ticket, 'employee' => $employee] = makeParticipantTicket();

    $comment = TicketComment::factory()->create([
        'ticket_id' => $ticket->id,
        'user_id' => $employee->id,
    ]);

    $outsider = User::factory()->technician()->create();

    $this->actingAs($outsider)
        ->delete(route('comments.destroy', $comment))
        ->assertForbidden();
});

// ─── Ticket-Level Attachments ─────────────────────────────────────────────────

test('employee can upload an attachment to their own ticket', function () {
    Storage::fake('local');
    ['ticket' => $ticket, 'employee' => $employee] = makeParticipantTicket();

    $file = UploadedFile::fake()->create('document.pdf', 100, 'application/pdf');

    $this->actingAs($employee)
        ->post(route('tickets.attachments.store', $ticket), ['file' => $file])
        ->assertRedirect();

    $attachment = $ticket->attachments()->first();
    expect($attachment)->not->toBeNull();
    expect($attachment->file_name)->toBe('document.pdf');
    Storage::disk('local')->assertExists($attachment->file_path);
    expect($ticket->activityLogs()->count())->toBe(1);
});

test('technician can upload an attachment to assigned ticket', function () {
    Storage::fake('local');
    ['ticket' => $ticket, 'mainTech' => $mainTech] = makeParticipantTicket();

    $file = UploadedFile::fake()->image('screenshot.png');

    $this->actingAs($mainTech)
        ->post(route('tickets.attachments.store', $ticket), ['file' => $file])
        ->assertRedirect();

    expect($ticket->attachments()->count())->toBe(1);
});

test('unrelated user cannot upload an attachment', function () {
    Storage::fake('local');
    ['ticket' => $ticket] = makeParticipantTicket();

    $outsider = User::factory()->employee()->create([
        'department_id' => Department::factory()->create()->id,
    ]);

    $file = UploadedFile::fake()->create('secret.pdf', 50, 'application/pdf');

    $this->actingAs($outsider)
        ->post(route('tickets.attachments.store', $ticket), ['file' => $file])
        ->assertForbidden();
});

test('attachment uploader can delete their own attachment', function () {
    Storage::fake('local');
    ['ticket' => $ticket, 'employee' => $employee] = makeParticipantTicket();

    $file = UploadedFile::fake()->create('to_delete.pdf', 20, 'application/pdf');

    $this->actingAs($employee)
        ->post(route('tickets.attachments.store', $ticket), ['file' => $file]);

    $attachment = $ticket->attachments()->first();

    $this->actingAs($employee)
        ->delete(route('tickets.attachments.destroy', [$ticket, $attachment]))
        ->assertRedirect();

    expect($ticket->attachments()->count())->toBe(0);
});

test('admin can delete any ticket attachment', function () {
    Storage::fake('local');
    ['ticket' => $ticket, 'employee' => $employee, 'admin' => $admin] = makeParticipantTicket();

    $file = UploadedFile::fake()->create('admin_del.pdf', 20, 'application/pdf');

    $this->actingAs($employee)
        ->post(route('tickets.attachments.store', $ticket), ['file' => $file]);

    $attachment = $ticket->attachments()->first();

    $this->actingAs($admin)
        ->delete(route('tickets.attachments.destroy', [$ticket, $attachment]))
        ->assertRedirect();

    expect($ticket->attachments()->count())->toBe(0);
});

test('other user cannot delete someone elses attachment', function () {
    Storage::fake('local');
    ['ticket' => $ticket, 'employee' => $employee, 'mainTech' => $mainTech] = makeParticipantTicket();

    $file = UploadedFile::fake()->create('protected.pdf', 20, 'application/pdf');

    $this->actingAs($employee)
        ->post(route('tickets.attachments.store', $ticket), ['file' => $file]);

    $attachment = $ticket->attachments()->first();

    $this->actingAs($mainTech)
        ->delete(route('tickets.attachments.destroy', [$ticket, $attachment]))
        ->assertForbidden();
});

// ─── Comment Attachments ──────────────────────────────────────────────────────

test('comment with file attachment is stored correctly', function () {
    Storage::fake('local');
    ['ticket' => $ticket, 'employee' => $employee] = makeParticipantTicket();

    $file = UploadedFile::fake()->image('proof.jpg');

    $this->actingAs($employee)
        ->post(route('tickets.comments.store', $ticket), [
            'body' => 'See attached.',
            'attachments' => [$file],
        ])
        ->assertRedirect();

    $comment = TicketComment::where('ticket_id', $ticket->id)->first();
    expect($comment->attachments()->count())->toBe(1);
    Storage::disk('local')->assertExists($comment->attachments()->first()->file_path);
});
