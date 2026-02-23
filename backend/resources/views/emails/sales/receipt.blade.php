@component('mail::message')
# Your Receipt from {{ app('tenant')->name }}

Hi {{ $sale->customer->name ?? 'Valued Customer' }},

Thank you for your purchase! Here is your receipt summary for invoice **#{{ $sale->invoice_no }}**.

@component('mail::table')
| Item | Qty | Total |
| :--- | :--: | ---: |
@foreach($sale->items as $item)
| {{ $item->product->name }} | {{ $item->quantity }} | {{ $item->total }} |
@endforeach
@endcomponent

**Subtotal:** {{ $sale->subtotal }}
**Tax:** {{ $sale->tax_amount }}
**Discount:** -{{ $sale->discount_amount }}
**Grand Total: {{ $sale->grand_total }}**

You can view your full digital receipt [here]({{ url('/receipt/' . $sale->invoice_no) }}).

Thanks,<br>
{{ app('tenant')->name }}
@endcomponent
