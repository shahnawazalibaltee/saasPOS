<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use Illuminate\Http\Request;

class BrandController extends Controller
{
    public function index()
    {
        $tenantId = app('tenant')->id;
        return response()->json(Brand::where('tenant_id', $tenantId)->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'image' => 'nullable|string',
            'status' => 'boolean',
        ]);

        $brand = Brand::create(array_merge($validated, [
            'tenant_id' => app('tenant')->id
        ]));
        return response()->json($brand, 201);
    }
}
