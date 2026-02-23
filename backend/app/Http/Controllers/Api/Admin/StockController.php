<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Stock;
use App\Models\StockMovement;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StockController extends Controller
{
    public function index(Request $request)
    {
        $query = Stock::with(['product', 'variant', 'warehouse']);

        if ($request->warehouse_id) {
            $query->where('warehouse_id', $request->warehouse_id);
        }

        if ($request->product_id) {
            $query->where('product_id', $request->product_id);
        }

        return response()->json($query->paginate(20));
    }

    public function adjust(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
            'variant_id' => 'nullable|exists:product_variants,id',
            'warehouse_id' => 'required|exists:warehouses,id',
            'type' => 'required|in:add,remove,set',
            'quantity' => 'required|numeric|min:0',
            'reason' => 'required|string',
            'notes' => 'nullable|string',
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $stock = Stock::firstOrNew([
                'tenant_id' => app('tenant')->id,
                'product_id' => $validated['product_id'],
                'variant_id' => $validated['variant_id'],
                'warehouse_id' => $validated['warehouse_id'],
            ]);

            $oldQuantity = $stock->quantity ?? 0;
            
            if ($validated['type'] === 'add') {
                $stock->quantity += $validated['quantity'];
            } elseif ($validated['type'] === 'remove') {
                $stock->quantity -= $validated['quantity'];
            } else { // set
                $stock->quantity = $validated['quantity'];
            }

            $stock->save();

            // Record movement
            StockMovement::create([
                'tenant_id' => app('tenant')->id,
                'product_id' => $validated['product_id'],
                'variant_id' => $validated['variant_id'],
                'warehouse_id' => $validated['warehouse_id'],
                'type' => 'adjustment',
                'quantity' => $stock->quantity - $oldQuantity,
                'reference' => $validated['reason'],
                'notes' => $validated['notes'],
                'created_by' => $request->user()->id,
            ]);

            return response()->json($stock);
        });
    }

    public function transfer(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
            'variant_id' => 'nullable|exists:product_variants,id',
            'from_warehouse_id' => 'required|exists:warehouses,id',
            'to_warehouse_id' => 'required|exists:warehouses,id|different:from_warehouse_id',
            'quantity' => 'required|numeric|min:0.01',
        ]);

        return DB::transaction(function () use ($validated, $request) {
            // Deduct from source
            $fromStock = Stock::where([
                'product_id' => $validated['product_id'],
                'variant_id' => $validated['variant_id'],
                'warehouse_id' => $validated['from_warehouse_id'],
            ])->first();

            if (!$fromStock || $fromStock->quantity < $validated['quantity']) {
                return response()->json(['message' => 'Insufficient stock in source warehouse.'], 422);
            }

            $fromStock->decrement('quantity', $validated['quantity']);

            // Add to destination
            $toStock = Stock::firstOrNew([
                'tenant_id' => app('tenant')->id,
                'product_id' => $validated['product_id'],
                'variant_id' => $validated['variant_id'],
                'warehouse_id' => $validated['to_warehouse_id'],
            ]);
            $toStock->quantity += $validated['quantity'];
            $toStock->save();

            // Record movements
            StockMovement::create([
                'tenant_id' => app('tenant')->id,
                'product_id' => $validated['product_id'],
                'variant_id' => $validated['variant_id'],
                'warehouse_id' => $validated['from_warehouse_id'],
                'type' => 'transfer',
                'quantity' => -$validated['quantity'],
                'reference' => 'Transfer to WH #' . $validated['to_warehouse_id'],
                'created_by' => $request->user()->id,
            ]);

            StockMovement::create([
                'tenant_id' => app('tenant')->id,
                'product_id' => $validated['product_id'],
                'variant_id' => $validated['variant_id'],
                'warehouse_id' => $validated['to_warehouse_id'],
                'type' => 'transfer',
                'quantity' => $validated['quantity'],
                'reference' => 'Transfer from WH #' . $validated['from_warehouse_id'],
                'created_by' => $request->user()->id,
            ]);

            return response()->json(['message' => 'Transfer successful']);
        });
    }

    public function movements(Request $request)
    {
        $query = StockMovement::with(['product', 'variant', 'warehouse', 'creator']);

        if ($request->product_id) $query->where('product_id', $request->product_id);
        if ($request->warehouse_id) $query->where('warehouse_id', $request->warehouse_id);
        if ($request->type) $query->where('type', $request->type);

        return response()->json($query->latest()->paginate(50));
    }
}
