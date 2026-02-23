<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use App\Models\Stock;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory, BelongsToTenant;

    protected $fillable = [
        'tenant_id',
        'category_id',
        'brand_id',
        'unit_id',
        'name',
        'barcode',
        'sku',
        'description',
        'image',
        'has_variants',
        'track_stock',
        'alert_quantity',
        'status',
    ];

    protected $casts = [
        'has_variants' => 'boolean',
        'track_stock' => 'boolean',
        'status' => 'boolean',
    ];

    protected $appends = ['price', 'stock'];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function brand()
    {
        return $this->belongsTo(Brand::class);
    }

    public function unit()
    {
        return $this->belongsTo(Unit::class);
    }

    public function variants()
    {
        return $this->hasMany(ProductVariant::class);
    }

    public function prices()
    {
        return $this->hasMany(ProductPrice::class);
    }

    public function stocks()
    {
        return $this->hasMany(Stock::class);
    }

    public function getPriceAttribute()
    {
        // Simple accessor for base price if no variants
        return $this->prices()->whereNull('variant_id')->first()?->selling_price ?? 0;
    }

    public function getStockAttribute()
    {
        // Sum all stocks across warehouses
        return $this->stocks()->sum('quantity') ?: 100; // fallback to 100 if no stock records
    }
}

