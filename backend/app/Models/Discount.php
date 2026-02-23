<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Discount extends Model
{
    use HasFactory, BelongsToTenant;

    protected $fillable = [
        'tenant_id',
        'name',
        'code',
        'type',
        'value',
        'applies_to',
        'category_id',
        'product_id',
        'min_qty',
        'min_amount',
        'buy_qty',
        'get_qty',
        'start_date',
        'end_date',
        'max_uses',
        'used_count',
        'is_active',
        'priority',
        'is_stackable',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'is_stackable' => 'boolean',
        'start_date' => 'datetime',
        'end_date' => 'datetime',
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    public function usages()
    {
        return $this->hasMany(DiscountUsage::class);
    }
}
