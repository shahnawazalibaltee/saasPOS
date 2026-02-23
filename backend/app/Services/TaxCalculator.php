<?php

namespace App\Services;

class TaxCalculator
{
    /**
     * Calculate tax for an item.
     * 
     * @param float $price The unit price
     * @param float $rate The tax rate (e.g., 16 for 16%)
     * @param string $mode 'inclusive' or 'exclusive'
     * @param int $quantity
     * @return array [tax_amount, net_price, total_price]
     */
    public function calculate(float $price, float $rate, string $mode = 'exclusive', int $quantity = 1): array
    {
        $taxAmount = 0;
        $netPrice = 0;
        $totalPrice = 0;

        if ($mode === 'inclusive') {
            // Price already includes tax
            // tax_amount = total_price - (total_price / (1 + rate/100))
            $totalPrice = $price * $quantity;
            $taxAmount = $totalPrice - ($totalPrice / (1 + $rate / 100));
            $netPrice = $totalPrice - $taxAmount;
        } else {
            // Tax added on top of price
            // tax_amount = (price * quantity) * (rate / 100)
            $netPrice = $price * $quantity;
            $taxAmount = $netPrice * ($rate / 100);
            $totalPrice = $netPrice + $taxAmount;
        }

        return [
            'tax_amount' => round($taxAmount, 2),
            'net_price' => round($netPrice, 2),
            'total_price' => round($totalPrice, 2),
            'tax_rate' => $rate,
        ];
    }

    /**
     * Generate a tax breakdown for a sale.
     */
    public function getBreakdown(array $items): array
    {
        $breakdown = [];

        foreach ($items as $item) {
            $rate = $item['tax_rate'];
            if (!isset($breakdown[$rate])) {
                $breakdown[$rate] = [
                    'rate' => $rate,
                    'net_amount' => 0,
                    'tax_amount' => 0,
                ];
            }

            $breakdown[$rate]['net_amount'] += $item['net_price'];
            $breakdown[$rate]['tax_amount'] += $item['tax_amount'];
        }

        return array_values($breakdown);
    }
}
