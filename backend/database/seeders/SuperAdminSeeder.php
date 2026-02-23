<?php

namespace Database\Seeders;

use App\Models\Plan;
use App\Models\Tenant;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class SuperAdminSeeder extends Seeder
{
    public function run(): void
    {
        // 0. Create Super Admin User (No tenant)
        User::updateOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Super Admin',
                'password' => Hash::make('password'),
                'role' => 'super_admin',
                'is_active' => true,
            ]
        );

        // 1. Create Plans
        $basic = Plan::updateOrCreate(
            ['name' => 'Basic'],
            [
                'price_monthly' => 49,
                'price_yearly' => 490,
                'max_users' => 3,
                'max_products' => 500,
                'max_warehouses' => 1,
                'features_json' => ['Basic POS Terminal', 'Daily Reports', 'Single Warehouse', 'Inventory Management'],
                'is_active' => true,
                'trial_days' => 14
            ]
        );

        $pro = Plan::updateOrCreate(
            ['name' => 'Pro'],
            [
                'price_monthly' => 199,
                'price_yearly' => 1990,
                'max_users' => 15,
                'max_products' => 5000,
                'max_warehouses' => 5,
                'features_json' => ['All Basic Features', 'Customer Loyalty Points', 'Bulk Product Import', 'Multi-currency Support', 'Advanced Analytics'],
                'is_active' => true,
                'trial_days' => 14
            ]
        );

        $enterprise = Plan::updateOrCreate(
            ['name' => 'Enterprise'],
            [
                'price_monthly' => 499,
                'price_yearly' => 4990,
                'max_users' => -1, // Unlimited
                'max_products' => -1, // Unlimited
                'max_warehouses' => -1, // Unlimited
                'features_json' => ['All Pro Features', 'White Label Support', 'Custom API Integrations', 'Multi-country Taxes', 'Dedicated Support Manager', 'Custom Database Backups'],
                'is_active' => true,
                'trial_days' => 30
            ]
        );

        // 2. Create Tenants & Subscriptions
        $tenantsData = [
            ['name' => 'Global Retail', 'email' => 'admin@globalretail.com', 'plan' => $enterprise, 'status' => 'active'],
            ['name' => 'Local Grocer', 'email' => 'contact@localgrocer.com', 'plan' => $pro, 'status' => 'active'],
            ['name' => 'Tech Haven', 'email' => 'info@techhaven.net', 'plan' => $pro, 'status' => 'expiring'],
            ['name' => 'City Fashion', 'email' => 'manager@cityfashion.com', 'plan' => $basic, 'status' => 'expired'],
            ['name' => 'Coffee Bar', 'email' => 'owner@coffeebar.io', 'plan' => $basic, 'status' => 'active'],
        ];

        foreach ($tenantsData as $data) {
            $tenant = Tenant::updateOrCreate(
                ['email' => $data['email']],
                [
                    'business_name' => $data['name'],
                    'status' => $data['status'] === 'expired' ? 'expired' : 'active',
                ]
            );

            // Create admin user for tenant
            User::updateOrCreate(
                ['email' => $data['email']],
                [
                    'tenant_id' => $tenant->id,
                    'name' => $data['name'] . ' Admin',
                    'password' => Hash::make('password'),
                    'role' => 'admin',
                ]
            );

            // Create subscription
            $startDate = Carbon::now()->subMonths(1);
            $endDate = match($data['status']) {
                'active' => Carbon::now()->addMonths(11),
                'expiring' => Carbon::now()->addDays(5),
                'expired' => Carbon::now()->subDays(2),
                default => Carbon::now()->addMonths(6),
            };

            Subscription::updateOrCreate(
                ['tenant_id' => $tenant->id],
                [
                    'plan_id' => $data['plan']->id,
                    'type' => 'monthly',
                    'start_date' => $startDate,
                    'end_date' => $endDate,
                    'status' => $data['status'] === 'expired' ? 'expired' : 'active',
                    'auto_renew' => true,
                    'payment_method' => 'card',
                ]
            );
        }
    }
}
