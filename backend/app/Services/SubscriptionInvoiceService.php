<?php

namespace App\Services;

use App\Models\SubscriptionInvoice;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Storage;

class SubscriptionInvoiceService
{
    /**
     * Generate PDF for a subscription invoice
     */
    public function generatePdf(SubscriptionInvoice $invoice)
    {
        $data = [
            'invoice' => $invoice,
            'tenant' => $invoice->subscription->tenant,
            'plan' => $invoice->subscription->plan,
            'company' => [
                'name' => config('app.name', 'SaaS POS System'),
                'address' => '123 Cloud Avenue, Innovation City, 90210',
                'phone' => '+1 (555) 000-PLAN',
                'email' => 'billing@pos-saas.com',
                'logo' => public_path('assets/logo_dark.png'),
            ]
        ];

        $pdf = Pdf::loadView('emails.invoices.subscription', $data);

        $filename = 'invoices/sub_' . $invoice->id . '_' . time() . '.pdf';
        Storage::disk('public')->put($filename, $pdf->output());

        return [
            'pdf' => $pdf,
            'url' => Storage::url($filename),
            'path' => $filename
        ];
    }

    /**
     * Get or create invoice record and generate PDF
     */
    public function createAndGenerate($subscription, $amount, $tax = 0)
    {
        $invoice = SubscriptionInvoice::create([
            'subscription_id' => $subscription->id,
            'amount' => $amount,
            'tax' => $tax,
            'total' => $amount + $tax,
            'status' => 'paid',
            'due_date' => now(),
            'paid_at' => now(),
        ]);

        return $this->generatePdf($invoice);
    }
}
