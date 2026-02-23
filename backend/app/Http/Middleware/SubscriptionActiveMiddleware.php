<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Carbon\Carbon;

class SubscriptionActiveMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        // Super admins bypass subscription checks
        if ($request->user() && $request->user()->role === 'super_admin') {
            return $next($request);
        }

        if (!app()->has('tenant')) {
            return $next($request);
        }

        $tenant = app('tenant');
        $subscription = $tenant->subscriptions()
            ->whereIn('status', ['active', 'grace_period'])
            ->orderBy('end_date', 'desc')
            ->first();

        if (!$subscription) {
            return response()->json([
                'error' => 'no_active_subscription',
                'message' => 'Please subscribe to continue using the service.'
            ], 403);
        }

        $expiryDate = Carbon::parse($subscription->end_date);
        $graceExpiryDate = $expiryDate->copy()->addDays(3);

        if (Carbon::now()->isAfter($graceExpiryDate)) {
            return response()->json([
                'error' => 'subscription_expired',
                'expired_at' => $expiryDate->toDateTimeString(),
                'renew_url' => config('app.url') . '/billing'
            ], 403);
        }

        return $next($request);
    }
}
