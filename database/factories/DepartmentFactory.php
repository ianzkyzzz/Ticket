<?php

namespace Database\Factories;

use App\Models\Department;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Department>
 */
class DepartmentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->randomElement([
            'HR', 'Accounting', 'IT', 'Nursing', 'Laboratory', 'Pharmacy', 'Administration',
        ]);

        return [
            'name' => $name,
            'slug' => Str::slug($name),
        ];
    }
}
