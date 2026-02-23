<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Warehouse;
use Illuminate\Http\Request;

class WarehouseController extends Controller
{
    public function index()
    {
        $warehouses = Warehouse::all();
        return response()->json($warehouses);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'location' => 'required|string|max:255',
            'phone' => 'nullable|string|max:20',
        ]);

        $warehouse = Warehouse::create(array_merge($validated, [
            'tenant_id' => app('tenant')->id,
            'status' => true
        ]));

        return response()->json($warehouse, 201);
    }

    public function show($id)
    {
        return response()->json(Warehouse::findOrFail($id));
    }

    public function update(Request $request, $id)
    {
        $warehouse = Warehouse::findOrFail($id);
        $validated = $request->validate([
            'name' => 'string|max:255',
            'location' => 'string|max:255',
            'phone' => 'nullable|string|max:20',
            'status' => 'boolean'
        ]);

        $warehouse->update($validated);
        return response()->json($warehouse);
    }

    public function destroy($id)
    {
        $warehouse = Warehouse::findOrFail($id);
        $warehouse->delete();
        return response()->json(null, 204);
    }
}
