<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DiscountUsage extends Model
{
    use HasFactory, BelongsToTenant;

    protected $table = 'discount_usage';

    protected $fillable = [
        'tenant_id',
        'discount_id',
        'sale_id',
        'customer_id',
        'amount_saved',
    ];

    public function discount()
    {
        return $this->belongsTo(Discount::class);
    }

    public function sale()
    {
        return $this->belongsTo(Sale::class);
    }

    public function customer()
    {
        return $this->belongsTo(Customer::class);
    }
}
