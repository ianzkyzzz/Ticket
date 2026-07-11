<?php

namespace Database\Seeders;

use App\Models\Department;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DepartmentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        collect(['HR', 'Accounting', 'IT', 'Nursing', 'Laboratory', 'Pharmacy', 'Administration'])
            ->each(fn (string $name) => Department::query()->firstOrCreate(
                ['slug' => Str::slug($name)],
                ['name' => $name],
            ));
    }
}
