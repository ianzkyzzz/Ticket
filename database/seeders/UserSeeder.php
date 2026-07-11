<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::factory()->admin()->create([
            'name' => 'Alex Admin',
            'email' => 'admin@example.com',
        ]);

        $departments = Department::all();

        $departments->each(function (Department $department) {
            User::factory()
                ->technician()
                ->create([
                    'name' => fake()->name(),
                    'department_id' => $department->id,
                ]);
        });

        $departments->each(function (Department $department) {
            User::factory(2)
                ->employee()
                ->create(['department_id' => $department->id]);
        });
    }
}
