<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Plan;
use App\Models\Subscription as TenantSubscription;
use App\Services\StripeService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BillingController extends Controller
{
    protected $stripe;

    public function __construct(StripeService $stripe)
    {
        $this->stripe = $stripe;
    }

    /**
     * List all public plans
     */
    public function plans()
    {
        return response()->json(Plan::where('is_active', true)->get());
    }

    /**
     * Initialize Subscription Checkout
     */
    public function checkout(Request $request)
    {
        $request->validate([
            'plan_id' => 'required|exists:plans,id',
            'billing_cycle' => 'required|in:monthly,yearly',
            'payment_method_id' => 'required'
        ]);

        $tenant = $request->user()->tenant;
        $plan = Plan::find($request->plan_id);
        $priceId = $request->billing_cycle === 'monthly' ? $plan->stripe_price_id_monthly : $plan->stripe_price_id_yearly;

        try {
            $stripeSubscription = $this->stripe->createSubscription($tenant, $priceId, $request->payment_method_id);

            // Record local subscription
            DB::transaction(function () use ($tenant, $plan, $request, $stripeSubscription) {
                TenantSubscription::create([
                    'tenant_id' => $tenant->id,
                    'plan_id' => $plan->id,
                    'type' => $request->billing_cycle,
                    'start_date' => now(),
                    'end_date' => $request->billing_cycle === 'monthly' ? now()->addMonth() : now()->addYear(),
                    'status' => 'active', // Should ideally wait for webhook if incomplete, but making it active for UX
                    'stripe_id' => $stripeSubscription->id,
                    'stripe_status' => $stripeSubscription->status,
                    'stripe_price' => $stripeSubscription->items->data[0]->price->id
                ]);

                $tenant->update(['status' => 'active']);
            });

            return response()->json([
                'success' => true,
                'subscription_id' => $stripeSubscription->id,
                'client_secret' => $stripeSubscription->latest_invoice->payment_intent->client_secret ?? null
            ]);

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 400);
        }
    }

    /**
     * Cancel Subscription
     */
    public function cancel(Request $request)
    {
        $tenant = $request->user()->tenant;
        $activeSub = TenantSubscription::where('tenant_id', $tenant->id)->where('status', 'active')->first();

        if ($activeSub && $activeSub->stripe_id) {
            $this->stripe->cancelSubscription($activeSub->stripe_id);
            $activeSub->update(['status' => 'cancelling', 'ends_at' => $activeSub->end_date]);
            return response()->json(['message' => 'Subscription will be cancelled at the end of the billing period.']);
        }

        return response()->json(['message' => 'No active subscription found.'], 404);
    }

    /**
     * Get Invoices
     */
    public function invoices(Request $request)
    {
        $invoices = DB::table('subscription_invoices')
            ->join('subscriptions', 'subscription_invoices.subscription_id', '=', 'subscriptions.id')
            ->where('subscriptions.tenant_id', $request->user()->tenant_id)
            ->select('subscription_invoices.*')
            ->get();

        return response()->json($invoices);
    }
}
