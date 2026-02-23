import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
    Elements,
    CardElement,
    useStripe,
    useElements,
} from '@stripe/react-stripe-js';
import { ShieldCheck, Lock, CreditCard, CheckCircle2, RefreshCw } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { authFetch } from '../../utils/api';

// Initialize Stripe with public key from env
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const CheckoutForm = ({ plan, cycle }) => {
    const stripe = useStripe();
    const elements = useElements();
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!stripe || !elements) return;

        setIsProcessing(true);
        setError(null);

        const cardElement = elements.getElement(CardElement);

        try {
            // 1. Create Payment Method in Stripe
            const { error: pmError, paymentMethod } = await stripe.createPaymentMethod({
                type: 'card',
                card: cardElement,
            });

            if (pmError) {
                setError(pmError.message);
                setIsProcessing(false);
                return;
            }

            // 2. Call our backend to create subscription
            const response = await authFetch('/api/billing/checkout', {
                method: 'POST',
                body: JSON.stringify({
                    plan_id: plan.id,
                    billing_cycle: cycle,
                    payment_method_id: paymentMethod.id
                })
            });

            const result = await response.json();

            if (!result.success) {
                setError(result.message);
                setIsProcessing(false);
                return;
            }

            // 3. Handle SCA (Strong Customer Authentication) if required
            if (result.client_secret) {
                const { error: confirmError } = await stripe.confirmCardPayment(result.client_secret);
                if (confirmError) {
                    setError(confirmError.message);
                    setIsProcessing(false);
                    return;
                }
            }

            // 4. Success!
            navigate('/super-admin/dashboard', { state: { message: 'Subscription activated successfully!' } });
        } catch (err) {
            setError('An unexpected error occurred. Please try again.');
            setIsProcessing(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            <div className="bg-pos-dark border border-pos-secondary/10 p-8 rounded-[2.5rem] shadow-inner">
                <div className="flex items-center justify-between mb-6">
                    <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">Card Details</label>
                    <div className="flex space-x-2 grayscale opacity-40">
                        <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" className="h-3" alt="Visa" />
                        <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" className="h-5" alt="Mastercard" />
                    </div>
                </div>

                <div className="bg-pos-terminal p-6 rounded-2xl border border-pos-secondary/5 focus-within:border-pos-primary transition-all">
                    <CardElement
                        options={{
                            style: {
                                base: {
                                    fontSize: '16px',
                                    color: '#f8fafc',
                                    fontFamily: 'Outfit, sans-serif',
                                    '::placeholder': { color: '#64748b' },
                                },
                                invalid: { color: '#ff3366' },
                            },
                        }}
                    />
                </div>
            </div>

            {error && (
                <div className="bg-pos-danger/10 border border-pos-danger/20 p-4 rounded-xl text-pos-danger text-sm font-bold animate-pulse">
                    {error}
                </div>
            )}

            <button
                type="submit"
                disabled={!stripe || isProcessing}
                className="w-full bg-pos-primary text-white py-6 rounded-3xl font-black uppercase tracking-[0.2em] shadow-2xl shadow-pos-primary/30 hover:bg-pos-primary/90 transition-all flex items-center justify-center space-x-3 disabled:opacity-50"
            >
                {isProcessing ? (
                    <>
                        <RefreshCw className="animate-spin" size={20} />
                        <span>Processing...</span>
                    </>
                ) : (
                    <>
                        <ShieldCheck size={20} />
                        <span>Activate Subscription</span>
                    </>
                )}
            </button>
        </form>
    );
};

const CheckoutPage = () => {
    const location = useLocation();
    const { plan = { name: 'Pro', price: 59 }, cycle = 'monthly' } = location.state || {};

    return (
        <div className="min-h-screen bg-pos-dark flex items-center justify-center py-20 px-6">
            <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-16 animate-in fade-in zoom-in duration-700">

                {/* Left: Info & Trust */}
                <div className="space-y-12">
                    <div className="space-y-4">
                        <h1 className="text-6xl font-black text-white uppercase tracking-tighter leading-none italic">
                            Complete Your <span className="text-pos-primary">Subscription</span>
                        </h1>
                        <p className="text-pos-secondary text-lg font-bold opacity-60">
                            Join 5,000+ businesses running on the ultimate SaaS POS platform.
                        </p>
                    </div>

                    <div className="space-y-8">
                        {[
                            { icon: Lock, title: 'Secure Encryption', desc: 'Your payment data is encrypted with 256-bit SSL technology.' },
                            { icon: CreditCard, title: 'No Hidden Fees', desc: 'Transparent billing with no setup or termination costs.' },
                            { icon: CheckCircle2, title: 'Instant Access', desc: 'Unlock all features immediately after successful payment.' },
                        ].map((item, idx) => (
                            <div key={idx} className="flex space-x-6 group">
                                <div className="w-14 h-14 bg-pos-terminal border border-pos-secondary/10 rounded-2xl flex items-center justify-center text-pos-primary group-hover:scale-110 transition-transform">
                                    <item.icon size={28} />
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-white font-black uppercase tracking-tighter">{item.title}</h4>
                                    <p className="text-pos-secondary text-sm font-bold opacity-60">{item.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="pt-8 border-t border-pos-secondary/5">
                        <div className="flex items-center space-x-4 opacity-40">
                            <span className="text-[10px] font-black uppercase tracking-widest text-pos-secondary">PCI-DSS Compliant</span>
                            <div className="h-4 w-px bg-pos-secondary/20" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-pos-secondary">SCA Ready</span>
                        </div>
                    </div>
                </div>

                {/* Right: Checkout Card */}
                <div className="bg-pos-terminal border border-pos-secondary/10 p-12 rounded-[4rem] shadow-2xl relative">
                    <div className="space-y-8">
                        <div className="flex items-center justify-between border-b border-pos-secondary/5 pb-8">
                            <div>
                                <h3 className="text-2xl font-black text-white uppercase tracking-tighter">{plan.name} Plan</h3>
                                <p className="text-pos-secondary text-xs font-black uppercase tracking-widest opacity-60">Billed {cycle}</p>
                            </div>
                            <div className="text-right">
                                <div className="text-4xl font-black text-pos-primary">${plan.price}</div>
                                <p className="text-pos-secondary text-[10px] font-black uppercase tracking-widest opacity-40">Total Amount</p>
                            </div>
                        </div>

                        <Elements stripe={stripePromise}>
                            <CheckoutForm plan={plan} cycle={cycle} />
                        </Elements>

                        <div className="text-center">
                            <p className="text-[10px] font-bold text-pos-secondary opacity-40 uppercase tracking-[0.2em]">
                                By clicking activate, you agree to our Terms of Service & Privacy Policy.
                            </p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default CheckoutPage;
