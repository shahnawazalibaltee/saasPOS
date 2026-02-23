<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class RoleMiddleware
{
    public function handle(Request $request, Closure $next, ...$roles)
    {
        if (!$request->user()) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        // Check if user has any of the required roles
        // Super admin bypasses all role checks
        if ($request->user()->role === 'super_admin') {
            return $next($request);
        }

        if (!in_array($request->user()->role, $roles)) {
            return response()->json(['error' => 'Unauthorized role'], 403);
        }

        return $next($request);
    }
}
