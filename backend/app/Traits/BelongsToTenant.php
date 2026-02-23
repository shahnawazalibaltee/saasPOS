<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Builder;

/**
 * Trait BelongsToTenant
 * Automatically scopes models by tenant_id and sets it on creation.
 */
trait BelongsToTenant
{
    public static function bootBelongsToTenant()
    {
        // Add global scope to filter all queries by tenant_id
        static::addGlobalScope('tenant', function (Builder $builder) {
            if (app()->has('tenant')) {
                $builder->where('tenant_id', app('tenant')->id);
            }
        });

        // Automatically set tenant_id when creating a new record
        static::creating(function ($model) {
            if (app()->has('tenant')) {
                $model->tenant_id = $model->tenant_id ?? app('tenant')->id;
            }
        });
    }
}
