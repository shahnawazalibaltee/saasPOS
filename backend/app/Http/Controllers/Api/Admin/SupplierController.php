<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Supplier;
use App\Models\SupplierPayment;
use App\Models\Purchase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SupplierController extends Controller
{
    public function index()
    {
        return response()->json(Supplier::paginate(20));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'contact_person' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'tax_number' => 'nullable|string|max:50',
            'opening_balance' => 'numeric',
        ]);

        $validated['current_balance'] = $validated['opening_balance'] ?? 0;
        
        $supplier = Supplier::create($validated);
        return response()->json($supplier, 201);
    }

    public function show(Supplier $supplier)
    {
        return response()->json($supplier);
    }

    public function update(Request $request, Supplier $supplier)
    {
        $validated = $request->validate([
            'name' => 'string|max:255',
            'contact_person' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'tax_number' => 'nullable|string|max:50',
            'status' => 'boolean',
        ]);

        $supplier->update($validated);
        return response()->json($supplier);
    }

    public function destroy(Supplier $supplier)
    {
        if ($supplier->purchases()->exists()) {
            return response()->json(['message' => 'Cannot delete supplier with purchase history.'], 422);
        }
        $supplier->delete();
        return response()->json(['message' => 'Supplier deleted successfully.']);
    }

    public function ledger(Supplier $supplier)
    {
        $purchases = Purchase::where('supplier_id', $supplier->id)
            ->select('purchase_date as date', DB::raw("'purchase' as type"), 'reference_no as reference', 'grand_total as debit', DB::raw("0 as credit"), 'created_at')
            ->get();

        $payments = SupplierPayment::where('supplier_id', $supplier->id)
            ->select('payment_date as date', DB::raw("'payment' as type"), 'reference_number as reference', DB::raw("0 as debit"), 'amount as credit', 'created_at')
            ->get();

        $ledger = $purchases->concat($payments)->sortBy('created_at')->values();

        $balance = $supplier->opening_balance;
        $ledgerWithBalance = $ledger->map(function ($item) use (&$balance) {
            $balance = $balance + $item->debit - $item->credit;
            $item->balance = $balance;
            return $item;
        });

        return response()->json([
            'supplier' => $supplier,
            'opening_balance' => $supplier->opening_balance,
            'current_balance' => $balance,
            'ledger' => $ledgerWithBalance
        ]);
    }

    public function recordPayment(Request $request, Supplier $supplier)
    {
        $validated = $request->validate([
            'amount' => 'required|numeric|min:0.01',
            'payment_method' => 'required|string',
            'payment_date' => 'required|date',
            'reference_number' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        return DB::transaction(function () use ($validated, $supplier, $request) {
            $payment = SupplierPayment::create(array_merge($validated, [
                'tenant_id' => $supplier->tenant_id,
                'supplier_id' => $supplier->id,
                'created_by' => $request->user()->id,
            ]));

            $supplier->decrement('current_balance', $validated['amount']);

            return response()->json($payment, 201);
        });
    }
}
