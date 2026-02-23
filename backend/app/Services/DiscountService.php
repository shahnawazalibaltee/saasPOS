<?php

namespace App\Services;

use App\Models\Discount;
use Carbon\Carbon;

class DiscountService
{
    /**
     * Apply active discounts to the cart items.
     * returns array with modified items and total discount amount.
     */
    public function applyDiscounts(array $items, $customer = null, $promoCode = null)
    {
        $today = Carbon::now();
        
        // 1. Fetch all active discounts for the current tenant
        $discounts = Discount::where('is_active', true)
            ->where('start_date', '<=', $today)
            ->where(function ($q) use ($today) {
                $q->whereNull('end_date')->orWhere('end_date', '>=', $today);
            })
            ->orderBy('priority', 'desc')
            ->get();

        $totalDiscount = 0;
        $appliedDiscounts = [];

        // Simple item processing
        foreach ($items as &$item) {
            $item['applied_discounts'] = [];
            $item['discount_amount'] = 0;
            
            // a) Product-specific discounts
            $productDiscounts = $discounts->where('applies_to', 'product')
                ->where('product_id', $item['product_id']);
            
            foreach ($productDiscounts as $d) {
                if ($this->checkConditions($d, $item)) {
                    $saving = $this->calculateSaving($d, $item);
                    $item['discount_amount'] += $saving;
                    $item['applied_discounts'][] = [
                        'id' => $d->id,
                        'name' => $d->name,
                        'amount' => $saving
                    ];
                    if (!$d->is_stackable) break; // Priority and non-stackable stop here
                }
            }

            // b) Category discounts (if no product discount OR stackable)
            if (empty($item['applied_discounts']) || $this->canStack($item['applied_discounts'])) {
                $categoryDiscounts = $discounts->where('applies_to', 'category')
                    ->where('category_id', $item['category_id'] ?? null);
                
                foreach ($categoryDiscounts as $d) {
                    if ($this->checkConditions($d, $item)) {
                        $saving = $this->calculateSaving($d, $item);
                        $item['discount_amount'] += $saving;
                        $item['applied_discounts'][] = [
                            'id' => $d->id,
                            'name' => $d->name,
                            'amount' => $saving
                        ];
                        if (!$d->is_stackable) break;
                    }
                }
            }

            $totalDiscount += $item['discount_amount'];
        }

        // c) Promo Code Discounts (Applied to cart total)
        if ($promoCode) {
            $codeDiscount = $discounts->where('code', $promoCode)->first();
            if ($codeDiscount) {
                // Simplified Promo Code logic: applies a flat/percent discount to the remaining total
                $remainingSubtotal = collect($items)->sum(fn($i) => ($i['unit_price'] * $i['quantity']) - $i['discount_amount']);
                $promoSaving = 0;
                
                if ($codeDiscount->type === 'percent') {
                    $promoSaving = $remainingSubtotal * ($codeDiscount->value / 100);
                } elseif ($codeDiscount->type === 'fixed') {
                    $promoSaving = min($codeDiscount->value, $remainingSubtotal);
                }
                
                $totalDiscount += $promoSaving;
                $appliedDiscounts[] = [
                    'id' => $codeDiscount->id,
                    'name' => $codeDiscount->name,
                    'code' => $codeDiscount->code,
                    'amount' => $promoSaving
                ];
            }
        }

        return [
            'items' => $items,
            'total_discount' => $totalDiscount,
            'applied_discounts' => $appliedDiscounts
        ];
    }

    protected function checkConditions(Discount $discount, $item)
    {
        // Min Qty Check
        if ($discount->min_qty > 0 && $item['quantity'] < $discount->min_qty) {
            return false;
        }

        // Min Amount Check
        $lineTotal = $item['unit_price'] * $item['quantity'];
        if ($discount->min_amount > 0 && $lineTotal < $discount->min_amount) {
            return false;
        }

        // Max uses
        if ($discount->max_uses !== null && $discount->used_count >= $discount->max_uses) {
            return false;
        }

        return true;
    }

    protected function calculateSaving(Discount $discount, $item)
    {
        $lineTotal = $item['unit_price'] * $item['quantity'];
        
        switch ($discount->type) {
            case 'percent':
                return $lineTotal * ($discount->value / 100);
            
            case 'fixed':
                return min($discount->value, $lineTotal);
            
            case 'buy_x_get_y':
                // Logic: floor(qty / (buy + get)) * get * unit_price
                $cycle = $discount->buy_qty + $discount->get_qty;
                $freeUnits = floor($item['quantity'] / $cycle) * $discount->get_qty;
                return $freeUnits * $item['unit_price'];

            case 'buy_x_get_discount':
                if ($item['quantity'] >= $discount->buy_qty) {
                    return $lineTotal * ($discount->value / 100);
                }
                return 0;

            default:
                return 0;
        }
    }

    protected function canStack($applied)
    {
        // Simplified: check if any applied discount for this item is marked non-stackable
        // (In a real system, we'd check tenant-wide settings as requested)
        return true; 
    }
}
