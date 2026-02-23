<?php

namespace App\Http\Controllers\Api\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use App\Models\User;
use App\Models\Plan;
use App\Models\Subscription;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class TenantManagementController extends Controller
{
    public function index(Request $request)
    {
        $query = Tenant::with(['subscriptions' => function($q) {
            $q->with('plan')->latest()->limit(1);
        }]);

        if ($request->status) {
            $query->where('status', $request->status);
        }

        if ($request->search) {
            $query->where('business_name', 'like', "%{$request->search}%")
                  ->orWhere('email', 'like', "%{$request->search}%");
        }

        return response()->json($query->paginate(20));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'business_name' => 'required|string',
            'email' => 'required|email|unique:tenants,email',
            'plan_id' => 'required|exists:plans,id',
            'password' => 'required|string|min:8',
        ]);

        return DB::transaction(function () use ($validated) {
            $tenant = Tenant::create([
                'business_name' => $validated['business_name'],
                'email' => $validated['email'],
                'status' => 'active',
            ]);

            $plan = Plan::find($validated['plan_id']);

            // Create subscription
            Subscription::create([
                'tenant_id' => $tenant->id,
                'plan_id' => $plan->id,
                'type' => 'monthly',
                'start_date' => now(),
                'end_date' => now()->addDays($plan->trial_days ?? 14),
                'status' => 'active',
            ]);

            // Create admin user for tenant
            User::create([
                'tenant_id' => $tenant->id,
                'name' => 'Administrator',
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'role' => 'admin',
                'is_active' => true,
            ]);

            // TODO: Send Welcome Email

            return response()->json($tenant, 201);
        });
    }

    public function show(Tenant $tenant)
    {
        return response()->json($tenant->load(['subscriptions.plan', 'users']));
    }

    public function update(Request $request, Tenant $tenant)
    {
        $validated = $request->validate([
            'business_name' => 'string',
            'email' => 'email|unique:tenants,email,' . $tenant->id,
            'phone' => 'nullable|string',
            'status' => 'in:active,suspended,expired',
        ]);

        $tenant->update($validated);
        return response()->json($tenant);
    }

    public function suspend(Tenant $tenant)
    {
        $tenant->update(['status' => 'suspended']);
        return response()->json(['message' => 'Tenant suspended.']);
    }

    public function activate(Tenant $tenant)
    {
        $tenant->update(['status' => 'active']);
        return response()->json(['message' => 'Tenant activated.']);
    }

    public function resetPassword(Request $request, Tenant $tenant)
    {
        $admin = $tenant->users()->where('role', 'admin')->first();
        if (!$admin) {
            return response()->json(['message' => 'Admin user not found for this tenant.'], 404);
        }

        $newPassword = Str::random(12);
        $admin->update(['password' => Hash::make($newPassword)]);

        // TODO: Send password reset email with $newPassword

        return response()->json(['message' => 'Password reset successful.', 'new_password' => $newPassword]);
    }

    public function destroy(Tenant $tenant)
    {
        // CAUTION: This will delete everything related to the tenant due to cascade deletes
        $tenant->delete();
        return response()->json(['message' => 'Tenant and all related data deleted.']);
    }
}
