<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\StripeService;
use App\Models\Tenant;
use App\Models\Subscription as TenantSubscription;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class StripeWebhookController extends Controller
{
    protected $stripe;

    public function __construct(StripeService $stripe)
    {
        $this->stripe = $stripe;
    }

    public function handle(Request $request)
    {
        $payload = $request->getContent();
        $sigHeader = $request->header('Stripe-Signature');
        $webhookSecret = config('services.stripe.webhook_secret');

        try {
            $event = $this->stripe->verifyWebhook($payload, $sigHeader, $webhookSecret);
        } catch (\UnexpectedValueException $e) {
            return response()->json(['error' => 'Invalid payload'], 400);
        } catch (\Stripe\Exception\SignatureVerificationException $e) {
            return response()->json(['error' => 'Invalid signature'], 400);
        }

        // Handle specific events
        switch ($event->type) {
            case 'payment_intent.succeeded':
                $this->handlePaymentSuccess($event->data->object);
                break;
            case 'invoice.payment_failed':
                $this->handlePaymentFailure($event->data->object);
                break;
            case 'customer.subscription.deleted':
                $this->handleSubscriptionDeleted($event->data->object);
                break;
        }

        return response()->json(['status' => 'success']);
    }

    protected function handlePaymentSuccess($paymentIntent)
    {
        $tenantId = $paymentIntent->metadata->tenant_id ?? null;
        if ($tenantId) {
            Tenant::where('id', $tenantId)->update(['status' => 'active']);
            Log::info("Payment succeeded for Tenant: {$tenantId}");
        }
    }

    protected function handlePaymentFailure($invoice)
    {
        $tenantId = $invoice->subscription->metadata->tenant_id ?? null; // Metadata may vary based on Stripe object nesting
        Log::warning("Payment failed for Invoice: {$invoice->id}");
        // Here you would typically send an email notification to the tenant
    }

    protected function handleSubscriptionDeleted($subscription)
    {
        $stripeSubId = $subscription->id;
        TenantSubscription::where('stripe_id', $stripeSubId)->update(['status' => 'expired']);
        
        $sub = TenantSubscription::where('stripe_id', $stripeSubId)->first();
        if ($sub) {
            Tenant::where('id', $sub->tenant_id)->update(['status' => 'expired']);
        }
    }
}
