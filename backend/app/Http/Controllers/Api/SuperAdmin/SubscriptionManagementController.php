<?php

namespace App\Http\Controllers\Api\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Subscription;
use App\Models\Tenant;
use Illuminate\Http\Request;
use Carbon\Carbon;

class SubscriptionManagementController extends Controller
{
    public function index(Request $request)
    {
        $query = Subscription::with(['tenant', 'plan']);

        if ($request->status) {
            $query->where('status', $request->status);
        }

        if ($request->expiring_in) {
            $days = intval($request->expiring_in);
            $query->where('end_date', '<=', now()->addDays($days))
                  ->where('end_date', '>', now());
        }

        return response()->json($query->paginate(20));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'tenant_id' => 'required|exists:tenants,id',
            'plan_id' => 'required|exists:plans,id',
            'type' => 'required|in:monthly,yearly',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
        ]);

        $subscription = Subscription::create($validated);
        return response()->json($subscription, 201);
    }

    public function extend(Request $request, Subscription $subscription)
    {
        $request->validate(['months' => 'required|integer|min:1']);

        $currentEndDate = Carbon::parse($subscription->end_date);
        $newEndDate = $currentEndDate->addMonths($request->months);

        $subscription->update(['end_date' => $newEndDate]);

        return response()->json([
            'message' => "Subscription extended by {$request->months} months.",
            'new_expiry' => $newEndDate->toDateTimeString()
        ]);
    }

    public function cancel(Subscription $subscription)
    {
        $subscription->update(['status' => 'cancelled', 'auto_renew' => false]);
        return response()->json(['message' => 'Subscription cancelled.']);
    }

    public function expiringSoon(Request $request)
    {
        $days = $request->days ?? 7;
        $subscriptions = Subscription::with(['tenant', 'plan'])
            ->where('end_date', '<=', now()->addDays($days))
            ->where('end_date', '>', now())
            ->where('status', 'active')
            ->get();

        return response()->json($subscriptions);
    }
}
