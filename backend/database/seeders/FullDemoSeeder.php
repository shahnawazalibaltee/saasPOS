<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Customer;
use App\Models\CustomerGroup;
use App\Models\Product;
use App\Models\ProductPrice;
use App\Models\Register;
use App\Models\Supplier;
use App\Models\Tenant;
use App\Models\Unit;
use App\Models\Warehouse;
use App\Models\Stock;
use App\Models\Discount;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class FullDemoSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();
        if (!$tenant) {
            echo "No tenant found. Run SuperAdminSeeder first.\n";
            return;
        }

        echo "Seeding full demo data for tenant: {$tenant->business_name}...\n";

        // 1. Units
        $pcs = Unit::firstOrCreate(['tenant_id' => $tenant->id, 'name' => 'Pieces'], ['abbreviation' => 'pcs']);
        $kg = Unit::firstOrCreate(['tenant_id' => $tenant->id, 'name' => 'Kilograms'], ['abbreviation' => 'kg']);
        $box = Unit::firstOrCreate(['tenant_id' => $tenant->id, 'name' => 'Box'], ['abbreviation' => 'box']);

        // 2. Warehouses
        $mainWh = Warehouse::firstOrCreate(['tenant_id' => $tenant->id, 'name' => 'Main Warehouse'], ['location' => '123 Logistics St, New York', 'status' => true]);
        $downtownWh = Warehouse::firstOrCreate(['tenant_id' => $tenant->id, 'name' => 'Downtown Store'], ['location' => '45 Center Ave, Manhattan', 'status' => true]);

        // 3. Registers
        Register::firstOrCreate(['tenant_id' => $tenant->id, 'name' => 'Cash Register 01'], ['warehouse_id' => $mainWh->id, 'status' => 'closed']);
        Register::firstOrCreate(['tenant_id' => $tenant->id, 'name' => 'Cash Register 02'], ['warehouse_id' => $mainWh->id, 'status' => 'closed']);
        Register::firstOrCreate(['tenant_id' => $tenant->id, 'name' => 'Express Lane'], ['warehouse_id' => $downtownWh->id, 'status' => 'closed']);

        // 4. Categories & Brands
        $cats = ['Electronics', 'Apparel', 'Groceries', 'Home & Living', 'Accessories'];
        foreach ($cats as $cat) {
            Category::firstOrCreate(['tenant_id' => $tenant->id, 'name' => $cat]);
        }

        $brands = ['Nike', 'Apple', 'Samsung', 'Sony', 'Adidas', 'Coca-Cola', 'Generic'];
        foreach ($brands as $brand) {
            Brand::firstOrCreate(['tenant_id' => $tenant->id, 'name' => $brand]);
        }

        // 5. Suppliers
        Supplier::firstOrCreate(['tenant_id' => $tenant->id, 'name' => 'Global Distribution Inc.'], ['contact_person' => 'Mark Wilson', 'email' => 'mark@globaldist.com', 'phone' => '555-0101']);
        Supplier::firstOrCreate(['tenant_id' => $tenant->id, 'name' => 'QuickSupply Wholesalers'], ['contact_person' => 'Sarah Chen', 'email' => 'sarah@quicksupply.net', 'phone' => '555-0202']);

        // 6. Customer Groups & Customers
        $vipGroup = CustomerGroup::firstOrCreate(['tenant_id' => $tenant->id, 'name' => 'VIP Club'], ['discount_type' => 'percent', 'discount_value' => 15]);
        $regGroup = CustomerGroup::firstOrCreate(['tenant_id' => $tenant->id, 'name' => 'Regular Customers'], ['discount_type' => 'percent', 'discount_value' => 0]);

        Customer::firstOrCreate(['tenant_id' => $tenant->id, 'phone' => '0712345678'], [
            'customer_group_id' => $vipGroup->id,
            'name' => 'Alice Thompson',
            'email' => 'alice@example.com',
            'loyalty_points' => 1250
        ]);
        Customer::firstOrCreate(['tenant_id' => $tenant->id, 'phone' => '0787654321'], [
            'customer_group_id' => $regGroup->id,
            'name' => 'Bob Miller',
            'email' => 'bob@example.com',
            'loyalty_points' => 150
        ]);
        Customer::firstOrCreate(['tenant_id' => $tenant->id, 'phone' => '0799887766'], [
            'customer_group_id' => $regGroup->id,
            'name' => 'Charlie Davis',
            'email' => 'charlie@example.com',
        ]);

        // 7. Products (Expanded)
        $products = [
            ['name' => 'iPhone 15 Pro Max', 'cat' => 'Electronics', 'brand' => 'Apple', 'price' => 1199.00, 'cost' => 900.00, 'sku' => 'IP-15-PM'],
            ['name' => 'AirPods Pro (2nd Gen)', 'cat' => 'Electronics', 'brand' => 'Apple', 'price' => 249.00, 'cost' => 180.00, 'sku' => 'AIRP-P2'],
            ['name' => 'MacBook Pro 14" M3', 'cat' => 'Electronics', 'brand' => 'Apple', 'price' => 1599.00, 'cost' => 1300.00, 'sku' => 'MBP-14-M3'],
            ['name' => 'Galaxy S24 Ultra', 'cat' => 'Electronics', 'brand' => 'Samsung', 'price' => 1299.00, 'cost' => 1000.00, 'sku' => 'GAL-S24U'],
            ['name' => 'Samsung 55" QLED TV', 'cat' => 'Electronics', 'brand' => 'Samsung', 'price' => 899.00, 'cost' => 700.00, 'sku' => 'SAM-QLED-55'],
            ['name' => 'Sony PlayStation 5', 'cat' => 'Electronics', 'brand' => 'Sony', 'price' => 499.00, 'cost' => 450.00, 'sku' => 'PS5-CONS'],
            ['name' => 'Sony Noise Cancelling Headphones', 'cat' => 'Electronics', 'brand' => 'Sony', 'price' => 349.00, 'cost' => 250.00, 'sku' => 'WH-1000XM5'],
            ['name' => 'Nike Air Force 1', 'cat' => 'Apparel', 'brand' => 'Nike', 'price' => 110.00, 'cost' => 70.00, 'sku' => 'NIK-AF1'],
            ['name' => 'Nike Tech Fleece Hoodie', 'cat' => 'Apparel', 'brand' => 'Nike', 'price' => 130.00, 'cost' => 85.00, 'sku' => 'NIK-FLEECE'],
            ['name' => 'Adidas Stan Smith', 'cat' => 'Apparel', 'brand' => 'Adidas', 'price' => 100.00, 'cost' => 60.00, 'sku' => 'ADI-STAN'],
            ['name' => 'Coca-Cola 1.5L', 'cat' => 'Groceries', 'brand' => 'Coca-Cola', 'price' => 2.50, 'cost' => 1.20, 'sku' => 'COKE-1.5L'],
            ['name' => 'Generic Coffee Mug', 'cat' => 'Home & Living', 'brand' => 'Generic', 'price' => 5.00, 'cost' => 2.00, 'sku' => 'MUG-GEN'],
            ['name' => 'Bose SoundLink Speaker', 'cat' => 'Electronics', 'brand' => 'Sony', 'price' => 129.00, 'cost' => 90.00, 'sku' => 'BOSE-SL'],
        ];

        foreach ($products as $p) {
            $cat = Category::where(['tenant_id' => $tenant->id, 'name' => $p['cat']])->first();
            $brand = Brand::where(['tenant_id' => $tenant->id, 'name' => $p['brand']])->first();
            
            $product = Product::updateOrCreate(['tenant_id' => $tenant->id, 'name' => $p['name']], [
                'category_id' => $cat->id,
                'brand_id' => $brand->id,
                'unit_id' => $pcs->id,
                'sku' => $p['sku'],
                'barcode' => rand(100000000, 999999999),
                'track_stock' => true,
                'status' => true,
                'alert_quantity' => 5,
            ]);

            ProductPrice::updateOrCreate(['product_id' => $product->id, 'variant_id' => null], [
                'cost_price' => $p['cost'],
                'selling_price' => $p['price'],
            ]);

            // Add Stock for both warehouses
            Stock::updateOrCreate([
                'tenant_id' => $tenant->id,
                'product_id' => $product->id,
                'warehouse_id' => $mainWh->id,
                'variant_id' => null
            ], ['quantity' => rand(20, 100)]);

            Stock::updateOrCreate([
                'tenant_id' => $tenant->id,
                'product_id' => $product->id,
                'warehouse_id' => $downtownWh->id,
                'variant_id' => null
            ], ['quantity' => rand(5, 50)]);
        }

        // 8. Discounts
        Discount::updateOrCreate(['tenant_id' => $tenant->id, 'name' => 'Grand Opening Sale'], [
            'code' => 'WELCOME25',
            'type' => 'percent',
            'value' => 25.00,
            'applies_to' => 'all',
            'is_active' => true,
            'start_date' => now(),
            'end_date' => now()->addYear(),
            'is_stackable' => false,
        ]);

        Discount::updateOrCreate(['tenant_id' => $tenant->id, 'name' => 'Clearance Fixed'], [
            'code' => 'SAVE50',
            'type' => 'fixed',
            'value' => 50.00,
            'applies_to' => 'all',
            'min_amount' => 500.00,
            'is_active' => true,
            'start_date' => now(),
            'end_date' => now()->addMonths(3),
        ]);

        echo "Seeding completed successfully!\n";
    }
}
