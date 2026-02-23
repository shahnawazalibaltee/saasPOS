<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Plan extends Model
{
    protected $fillable = [
        'name', 'price_monthly', 'price_yearly', 'max_users', 
        'max_products', 'max_warehouses', 'features_json', 
        'is_active', 'trial_days'
    ];

    protected $casts = [
        'features_json' => 'array',
        'is_active' => 'boolean',
    ];
}
