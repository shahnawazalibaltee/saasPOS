<?php

namespace App\Http\Controllers\Api\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Plan;
use Illuminate\Http\Request;

class PlanController extends Controller
{
    public function index()
    {
        return response()->json(Plan::all());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string',
            'description' => 'nullable|string',
            'price_monthly' => 'required|numeric',
            'price_yearly' => 'required|numeric',
            'max_users' => 'required|integer',
            'max_products' => 'required|integer',
            'max_warehouses' => 'required|integer',
            'features_json' => 'nullable|array',
            'is_active' => 'boolean',
            'trial_days' => 'required|integer',
        ]);

        $plan = Plan::create($validated);
        return response()->json($plan, 201);
    }

    public function update(Request $request, Plan $plan)
    {
        $validated = $request->validate([
            'name' => 'string',
            'description' => 'nullable|string',
            'price_monthly' => 'numeric',
            'price_yearly' => 'numeric',
            'max_users' => 'integer',
            'max_products' => 'integer',
            'max_warehouses' => 'integer',
            'features_json' => 'nullable|array',
            'is_active' => 'boolean',
            'trial_days' => 'integer',
        ]);

        $plan->update($validated);
        return response()->json($plan);
    }

    public function destroy(Plan $plan)
    {
        // Check if there are active subscriptions before deleting
        if (\App\Models\Subscription::where('plan_id', $plan->id)->exists()) {
            return response()->json(['message' => 'Cannot delete plan with active subscriptions.'], 422);
        }
        $plan->delete();
        return response()->json(['message' => 'Plan deleted successfully.']);
    }
}
