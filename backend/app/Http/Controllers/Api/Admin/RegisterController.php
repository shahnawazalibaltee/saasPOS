<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Register;
use App\Models\Shift;
use Illuminate\Http\Request;

class RegisterController extends Controller
{
    public function index()
    {
        $query = Register::with('warehouse');
        
        // Super admins should see all registers to facilitate setup/demo
        if (auth()->user() && auth()->user()->role === 'super_admin') {
            $query->withoutGlobalScopes();
        }

        $registers = $query->get();
        return response()->json($registers);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'warehouse_id' => 'required|exists:warehouses,id',
        ]);

        $register = Register::create([
            'tenant_id' => app('tenant')->id,
            'name' => $validated['name'],
            'warehouse_id' => $validated['warehouse_id'],
            'status' => 'closed',
        ]);

        return response()->json($register, 201);
    }

    public function show($id)
    {
        $register = Register::with(['warehouse', 'currentShift.user'])->findOrFail($id);
        return response()->json($register);
    }

    public function update(Request $request, $id)
    {
        $register = Register::findOrFail($id);
        $validated = $request->validate([
            'name' => 'string|max:255',
            'warehouse_id' => 'exists:warehouses,id',
            'status' => 'in:open,closed',
        ]);

        $register->update($validated);
        return response()->json($register);
    }

    public function destroy($id)
    {
        $register = Register::findOrFail($id);
        $register->delete();
        return response()->json(null, 204);
    }

    public function activityLog($id)
    {
        $shifts = Shift::where('register_id', $id)
            ->with('user')
            ->orderBy('opened_at', 'desc')
            ->paginate(20);
            
        return response()->json($shifts);
    }
}
