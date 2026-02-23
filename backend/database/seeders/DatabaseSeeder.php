<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            SuperAdminSeeder::class,
            RegisterSeeder::class,
            FullDemoSeeder::class,
        ]);
        
        echo "Seeded demo data for Super Admin Panel\n";
    }
}
