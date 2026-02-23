<?php

namespace App\Services;

use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\SalePayment;
use App\Models\Stock;
use App\Models\StockMovement;
use App\Models\Product;
use App\Models\Customer;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SaleService
{
    protected $taxCalculator;
    protected $loyaltyService;
    protected $discountService;

    public function __construct(
        TaxCalculator $taxCalculator, 
        LoyaltyService $loyaltyService,
        DiscountService $discountService
    ) {
        $this->taxCalculator = $taxCalculator;
        $this->loyaltyService = $loyaltyService;
        $this->discountService = $discountService;
    }

    /**
     * Process a new sale.
     */
    public function process(array $data, $tenantId, $userId)
    {
        // 1. Check idempotency
        $existingSale = Sale::where('idempotency_key', $data['idempotency_key'])->first();
        if ($existingSale) return $existingSale;

        return DB::transaction(function () use ($data, $tenantId, $userId) {
            $customer = ($data['customer_id'] ?? null) ? \App\Models\Customer::with('group')->find($data['customer_id']) : null;
            
            // 3. Apply Automated Discounts
            $discountResult = $this->discountService->applyDiscounts(
                $data['items'], 
                $customer, 
                $data['promo_code'] ?? null
            );
            
            $data['items'] = $discountResult['items'];
            $automatedDiscountValue = $discountResult['total_discount'];

            // 4. Calculate Totals
            $calculatedItems = [];
            foreach ($data['items'] as $item) {
                $product = \App\Models\Product::findOrFail($item['product_id']);
                
                // Base Price (after potential automated discounts)
                $unitPrice = $item['unit_price'];
                
                // Group Discount logic (if not already handled by DiscountService)
                if ($customer && $customer->group && empty($item['applied_discounts'])) {
                    if ($customer->group->discount_type === 'percent') {
                        $unitPrice -= ($unitPrice * ($customer->group->discount_value / 100));
                    } else {
                        $unitPrice -= $customer->group->discount_value;
                    }
                }

                $calc = $this->taxCalculator->calculate(
                    $unitPrice,
                    $item['tax_rate'],
                    $data['tax_mode'] ?? 'exclusive',
                    $item['quantity']
                );

                $priceRecord = \App\Models\ProductPrice::where('product_id', $item['product_id'])
                    ->where('variant_id', $item['variant_id'] ?? null)
                    ->first();

                $calculatedItems[] = array_merge($item, $calc, [
                    'unit_price' => $unitPrice,
                    'cost_price' => $priceRecord?->cost_price ?? 0,
                    'automated_discount' => $item['discount_amount'] ?? 0
                ]);
            }

            $subtotal = collect($calculatedItems)->sum('net_price');
            $taxTotal = collect($calculatedItems)->sum('tax_amount');
            
            // Handle Manual Cart Discount
            $manualDiscount = 0;
            if (($data['cart_discount_type'] ?? null) === 'percent') {
                $manualDiscount = $subtotal * ($data['cart_discount_value'] / 100);
            } else {
                $manualDiscount = $data['cart_discount_value'] ?? 0;
            }

            $grandTotal = $subtotal + $taxTotal - $manualDiscount;
            $paymentTotal = collect($data['payments'])->sum('amount');

            // 5. Validate Payment
            if ($paymentTotal < $grandTotal) {
                throw new \Exception('Payment amount is less than total due.');
            }

            // 6. Create Sale
            $sale = Sale::create([
                'tenant_id' => $tenantId,
                'customer_id' => $customer ? $customer->id : null,
                'warehouse_id' => $data['warehouse_id'] ?? 1,
                'register_id' => $data['register_id'] ?? 1,
                'shift_id' => $data['shift_id'],
                'invoice_no' => $this->generateInvoiceNo(),
                'idempotency_key' => $data['idempotency_key'],
                'sale_date' => now(),
                'status' => 'completed',
                'subtotal' => $subtotal,
                'tax_amount' => $taxTotal,
                'discount_amount' => $manualDiscount + $automatedDiscountValue,
                'grand_total' => $grandTotal,
                'paid_amount' => $paymentTotal,
                'change_amount' => max(0, $paymentTotal - $grandTotal),
                'notes' => $data['notes'] ?? null,
                'created_by' => $userId,
            ]);

            // 7. Line Items & Stock
            foreach ($calculatedItems as $item) {
                SaleItem::create([
                    'sale_id' => $sale->id,
                    'product_id' => $item['product_id'],
                    'variant_id' => $item['variant_id'] ?? null,
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'cost_price' => $item['cost_price'],
                    'discount_value' => ($item['discount_value'] ?? 0) + ($item['automated_discount'] ?? 0),
                    'tax_amount' => $item['tax_amount'],
                    'total' => $item['total_price'],
                ]);

                // Record Discount Usage
                if (!empty($item['applied_discounts'])) {
                    foreach ($item['applied_discounts'] as $ad) {
                        \App\Models\DiscountUsage::create([
                            'tenant_id' => $tenantId,
                            'discount_id' => $ad['id'],
                            'sale_id' => $sale->id,
                            'customer_id' => $customer ? $customer->id : null,
                            'amount_saved' => $ad['amount']
                        ]);
                        \App\Models\Discount::find($ad['id'])->increment('used_count');
                    }
                }

                // Deduct Stock (existing logic)
                $stock = \App\Models\Stock::where([
                    'product_id' => $item['product_id'],
                    'variant_id' => $item['variant_id'] ?? null,
                    'warehouse_id' => $data['warehouse_id']
                ])->first();

                if ($stock) {
                    $stock->decrement('quantity', $item['quantity']);
                    \App\Models\StockMovement::create([
                        'tenant_id' => $tenantId,
                        'product_id' => $item['product_id'],
                        'variant_id' => $item['variant_id'] ?? null,
                        'warehouse_id' => $data['warehouse_id'],
                        'type' => 'sale',
                        'quantity' => -$item['quantity'],
                        'reference' => $sale->invoice_no,
                        'created_by' => $userId,
                    ]);
                }
            }

            // 8. Record Payments (existing logic)
            foreach ($data['payments'] as $payment) {
                SalePayment::create(array_merge($payment, [
                    'sale_id' => $sale->id,
                    'tenant_id' => $tenantId,
                ]));

                if ($payment['method'] === 'credit' && $customer) {
                    $customer->increment('balance', $payment['amount']);
                }
                
                if ($payment['method'] === 'loyalty' && $customer) {
                    $this->loyaltyService->redeemPoints($customer, $payment['points'] ?? 0, $sale);
                }
            }

            // 11. Point Accrual
            if ($customer) {
                $this->loyaltyService->earnPoints($customer, $sale);
            }

            return $sale;
        });
    }

    protected function generateInvoiceNo()
    {
        return 'INV-' . date('Ymd') . '-' . strtoupper(Str::random(6));
    }
}
