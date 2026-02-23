<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Tenant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class TenantAuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
            'device_id' => 'string|nullable',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Invalid credentials.'],
            ]);
        }

        $token = $user->createToken('tenant-auth-token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => $user,
            'tenant' => $user->tenant,
            'permissions' => method_exists($user, 'getPermissionNames') ? $user->getPermissionNames() : [],
            'settings' => $user->tenant ? $user->tenant->settings()->first() : null,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Logged out successfully']);
    }

    public function me(Request $request)
    {
        return response()->json($request->user()->load('tenant'));
    }

    public function loginWithPin(Request $request)
    {
        $request->validate([
            'cashier_id' => 'required|exists:users,id',
            'pin_code' => 'required|string|size:4',
        ]);

        $user = User::find($request->cashier_id);

        if (!$user || $user->pin_code !== $request->pin_code) {
            return response()->json(['message' => 'Invalid PIN'], 401);
        }

        $token = $user->createToken('cashier-pin-token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => $user,
        ]);
    }
}
