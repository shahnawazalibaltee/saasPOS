<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Purchase extends Model
{
    use HasFactory, BelongsToTenant, SoftDeletes;

    protected $fillable = [
        'tenant_id',
        'supplier_id',
        'warehouse_id',
        'reference_no',
        'purchase_date',
        'status', // ordered, partial, received, cancelled
        'payment_status', // unpaid, partial, paid
        'total_qty',
        'subtotal',
        'tax_amount',
        'discount_amount',
        'shipping_amount',
        'grand_total',
        'paid_amount',
        'notes',
        'expected_delivery_date',
        'created_by',
    ];

    public function supplier()
    {
        return $this->belongsTo(Supplier::class);
    }

    public function warehouse()
    {
        return $this->belongsTo(Warehouse::class);
    }

    public function items()
    {
        return $this->hasMany(PurchaseItem.class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
