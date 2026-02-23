<?php

namespace App\Http\Controllers\Api\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\SubscriptionInvoice;
use App\Models\Tenant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    public function index()
    {
        return response()->json(SubscriptionInvoice::with('subscription.tenant')->latest()->paginate(20));
    }

    public function recordPayment(Request $request)
    {
        $validated = $request->validate([
            'subscription_id' => 'required|exists:subscriptions,id',
            'amount' => 'required|numeric',
            'tax' => 'nullable|numeric',
            'total' => 'required|numeric',
            'due_date' => 'required|date',
            'paid_at' => 'nullable|date',
        ]);

        $invoice = SubscriptionInvoice::create(array_merge($validated, [
            'status' => $request->paid_at ? 'paid' : 'unpaid'
        ]));

        return response()->json($invoice, 201);
    }

    public function revenueStats()
    {
        $monthlyRevenue = SubscriptionInvoice::where('status', 'paid')
            ->whereMonth('paid_at', now()->month)
            ->sum('total');

        $totalPaid = SubscriptionInvoice::where('status', 'paid')->sum('total');
        
        // Simple MRR calculation (Sum of all active monthly subscriptions)
        $mrr = DB::table('subscriptions')
            ->join('plans', 'subscriptions.plan_id', '=', 'plans.id')
            ->where('subscriptions.status', 'active')
            ->where('subscriptions.type', 'monthly')
            ->sum('plans.price_monthly');

        // Simple ARR calculation
        $arr = $mrr * 12;

        $newTenantsThisMonth = Tenant::whereMonth('created_at', now()->month)->count();

        return response()->json([
            'monthly_revenue' => $monthlyRevenue,
            'total_revenue' => $totalPaid,
            'mrr' => $mrr,
            'arr' => $arr,
            'new_tenants_this_month' => $newTenantsThisMonth,
        ]);
    }

    public function generalStats()
    {
        return response()->json([
            'total_tenants' => Tenant::count(),
            'active_subscriptions' => DB::table('subscriptions')->where('status', 'active')->count(),
            'monthly_revenue' => DB::table('subscription_invoices')
                ->where('status', 'paid')
                ->whereMonth('paid_at', now()->month)
                ->sum('total'),
            'expiring_soon' => DB::table('subscriptions')
                ->where('end_date', '<=', now()->addDays(7))
                ->where('end_date', '>', now())
                ->where('status', 'active')
                ->count(),
        ]);
    }
}
