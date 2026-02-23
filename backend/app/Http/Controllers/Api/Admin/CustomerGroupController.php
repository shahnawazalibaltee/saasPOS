<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\CustomerGroup;
use Illuminate\Http\Request;

class CustomerGroupController extends Controller
{
    public function index()
    {
        return response()->json(CustomerGroup::all());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'discount_type' => 'required|in:percent,fixed',
            'discount_value' => 'required|numeric|min:0',
        ]);

        $group = CustomerGroup::create(array_merge($validated, [
            'tenant_id' => app('tenant')->id
        ]));

        return response()->json($group, 201);
    }

    public function update(Request $request, CustomerGroup $group)
    {
        $validated = $request->validate([
            'name' => 'string|max:255',
            'discount_type' => 'in:percent,fixed',
            'discount_value' => 'numeric|min:0',
        ]);

        $group->update($validated);
        return response()->json($group);
    }

    public function destroy(CustomerGroup $group)
    {
        $group->delete();
        return response()->json(null, 204);
    }
}
