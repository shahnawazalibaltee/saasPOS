<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Purchase;
use App\Models\PurchaseItem;
use App\Models\Stock;
use App\Models\StockMovement;
use App\Models\Supplier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PurchaseController extends Controller
{
    public function index(Request $request)
    {
        $query = Purchase::with(['supplier', 'warehouse', 'creator']);

        if ($request->status) $query->where('status', $request->status);
        if ($request->supplier_id) $query->where('supplier_id', $request->supplier_id);
        if ($request->from_date) $query->whereDate('purchase_date', '>=', $request->from_date);
        if ($request->to_date) $query->whereDate('purchase_date', '<=', $request->to_date);

        return response()->json($query->latest()->paginate(20));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'supplier_id' => 'required|exists:suppliers,id',
            'warehouse_id' => 'required|exists:warehouses,id',
            'purchase_date' => 'required|date',
            'expected_delivery_date' => 'nullable|date',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.variant_id' => 'nullable|exists:product_variants,id',
            'items.*.quantity' => 'required|numeric|min:0.01',
            'items.*.cost_price' => 'required|numeric|min:0',
            'items.*.tax_percent' => 'numeric',
            'items.*.discount_amount' => 'numeric',
            'notes' => 'nullable|string',
            'shipping_amount' => 'numeric',
            'payment_status' => 'required|in:unpaid,partial,paid',
            'paid_amount' => 'numeric',
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $totalQty = collect($validated['items'])->sum('quantity');
            $subtotal = collect($validated['items'])->sum(function($item) {
                return $item['quantity'] * $item['cost_price'];
            });
            $taxTotal = collect($validated['items'])->sum(function($item) {
                return ($item['quantity'] * $item['cost_price']) * (($item['tax_percent'] ?? 0) / 100);
            });
            $discountTotal = collect($validated['items'])->sum('discount_amount');
            
            $grandTotal = $subtotal + $taxTotal - $discountTotal + ($validated['shipping_amount'] ?? 0);

            $purchase = Purchase::create([
                'tenant_id' => app('tenant')->id,
                'supplier_id' => $validated['supplier_id'],
                'warehouse_id' => $validated['warehouse_id'],
                'reference_no' => 'PO-' . date('Ymd') . '-' . strtoupper(bin2hex(random_bytes(2))),
                'purchase_date' => $validated['purchase_date'],
                'expected_delivery_date' => $validated['expected_delivery_date'],
                'status' => 'ordered',
                'payment_status' => $validated['payment_status'],
                'total_qty' => $totalQty,
                'subtotal' => $subtotal,
                'tax_amount' => $taxTotal,
                'discount_amount' => $discountTotal,
                'shipping_amount' => $validated['shipping_amount'] ?? 0,
                'grand_total' => $grandTotal,
                'paid_amount' => $validated['paid_amount'] ?? 0,
                'notes' => $validated['notes'],
                'created_by' => $request->user()->id,
            ]);

            foreach ($validated['items'] as $item) {
                $itemTotal = ($item['quantity'] * $item['cost_price']) + 
                             (($item['quantity'] * $item['cost_price']) * (($item['tax_percent'] ?? 0) / 100)) - 
                             ($item['discount_amount'] ?? 0);

                PurchaseItem::create([
                    'purchase_id' => $purchase->id,
                    'product_id' => $item['product_id'],
                    'variant_id' => $item['variant_id'],
                    'quantity' => $item['quantity'],
                    'received_quantity' => 0,
                    'cost_price' => $item['cost_price'],
                    'tax_amount' => ($item['quantity'] * $item['cost_price']) * (($item['tax_percent'] ?? 0) / 100),
                    'discount_amount' => $item['discount_amount'] ?? 0,
                    'total' => $itemTotal,
                ]);
            }

            // Update Supplier current balance
            $supplier = Supplier::find($validated['supplier_id']);
            $supplier->increment('current_balance', $grandTotal - ($validated['paid_amount'] ?? 0));

            return response()->json($purchase->load('items'), 201);
        });
    }

    public function show(Purchase $purchase)
    {
        return response()->json($purchase->load(['items.product', 'items.variant', 'supplier', 'warehouse']));
    }

    public function receive(Request $request, Purchase $purchase)
    {
        $validated = $request->validate([
            'items' => 'required|array',
            'items.*.purchase_item_id' => 'required|exists:purchase_items,id',
            'items.*.received_qty' => 'required|numeric|min:0',
        ]);

        return DB::transaction(function () use ($validated, $purchase, $request) {
            foreach ($validated['items'] as $itemData) {
                $item = PurchaseItem::find($itemData['purchase_item_id']);
                $newQty = $itemData['received_qty'];
                
                if ($newQty > 0) {
                    $item->increment('received_quantity', $newQty);

                    // Update Stock
                    $stock = Stock::firstOrNew([
                        'tenant_id' => $purchase->tenant_id,
                        'product_id' => $item->product_id,
                        'variant_id' => $item->variant_id,
                        'warehouse_id' => $purchase->warehouse_id,
                    ]);
                    $stock->quantity += $newQty;
                    $stock->save();

                    // Record Stock Movement
                    StockMovement::create([
                        'tenant_id' => $purchase->tenant_id,
                        'product_id' => $item->product_id,
                        'variant_id' => $item->variant_id,
                        'warehouse_id' => $purchase->warehouse_id,
                        'type' => 'purchase_received',
                        'quantity' => $newQty,
                        'reference' => $purchase->reference_no,
                        'created_by' => $request->user()->id,
                    ]);
                }
            }

            // Update Purchase Status
            $allReceived = $purchase->items()->get()->every(fn($i) => $i->received_quantity >= $i->quantity);
            $anyReceived = $purchase->items()->get()->some(fn($i) => $i->received_quantity > 0);
            
            $purchase->update(['status' => $allReceived ? 'received' : ($anyReceived ? 'partial' : 'ordered')]);

            return response()->json(['message' => 'Stock received and updated successfully.']);
        });
    }
}
