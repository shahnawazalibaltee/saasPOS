<?php

namespace App\Services;

use App\Models\Sale;

class InvoiceService
{
    /**
     * Generate HTML for Thermal Receipt (80mm).
     */
    public function generateThermalHTML(Sale $sale): string
    {
        $sale->load(['items.product', 'items.variant', 'customer']);
        
        $html = "
        <div style='width: 80mm; font-family: monospace; font-size: 10px; color: black; background: white;'>
            <center>
                <h3>" . strtoupper(app('tenant')->name) . "</h3>
                <p>REC# {$sale->invoice_no}<br>DATE: {$sale->sale_date}</p>
            </center>
            <hr style='border: 0.5px dashed #000'>
            <table style='width: 100%'>";
        
        foreach ($sale->items as $item) {
            $name = $item->product->name . ($item->variant ? " ({$item->variant->name})" : "");
            $html .= "
            <tr>
                <td colspan='2'>{$name}</td>
            </tr>
            <tr>
                <td>{$item->quantity} x {$item->unit_price}</td>
                <td align='right'>{$item->total}</td>
            </tr>";
        }

        $html .= "
            </table>
            <hr style='border: 0.5px dashed #000'>
            <table style='width: 100%'>
                <tr><td>SUBTOTAL</td><td align='right'>{$sale->subtotal}</td></tr>
                <tr><td>TAX</td><td align='right'>{$sale->tax_amount}</td></tr>
                <tr><td>DISCOUNT</td><td align='right'>-{$sale->discount_amount}</td></tr>
                <tr><td style='font-weight: bold'>TOTAL</td><td align='right' style='font-weight: bold'>{$sale->grand_total}</td></tr>
            </table>
            <center><p>THANK YOU FOR SHOPPING!</p></center>
        </div>";

        return $html;
    }
}
