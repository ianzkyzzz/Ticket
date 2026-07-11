<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        collect([
            'Hardware' => 'Physical equipment issues: computers, printers, peripherals.',
            'Software' => 'Application errors, installs, and updates.',
            'Network' => 'Connectivity, VPN, and network drive issues.',
            'Account Access' => 'Password resets and access/permission requests.',
            'Printer' => 'Printer setup, jams, and toner issues.',
            'Email' => 'Mailbox, spam, and email client issues.',
            'Other' => 'Anything that does not fit another category.',
        ])->each(fn (string $description, string $name) => Category::query()->firstOrCreate(
            ['name' => $name],
            ['description' => $description],
        ));
    }
}
