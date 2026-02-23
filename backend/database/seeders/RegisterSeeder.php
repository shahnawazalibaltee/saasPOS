<?php

namespace Database\Seeders;

use App\Models\Register;
use App\Models\Tenant;
use App\Models\Warehouse;
use Illuminate\Database\Seeder;

class RegisterSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();
        if (!$tenant) {
            echo "No tenant found. Run SuperAdminSeeder first.\n";
            return;
        }

        $warehouse = Warehouse::where('tenant_id', $tenant->id)->first();
        if (!$warehouse) {
            $warehouse = Warehouse::create([
                'tenant_id' => $tenant->id,
                'name' => 'Default Warehouse',
                'location' => 'Main Street',
                'status' => true
            ]);
        }

        echo "Seeding registers for tenant: {$tenant->business_name}...\n";

        $registers = [
            ['name' => 'Main Counter POS-01', 'status' => 'closed'],
            ['name' => 'Side Counter POS-02', 'status' => 'closed'],
            ['name' => 'Mobile Tablet POS-03', 'status' => 'closed'],
        ];

        foreach ($registers as $reg) {
            Register::updateOrCreate(
                ['tenant_id' => $tenant->id, 'name' => $reg['name']],
                [
                    'warehouse_id' => $warehouse->id,
                    'status' => $reg['status'],
                ]
            );
        }

        echo "Register seeding completed!\n";
    }
}
