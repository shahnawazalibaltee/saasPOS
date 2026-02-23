<?php

namespace App\Http\Controllers\Api\Pos;

use App\Http\Controllers\Controller;
use App\Models\Shift;
use App\Models\Register;
use App\Models\Sale;
use App\Models\SalePayment;
use App\Models\CashTransaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ShiftController extends Controller
{
    public function open(Request $request)
    {
        $validated = $request->validate([
            'register_id' => 'required|exists:registers,id',
            'opening_cash' => 'required|numeric|min:0',
            'notes' => 'nullable|string',
        ]);

        // Validate no other open shift for this register
        $existing = Shift::where('register_id', $validated['register_id'])
            ->where('status', 'open')
            ->first();

        if ($existing) {
            return response()->json(['message' => 'This register already has an open shift.'], 422);
        }

        $shift = Shift::create([
            'tenant_id' => app('tenant')->id,
            'user_id' => $request->user()->id,
            'register_id' => $validated['register_id'],
            'opening_cash' => $validated['opening_cash'],
            'status' => 'open',
            'opened_at' => now(),
            'opening_notes' => $validated['notes'],
        ]);

        // Update register status
        Register::where('id', $validated['register_id'])->update(['status' => 'open']);

        return response()->json($shift, 201);
    }

    public function current(Request $request)
    {
        $shift = Shift::where('user_id', $request->user()->id)
            ->where('status', 'open')
            ->with(['register', 'user'])
            ->first();

        if (!$shift) {
            return response()->json(['message' => 'No active shift found.'], 404);
        }

        // Live stats
        $salesStats = Sale::where('shift_id', $shift->id)
            ->where('status', 'completed')
            ->select(
                DB::raw('COUNT(*) as sales_count'),
                DB::raw('SUM(grand_total) as total_sales')
            )->first();


        $paymentStats = SalePayment::whereIn('sale_id', function($query) use ($shift) {
            $query->select('id')->from('sales')->where('shift_id', $shift->id)->where('status', 'completed');
        })->select('method', DB::raw('SUM(amount) as total'))
          ->groupBy('method')
          ->get()
          ->pluck('total', 'method');

        $cashMoves = CashTransaction::where('shift_id', $shift->id)
            ->select('type', DB::raw('SUM(amount) as total'))
            ->groupBy('type')
            ->get()
            ->pluck('total', 'type');

        $cash_in = $cashMoves->get('cash_in', 0);
        $cash_out = $cashMoves->get('cash_out', 0);
        $cash_sales = $paymentStats->get('cash', 0);
        
        $expected_cash = $shift->opening_cash + $cash_sales + $cash_in - $cash_out;

        return response()->json([
            'shift' => $shift,
            'stats' => [
                'sales_count' => $salesStats->sales_count ?? 0,
                'total_sales' => $salesStats->total_sales ?? 0,
                'cash_sales' => $cash_sales,
                'card_sales' => $paymentStats->get('card', 0),
                'mobile_sales' => $paymentStats->get('mobile_money', 0),
                'cash_in' => $cash_in,
                'cash_out' => $cash_out,
                'expected_cash_in_drawer' => $expected_cash,
                'opening_cash' => $shift->opening_cash,
                'current_time' => now()
            ]
        ]);
    }

    public function close(Request $request)
    {
        $shift = Shift::where('user_id', $request->user()->id)
            ->where('status', 'open')
            ->firstOrFail();

        $validated = $request->validate([
            'closing_cash_counted' => 'required|numeric|min:0',
            'denominations_json' => 'nullable|array',
            'notes' => 'nullable|string',
        ]);

        $shift->update([
            'closing_cash_counted' => $validated['closing_cash_counted'],
            'denominations_json' => $validated['denominations_json'],
            'closing_notes' => $validated['notes'],
            'closed_at' => now(),
            'status' => 'closed',
        ]);

        // Update register status
        Register::where('id', $shift->register_id)->update(['status' => 'closed']);

        return response()->json(['message' => 'Shift closed successfully.', 'shift_id' => $shift->id]);
    }

    public function cashTransaction(Request $request)
    {
        $shift = Shift::where('user_id', $request->user()->id)
            ->where('status', 'open')
            ->firstOrFail();

        $validated = $request->validate([
            'type' => 'required|in:cash_in,cash_out',
            'amount' => 'required|numeric|min:0.01',
            'reason' => 'required|string|max:255',
            'manager_pin' => 'required|string', // Verification needed
        ]);

        // Simple PIN verification (assuming User model has it)
        $manager = \App\Models\User::where('tenant_id', app('tenant')->id)
            ->where('pin_code', $validated['manager_pin'])
            ->whereIn('role', ['admin', 'manager'])
            ->first();

        if (!$manager) {
            return response()->json(['message' => 'Invalid Manager PIN.'], 403);
        }

        $transaction = CashTransaction::create([
            'tenant_id' => app('tenant')->id,
            'shift_id' => $shift->id,
            'type' => $validated['type'],
            'amount' => $validated['amount'],
            'reason' => $validated['reason'],
            'approved_by' => $manager->id,
        ]);

        return response()->json($transaction, 201);
    }

    public function zReport($id)
    {
        $shift = Shift::with(['user', 'register', 'cashTransactions.approver'])->findOrFail($id);
        
        // Detailed Stats
        $sales = Sale::where('shift_id', $shift->id)->where('status', 'completed')->get();
        $payments = SalePayment::whereIn('sale_id', $sales->pluck('id'))->get();
        
        $topProducts = DB::table('sale_items')
            ->join('products', 'sale_items.product_id', '=', 'products.id')
            ->whereIn('sale_id', $sales->pluck('id'))
            ->select('products.name', DB::raw('SUM(quantity) as total_qty'))
            ->groupBy('products.id', 'products.name')
            ->orderBy('total_qty', 'desc')
            ->limit(5)
            ->get();

        // PDF Generation Logic here (Simplified for now)
        return response()->json([
            'business_name' => app('tenant')->name,
            'shift' => $shift,
            'stats' => [
                'total_sales' => $sales->sum('grand_total'),
                'payment_breakdown' => $payments->groupBy('method')->map->sum('amount'),
                'cash_in' => $shift->cashTransactions->where('type', 'cash_in')->sum('amount'),
                'cash_out' => $shift->cashTransactions->where('type', 'cash_out')->sum('amount'),
                'top_products' => $topProducts
            ]
        ]);
    }
}
