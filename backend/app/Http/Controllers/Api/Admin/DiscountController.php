<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Discount;
use App\Models\DiscountUsage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DiscountController extends Controller
{
    public function index()
    {
        return response()->json(Discount::with(['category', 'product'])->paginate(20));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|unique:discounts,code',
            'type' => 'required|in:percent,fixed,buy_x_get_y,buy_x_get_discount,free_shipping',
            'value' => 'required|numeric|min:0',
            'applies_to' => 'required|in:all,category,product',
            'category_id' => 'nullable|exists:categories,id',
            'product_id' => 'nullable|exists:products,id',
            'min_qty' => 'integer|min:0',
            'min_amount' => 'numeric|min:0',
            'buy_qty' => 'nullable|integer',
            'get_qty' => 'nullable|integer',
            'start_date' => 'required|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'max_uses' => 'nullable|integer',
            'priority' => 'integer',
            'is_stackable' => 'boolean',
        ]);

        $discount = Discount::create(array_merge($validated, [
            'tenant_id' => app('tenant')->id
        ]));

        return response()->json($discount, 201);
    }

    public function update(Request $request, Discount $discount)
    {
        $validated = $request->validate([
            'name' => 'string|max:255',
            'is_active' => 'boolean',
            'end_date' => 'nullable|date',
            'priority' => 'integer',
        ]);

        $discount->update($validated);
        return response()->json($discount);
    }

    public function toggle(Discount $discount)
    {
        $discount->update(['is_active' => !$discount->is_active]);
        return response()->json(['status' => 'success', 'is_active' => $discount->is_active]);
    }

    public function usage(Discount $discount)
    {
        $usages = DiscountUsage::where('discount_id', $discount->id)
            ->with(['sale', 'customer'])
            ->latest()
            ->paginate(20);

        return response()->json($usages);
    }

    public function analytics()
    {
        $stats = DiscountUsage::select('discount_id', 
                DB::raw('count(*) as total_uses'), 
                DB::raw('sum(amount_saved) as total_savings'))
            ->groupBy('discount_id')
            ->with('discount:id,name,type')
            ->get();

        return response()->json($stats);
    }
}
