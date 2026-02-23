<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class Device extends Model
{
    use BelongsToTenant;

    protected $fillable = [
        'tenant_id', 'device_name', 'device_uuid', 'device_token', 
        'platform', 'last_sync_at', 'is_active', 'registered_at'
    ];

    protected $casts = [
        'last_sync_at' => 'datetime',
        'registered_at' => 'datetime',
        'is_active' => 'boolean',
    ];
}
