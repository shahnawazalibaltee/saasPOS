<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\CustomerTransaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CustomerController extends Controller
{
    public function index(Request $request)
    {
        $query = Customer::with('group');

        if ($request->has('search')) {
            $s = $request->search;
            $query->where(function($q) use ($s) {
                $q->where('name', 'like', "%$s%")
                  ->orWhere('phone', 'like', "%$s%")
                  ->orWhere('email', 'like', "%$s%");
            });
        }

        if ($request->has('group_id')) {
            $query->where('customer_group_id', $request->group_id);
        }

        return response()->json($query->latest()->paginate(20));
    }

    public function show(Customer $customer)
    {
        $customer->load(['group', 'loyaltyTransactions' => function($q) {
            $q->latest()->limit(10);
        }]);

        $stats = [
            'total_spent' => DB::table('sales')->where('customer_id', $customer->id)->sum('grand_total'),
            'total_purchases' => DB::table('sales')->where('customer_id', $customer->id)->count(),
        ];

        return response()->json([
            'customer' => $customer,
            'stats' => $stats
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'nullable|email',
            'phone' => 'nullable|string',
            'address' => 'nullable|string',
            'customer_group_id' => 'nullable|exists:customer_groups,id',
        ]);

        $customer = Customer::create(array_merge($validated, [
            'tenant_id' => app('tenant')->id,
            'status' => 'active',
            'loyalty_points' => 0,
            'balance' => 0,
        ]));

        return response()->json($customer, 201);
    }

    public function addPayment(Request $request, Customer $customer)
    {
        $validated = $request->validate([
            'amount' => 'required|numeric|min:0.01',
            'method' => 'required|string',
            'reference' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        return DB::transaction(function () use ($validated, $customer) {
            $transaction = CustomerTransaction::create([
                'tenant_id' => $customer->tenant_id,
                'customer_id' => $customer->id,
                'type' => 'payment',
                'amount' => $validated['amount'],
                'method' => $validated['method'],
                'reference' => $validated['reference'],
                'notes' => $validated['notes'],
            ]);

            $customer->decrement('balance', $validated['amount']);

            return response()->json($transaction, 201);
        });
    }

    public function statement(Customer $customer)
    {
        $transactions = CustomerTransaction::where('customer_id', $customer->id)
            ->latest()
            ->get();
            
        return response()->json($transactions);
    }
}
