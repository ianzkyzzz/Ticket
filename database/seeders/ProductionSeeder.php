<?php

namespace Database\Seeders;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Production-safe seeder: departments, categories, and a single admin account.
 * Idempotent (firstOrCreate) — safe to run more than once. Does NOT create the
 * random demo users/tickets that DatabaseSeeder does.
 *
 * Run on the server (e.g. via Plesk Scheduled Tasks):
 *   php artisan db:seed --class=ProductionSeeder --force
 */
class ProductionSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            DepartmentSeeder::class,
            CategorySeeder::class,
        ]);

        User::query()->firstOrCreate(
            ['email' => 'admin@lanangpremieredoctors.com.ph'],
            [
                'name' => 'Administrator',
                'password' => Hash::make('ChangeMe!2026'),
                'role' => Role::Admin,
                'department_id' => null,
                'email_verified_at' => now(),
            ],
        );
    }
}
