<?php

namespace Database\Seeders;

use App\Enums\ActivityAction;
use App\Enums\Role;
use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use App\Models\ActivityLog;
use App\Models\Category;
use App\Models\Ticket;
use App\Models\TicketAssignment;
use App\Models\TicketComment;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class TicketSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $employees = User::where('role', Role::Employee)->get();
        $technicians = User::where('role', Role::Technician)->get();
        $admin = User::where('role', Role::Admin)->first();
        $categories = Category::all();

        for ($i = 0; $i < 80; $i++) {
            $employee = $employees->random();
            $status = fake()->randomElement(TicketStatus::cases());
            $priority = fake()->randomElement(TicketPriority::cases());
            $createdAt = fake()->dateTimeBetween('-60 days', 'now');
            $mainTechnician = $status !== TicketStatus::Open ? $technicians->random() : null;

            $ticket = Ticket::factory()->create([
                'subject' => rtrim(fake()->sentence(6), '.'),
                'description' => fake()->paragraphs(3, true),
                'category_id' => $categories->random()->id,
                'department_id' => $employee->department_id,
                'employee_id' => $employee->id,
                'assigned_admin_id' => $admin->id,
                'main_technician_id' => $mainTechnician?->id,
                'priority' => $priority,
                'status' => $status,
                'due_date' => fake()->dateTimeBetween($createdAt, '+10 days'),
                'closed_at' => $status->isClosed() ? fake()->dateTimeBetween($createdAt, 'now') : null,
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ]);

            ActivityLog::create([
                'ticket_id' => $ticket->id,
                'user_id' => $employee->id,
                'action' => ActivityAction::Created,
                'description' => "Ticket {$ticket->ticket_number} created by {$employee->name}.",
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ]);

            if ($mainTechnician) {
                ActivityLog::create([
                    'ticket_id' => $ticket->id,
                    'user_id' => $admin->id,
                    'action' => ActivityAction::Assigned,
                    'field_changed' => 'main_technician_id',
                    'new_value' => $mainTechnician->name,
                    'description' => "{$mainTechnician->name} assigned as main technician.",
                ]);

                if (fake()->boolean(30) && $technicians->count() > 1) {
                    $assisting = $technicians->where('id', '!=', $mainTechnician->id)->random();

                    TicketAssignment::create([
                        'ticket_id' => $ticket->id,
                        'user_id' => $assisting->id,
                        'assigned_by' => $admin->id,
                        'assigned_at' => $createdAt,
                    ]);

                    ActivityLog::create([
                        'ticket_id' => $ticket->id,
                        'user_id' => $admin->id,
                        'action' => ActivityAction::Assigned,
                        'field_changed' => 'assisting_technicians',
                        'new_value' => $assisting->name,
                        'description' => "{$assisting->name} added as an assisting technician.",
                    ]);
                }
            }

            $participants = collect([$employee, $mainTechnician])->filter();

            for ($c = 0, $count = rand(0, 3); $c < $count; $c++) {
                $author = $participants->random();

                TicketComment::factory()->create([
                    'ticket_id' => $ticket->id,
                    'user_id' => $author->id,
                ]);

                ActivityLog::create([
                    'ticket_id' => $ticket->id,
                    'user_id' => $author->id,
                    'action' => ActivityAction::CommentAdded,
                    'description' => "{$author->name} added a comment.",
                ]);
            }
        }
    }
}
