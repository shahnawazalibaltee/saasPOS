<?php

namespace Database\Seeders;

use App\Models\Tenant;
use App\Models\Warehouse;
use App\Models\Register;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductPrice;
use Illuminate\Database\Seeder;

class MockPosDataSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();
        if (!$tenant) return;

        // 1. Create Warehouse
        $warehouse = Warehouse::create([
            'tenant_id' => $tenant->id,
            'name' => 'Main Warehouse',
            'location' => '456 Distribution Way',
            'status' => true,
        ]);

        // 2. Create Register
        Register::create([
            'tenant_id' => $tenant->id,
            'name' => 'Front Counter',
            'warehouse_id' => $warehouse->id,
            'status' => 'closed',
        ]);

        // 3. Create Categories
        $electronics = Category::create(['tenant_id' => $tenant->id, 'name' => 'Electronics']);
        $apparel = Category::create(['tenant_id' => $tenant->id, 'name' => 'Apparel']);

        // 4. Create Products
        $products = [
            ['name' => 'Wireless Mouse', 'category' => $electronics, 'price' => 25.00, 'barcode' => '123456789'],
            ['name' => 'Gaming Keyboard', 'category' => $electronics, 'price' => 89.99, 'barcode' => '987654321'],
            ['name' => 'Cotton T-Shirt', 'category' => $apparel, 'price' => 15.00, 'barcode' => '112233445'],
            ['name' => 'Denim Jeans', 'category' => $apparel, 'price' => 45.00, 'barcode' => '556677889'],
        ];

        foreach ($products as $p) {
            $product = Product::create([
                'tenant_id' => $tenant->id,
                'category_id' => $p['category']->id,
                'name' => $p['name'],
                'barcode' => $p['barcode'],
                'sku' => strtoupper(substr($p['name'], 0, 3)) . rand(100, 999),
                'status' => true,
            ]);

            ProductPrice::create([
                'product_id' => $product->id,
                'selling_price' => $p['price'],
                'cost_price' => $p['price'] * 0.6,
            ]);
        }
    }
}
