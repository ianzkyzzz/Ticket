<?php

namespace Database\Factories;

use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use App\Models\Category;
use App\Models\Department;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Ticket>
 */
class TicketFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $status = fake()->randomElement(TicketStatus::cases());
        $priority = fake()->randomElement(TicketPriority::cases());
        $createdAt = fake()->dateTimeBetween('-60 days', 'now');

        return [
            'subject' => rtrim(fake()->sentence(6), '.'),
            'description' => fake()->paragraphs(3, true),
            'category_id' => Category::factory(),
            'department_id' => Department::factory(),
            'employee_id' => User::factory()->employee(),
            'priority' => $priority,
            'status' => $status,
            'due_date' => fake()->dateTimeBetween($createdAt, '+10 days'),
            'closed_at' => $status->isClosed() ? fake()->dateTimeBetween($createdAt, 'now') : null,
            'created_at' => $createdAt,
            'updated_at' => $createdAt,
        ];
    }

    public function withMainTechnician(User $technician): static
    {
        return $this->state(fn (array $attributes) => [
            'main_technician_id' => $technician->id,
        ]);
    }
}
