<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Invoice {{ $invoice->id }}</title>
    <style>
        body { font-family: 'Helvetica', 'Arial', sans-serif; color: #333; margin: 0; padding: 40px; }
        .header { display: flex; justify-content: space-between; border-bottom: 2px solid #ff3366; padding-bottom: 20px; }
        .company-info { font-size: 14px; }
        .invoice-title { font-size: 28px; font-weight: 900; color: #ff3366; margin: 0; }
        .details-container { margin: 40px 0; display: table; width: 100%; }
        .details-column { display: table-cell; width: 50%; vertical-align: top; }
        .bill-to { font-size: 12px; font-weight: bold; text-transform: uppercase; color: #777; margin-bottom: 5px; }
        .table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        .table th { background: #f8f9fa; text-align: left; padding: 12px; font-size: 10px; text-transform: uppercase; border-bottom: 1px solid #eee; }
        .table td { padding: 12px; font-size: 14px; border-bottom: 1px solid #eee; }
        .totals { margin-top: 30px; text-align: right; }
        .total-row { font-size: 16px; font-weight: 900; color: #ff3366; padding-top: 10px; }
        .footer { margin-top: 100px; text-align: center; font-size: 10px; color: #aaa; border-top: 1px solid #eee; padding-top: 20px; }
    </style>
</head>
<body>
    <div class="header">
        <div class="company-info">
            <h1 class="invoice-title">INVOICE</h1>
            <p>#INV-SUB-{{ str_pad($invoice->id, 6, '0', STR_PAD_LEFT) }}</p>
            <p>Date: {{ $invoice->created_at->format('M d, Y') }}</p>
        </div>
        <div style="text-align: right">
            <h2 style="margin: 0;">{{ $company['name'] }}</h2>
            <p style="font-size: 12px; margin: 5px 0;">{{ $company['address'] }}</p>
            <p style="font-size: 12px;">{{ $company['email'] }}</p>
        </div>
    </div>

    <div class="details-container">
        <div class="details-column">
            <div class="bill-to">Bill To:</div>
            <strong style="font-size: 16px;">{{ $tenant->business_name }}</strong><br>
            <span style="font-size: 14px;">{{ $tenant->email }}</span><br>
            <span style="font-size: 12px;">{{ $tenant->address }}</span>
        </div>
        <div class="details-column" style="text-align: right">
            <div class="bill-to">Payment Method:</div>
            <p style="font-size: 14px; margin: 0;">Stripe Subscription</p>
            <p style="font-size: 12px; color: #28a745; font-weight: bold;">STATUS: PAID</p>
        </div>
    </div>

    <table class="table">
        <thead>
            <tr>
                <th>Description</th>
                <th>Period</th>
                <th style="text-align: right">Amount</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>
                    <strong>{{ $plan->name }} Plan Subscription</strong><br>
                    <span style="font-size: 10px; color: #777;">Full access to POS terminal and backend analytics</span>
                </td>
                <td>{{ $invoice->subscription->start_date }} - {{ $invoice->subscription->end_date }}</td>
                <td style="text-align: right">${{ number_format($invoice->amount, 2) }}</td>
            </tr>
        </tbody>
    </table>

    <div class="totals">
        <div style="font-size: 14px;">Subtotal: ${{ number_format($invoice->amount, 2) }}</div>
        <div style="font-size: 14px;">Tax (0%): ${{ number_format($invoice->tax, 2) }}</div>
        <div class="total-row">TOTAL: ${{ number_format($invoice->total, 2) }}</div>
    </div>

    <div class="footer">
        <p>Thank you for choosing {{ $company['name'] }}. We appreciate your business!</p>
        <p>This is a computer-generated invoice and does not require a signature.</p>
    </div>
</body>
</html>
