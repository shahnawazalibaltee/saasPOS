<?php

namespace App\Http\Controllers\Api\Pos;

use App\Http\Controllers\Controller;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\Stock;
use App\Models\StockMovement;
use App\Services\SaleService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SaleController extends Controller
{
    protected $saleService;

    public function __construct(SaleService $saleService)
    {
        $this->saleService = $saleService;
    }

    /**
     * Complete a POS sale.
     */
    public function store(Request $request)
    {
        try {
            $sale = $this->saleService->process(
                $request->all(), 
                app('tenant')->id, 
                $request->user()->id
            );

            return response()->json([
                'sale' => $sale->load('items'),
                'invoice_no' => $sale->invoice_no,
                'total' => $sale->grand_total,
                'change_amount' => $sale->change_amount,
                'pdf_url' => url("/api/pos/sales/{$sale->id}/pdf"),
                'thermal_url' => url("/api/pos/sales/{$sale->id}/thermal")
            ], 201);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }
    }

    /**
     * Process a return.
     */
    public function return(Request $request, Sale $sale)
    {
        $validated = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.sale_item_id' => 'required|exists:sale_items,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.reason' => 'nullable|string',
            'restock' => 'required|boolean',
        ]);

        return DB::transaction(function () use ($validated, $sale, $request) {
            $totalRefund = 0;

            foreach ($validated['items'] as $itemData) {
                $saleItem = SaleItem::find($itemData['sale_item_id']);

                if ($itemData['quantity'] > $saleItem->quantity) {
                    throw new \Exception("Return quantity for item {$saleItem->id} exceeds original purchase.");
                }

                $refundAmount = ($saleItem->unit_price * $itemData['quantity']);
                $totalRefund += $refundAmount;

                // Restock logic
                if ($validated['restock']) {
                    $stock = Stock::where([
                        'product_id' => $saleItem->product_id,
                        'variant_id' => $saleItem->variant_id,
                        'warehouse_id' => $sale->warehouse_id,
                    ])->first();

                    if ($stock) {
                        $stock->increment('quantity', $itemData['quantity']);
                        
                        StockMovement::create([
                            'tenant_id' => $sale->tenant_id,
                            'product_id' => $saleItem->product_id,
                            'variant_id' => $saleItem->variant_id,
                            'warehouse_id' => $sale->warehouse_id,
                            'type' => 'return',
                            'quantity' => $itemData['quantity'],
                            'reference' => 'RET-' . $sale->invoice_no,
                            'created_by' => $request->user()->id,
                        ]);
                    }
                }
            }

            // Record Return (Conceptual - Simplified)
            $sale->items()->decrement('quantity', 0); // Mark items as returned in real system

            return response()->json([
                'message' => 'Return processed successfully.',
                'refund_total' => $totalRefund
            ]);
        });
    }
}
