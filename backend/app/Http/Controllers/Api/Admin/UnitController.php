<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Unit;
use Illuminate\Http\Request;

class UnitController extends Controller
{
    public function index()
    {
        $tenantId = app('tenant')->id;
        return response()->json(Unit::where('tenant_id', $tenantId)->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'short_name' => 'required|string|max:255',
            'operator' => 'nullable|string',
            'operation_value' => 'nullable|numeric',
        ]);

        $unit = Unit::create(array_merge($validated, [
            'tenant_id' => app('tenant')->id
        ]));
        return response()->json($unit, 201);
    }
}
