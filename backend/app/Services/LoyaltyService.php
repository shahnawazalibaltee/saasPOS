<?php

namespace App\Services;

use App\Models\Customer;
use App\Models\LoyaltyTransaction;
use App\Models\Sale;

class LoyaltyService
{
    /**
     * Calculate points earned for a sale total.
     * Config: 1 point per $10 spent (example).
     */
    public function calculateEarnedPoints(float $total): int
    {
        return floor($total / 10);
    }

    /**
     * Convert points to monetary value.
     * Config: 100 points = $1 (example).
     */
    public function convertPointsToValue(int $points): float
    {
        return round($points / 100, 2);
    }

    /**
     * Earn points for a customer based on a sale.
     */
    public function earnPoints(Customer $customer, Sale $sale)
    {
        $points = $this->calculateEarnedPoints($sale->grand_total);
        if ($points <= 0) return;

        $customer->increment('loyalty_points', $points);

        LoyaltyTransaction::create([
            'tenant_id' => $customer->tenant_id,
            'customer_id' => $customer->id,
            'sale_id' => $sale->id,
            'type' => 'earn',
            'points' => $points,
        ]);
    }

    /**
     * Redeem points as payment for a sale.
     */
    public function redeemPoints(Customer $customer, int $points, Sale $sale = null)
    {
        if ($customer->loyalty_points < $points) {
            throw new \Exception('Insufficient loyalty points.');
        }

        $value = $this->convertPointsToValue($points);
        $customer->decrement('loyalty_points', $points);

        LoyaltyTransaction::create([
            'tenant_id' => $customer->tenant_id,
            'customer_id' => $customer->id,
            'sale_id' => $sale ? $sale->id : null,
            'type' => 'redeem',
            'points' => -$points,
            'equivalent_amount' => $value,
        ]);

        return $value;
    }
}
