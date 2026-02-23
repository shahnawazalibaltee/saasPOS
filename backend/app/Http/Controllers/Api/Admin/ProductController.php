<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\ProductPrice;
use App\Models\Stock;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with(['category', 'brand', 'unit', 'prices', 'stocks.warehouse']);

        if ($request->category_id) {
            $query->where('category_id', $request->category_id);
        }

        if ($request->brand_id) {
            $query->where('brand_id', $request->brand_id);
        }

        if ($request->status !== null) {
            $query->where('status', $request->status);
        }

        if ($request->search) {
            $query->where('name', 'like', "%{$request->search}%")
                  ->orWhere('sku', 'like', "%{$request->search}%")
                  ->orWhere('barcode', 'like', "%{$request->search}%");
        }

        if ($request->low_stock) {
            $query->whereHas('stocks', function($q) {
                $q->whereColumn('quantity', '<=', 'products.alert_quantity');
            });
        }

        return response()->json($query->paginate(20));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'category_id' => 'required|exists:categories,id',
            'brand_id' => 'nullable|exists:brands,id',
            'unit_id' => 'required|exists:units,id',
            'barcode' => 'nullable|string',
            'sku' => 'nullable|string',
            'description' => 'nullable|string',
            'image' => 'nullable|string',
            'has_variants' => 'boolean',
            'track_stock' => 'boolean',
            'alert_quantity' => 'numeric',
            'status' => 'boolean',
            
            // Pricing for simple product
            'cost_price' => 'required_if:has_variants,false|numeric',
            'selling_price' => 'required_if:has_variants,false|numeric',
            'tax_rate' => 'numeric',

            // Variants data
            'variants' => 'required_if:has_variants,true|array',
            'variants.*.name' => 'required|string',
            'variants.*.sku' => 'nullable|string',
            'variants.*.barcode' => 'nullable|string',
            'variants.*.cost_price' => 'required|numeric',
            'variants.*.selling_price' => 'required|numeric',
            
            // Initial Stock
            'initial_stock' => 'nullable|array',
            'initial_stock.*.warehouse_id' => 'required|exists:warehouses,id',
            'initial_stock.*.quantity' => 'required|numeric',
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $product = Product::create($validated);

            if (!$validated['has_variants']) {
                // Create single price entry
                ProductPrice::create([
                    'product_id' => $product->id,
                    'cost_price' => $validated['cost_price'] ?? 0,
                    'selling_price' => $validated['selling_price'] ?? 0,
                    'tax_rate' => $validated['tax_rate'] ?? 0,
                ]);

                // Create initial stock for simple product
                if (!empty($validated['initial_stock'])) {
                    foreach ($validated['initial_stock'] as $stockData) {
                        Stock::create([
                            'tenant_id' => $product->tenant_id,
                            'product_id' => $product->id,
                            'warehouse_id' => $stockData['warehouse_id'],
                            'quantity' => $stockData['quantity'],
                        ]);
                    }
                }
            } else {
                // Create variants
                foreach ($validated['variants'] as $variantData) {
                    $variant = ProductVariant::create([
                        'product_id' => $product->id,
                        'name' => $variantData['name'],
                        'sku' => $variantData['sku'] ?? ($product->sku . '-' . Str::slug($variantData['name'])),
                        'barcode' => $variantData['barcode'],
                    ]);

                    ProductPrice::create([
                        'product_id' => $product->id,
                        'variant_id' => $variant->id,
                        'cost_price' => $variantData['cost_price'],
                        'selling_price' => $variantData['selling_price'],
                        'tax_rate' => $validated['tax_rate'] ?? 0,
                    ]);

                    // Initial stock for variant
                    if (isset($variantData['initial_stock'])) {
                        foreach ($variantData['initial_stock'] as $ws) {
                           Stock::create([
                               'tenant_id' => $product->tenant_id,
                               'product_id' => $product->id,
                               'variant_id' => $variant->id,
                               'warehouse_id' => $ws['warehouse_id'],
                               'quantity' => $ws['quantity'],
                           ]);
                        }
                    }
                }
            }

            return response()->json($product->load(['prices', 'variants']), 201);
        });
    }

    public function show(Product $product)
    {
        return response()->json($product->load(['category', 'brand', 'unit', 'prices', 'variants.prices', 'stocks.warehouse']));
    }

    public function generateBarcode(Product $product)
    {
        // Simple random barcode generator logic
        $barcode = mt_rand(100000000000, 999999999999);
        $product->update(['barcode' => $barcode]);
        return response()->json(['barcode' => $barcode]);
    }

    public function lowStock()
    {
        $products = Product::whereHas('stocks', function($q) {
            $q->whereColumn('stocks.quantity', '<=', 'products.alert_quantity');
        })->with(['stocks.warehouse'])->get();

        return response()->json($products);
    }
}
