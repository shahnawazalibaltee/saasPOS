<?php

namespace App\Services;

use Stripe\Stripe;
use Stripe\Customer;
use Stripe\Subscription;
use Stripe\PaymentIntent;
use Stripe\Webhook;
use App\Models\Tenant;

class StripeService
{
    public function __construct()
    {
        Stripe::setApiKey(config('services.stripe.secret'));
    }

    /**
     * Create or retrieve Stripe customer for tenant
     */
    public function createCustomer(Tenant $tenant)
    {
        if ($tenant->stripe_id) {
            return Customer::retrieve($tenant->stripe_id);
        }

        $customer = Customer::create([
            'email' => $tenant->email,
            'name' => $tenant->business_name,
            'metadata' => [
                'tenant_id' => $tenant->id
            ]
        ]);

        $tenant->update(['stripe_id' => $customer->id]);

        return $customer;
    }

    /**
     * Create a Subscription
     */
    public function createSubscription(Tenant $tenant, $priceId, $paymentMethodId)
    {
        $customer = $this->createCustomer($tenant);

        // Attach payment method
        $paymentMethod = \Stripe\PaymentMethod::retrieve($paymentMethodId);
        $paymentMethod->attach(['customer' => $customer->id]);

        // Set as default
        Customer::update($customer->id, [
            'invoice_settings' => ['default_payment_method' => $paymentMethodId]
        ]);

        return Subscription::create([
            'customer' => $customer->id,
            'items' => [['price' => $priceId]],
            'expand' => ['latest_invoice.payment_intent'],
            'payment_behavior' => 'default_incomplete',
            'metadata' => [
                'tenant_id' => $tenant->id
            ]
        ]);
    }

    /**
     * Cancel a Subscription at period end
     */
    public function cancelSubscription($subscriptionId)
    {
        return Subscription::update($subscriptionId, [
            'cancel_at_period_end' => true
        ]);
    }

    /**
     * Immediate Upgrade/Downgrade (Prorated)
     */
    public function updateSubscription($subscriptionId, $newPriceId)
    {
        $subscription = Subscription::retrieve($subscriptionId);
        return Subscription::update($subscriptionId, [
            'items' => [
                [
                    'id' => $subscription->items->data[0]->id,
                    'price' => $newPriceId,
                ],
            ],
            'proration_behavior' => 'always_invoice',
        ]);
    }

    /**
     * Create a One-time Payment Intent
     */
    public function createPaymentIntent($amount, $currency = 'usd', $metadata = [])
    {
        return PaymentIntent::create([
            'amount' => $amount * 100, // Converts to cents
            'currency' => $currency,
            'metadata' => $metadata,
            'automatic_payment_methods' => ['enabled' => true],
        ]);
    }

    /**
     * Handle webhook signature verification
     */
    public function verifyWebhook($payload, $signature, $secret)
    {
        return Webhook::constructEvent($payload, $signature, $secret);
    }
}
