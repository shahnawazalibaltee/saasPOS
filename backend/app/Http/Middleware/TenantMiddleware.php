<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use App\Models\Tenant;
use App\Models\Device;

class TenantMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        $tenant = null;

        // 1. Identify tenant from authenticated user
        if ($request->user()) {
            if ($request->user()->role === 'super_admin') {
                // For super admins, we default to the first tenant if they are accessing tenant-specific APIs
                $tenant = Tenant::first();
                if ($tenant) {
                    app()->instance('tenant', $tenant);
                }
                return $next($request);
            }
            $tenant = $request->user()->tenant;
        } 
        // 2. Or from X-Device-Token header (for offline dev/apps)
        elseif ($request->header('X-Device-Token')) {
            $device = Device::where('device_token', $request->header('X-Device-Token'))->first();
            if ($device) {
                $tenant = $device->tenant;
            }
        }

        if (!$tenant) {
            return response()->json(['error' => 'Tenant not identified'], 403);
        }

        // Set the global tenant instance
        app()->instance('tenant', $tenant);

        return $next($request);
    }
}
