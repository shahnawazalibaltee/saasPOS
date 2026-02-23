<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class SuperAdminAuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $request->email)
                    ->where('role', 'super_admin')
                    ->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Invalid credentials.'],
            ]);
        }

        $token = $user->createToken('super-admin-token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'admin_info' => [
                'name' => $user->name,
                'email' => $user->email,
            ]
        ]);
    }

    public function dashboard()
    {
        // Mock stats for now as per schema
        return response()->json([
            'tenants_count' => \App\Models\Tenant::count(),
            'total_revenue' => \App\Models\SubscriptionInvoice::where('status', 'paid')->sum('total'),
            'active_subscriptions' => \App\Models\Subscription::where('status', 'active')->count(),
        ]);
    }
}
