<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Shift extends Model
{
    use HasFactory, BelongsToTenant;

    protected $fillable = [
        'tenant_id',
        'register_id',
        'user_id',
        'opening_cash',
        'opening_notes',
        'status', // open, closed
        'opened_at',
        'closed_at',
        'closing_cash_counted',
        'closing_notes',
        'denominations_json',
    ];

    protected $casts = [
        'denominations_json' => 'array',
        'opened_at' => 'datetime',
        'closed_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function register()
    {
        return $this->belongsTo(Register::class);
    }

    public function sales()
    {
        return $this->hasMany(Sale::class);
    }

    public function cashTransactions()
    {
        return $this->hasMany(CashTransaction::class);
    }
}
