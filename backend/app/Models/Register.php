<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Register extends Model
{
    use HasFactory, BelongsToTenant;

    protected $fillable = [
        'tenant_id',
        'name',
        'warehouse_id',
        'status', // open, closed
    ];

    public function warehouse()
    {
        return $this->belongsTo(Warehouse::class);
    }

    public function shifts()
    {
        return $this->hasMany(Shift::class);
    }

    public function currentShift()
    {
        return $this->hasOne(Shift::class)->where('status', 'open');
    }
}
