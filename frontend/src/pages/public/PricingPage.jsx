import React, { useState } from 'react';
import { Check, Zap, Shield, Crown } from 'lucide-react';

const PricingPage = () => {
    const [isYearly, setIsYearly] = useState(false);

    const plans = [
        {
            name: 'Lite',
            price: isYearly ? 19 : 25,
            icon: Zap,
            color: 'blue',
            features: ['1 User', '500 Products', '1 Warehouse', 'Daily Backups', 'Email Support'],
            buttonLabel: 'Start Free Trial',
        },
        {
            name: 'Pro',
            price: isYearly ? 49 : 59,
            icon: Shield,
            color: 'primary',
            popular: true,
            features: ['Unlimited Users', 'Unlimited Products', '3 Warehouses', 'Advanced Analytics', 'Hardware Integration', 'Offline Sync'],
            buttonLabel: 'Go Pro Now',
        },
        {
            name: 'Enterprise',
            price: isYearly ? 99 : 119,
            icon: Crown,
            color: 'purple',
            features: ['Everything in Pro', 'Unlimited Warehouses', 'Multi-Store Sync', 'Custom API Access', 'Priority 24/7 Support'],
            buttonLabel: 'Contact Sales',
        }
    ];

    return (
        <div className="min-h-screen bg-pos-dark flex flex-col items-center py-20 px-6 overflow-x-hidden">
            {/* Background Gradients */}
            <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-pos-primary/10 rounded-full blur-[120px] -z-10" />
            <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[120px] -z-10" />

            <div className="text-center space-y-4 max-w-3xl mb-16">
                <h1 className="text-6xl font-black text-white uppercase tracking-tighter leading-none italic">
                    Simple Transparent <span className="text-pos-primary">Pricing</span>
                </h1>
                <p className="text-pos-secondary text-lg font-bold opacity-80">
                    Scale your retail business with the world's most powerful multi-tenant POS engine.
                </p>

                {/* Billing Toggle */}
                <div className="flex items-center justify-center space-x-4 pt-8">
                    <span className={`text-sm font-black uppercase tracking-widest ${!isYearly ? 'text-pos-primary' : 'text-pos-secondary'}`}>Monthly</span>
                    <button
                        onClick={() => setIsYearly(!isYearly)}
                        className="w-16 h-8 bg-pos-terminal border border-pos-secondary/10 rounded-full relative transition-all"
                    >
                        <div className={`absolute top-1 w-6 h-6 bg-pos-primary rounded-full transition-all ${isYearly ? 'left-9' : 'left-1'}`} />
                    </button>
                    <span className={`text-sm font-black uppercase tracking-widest ${isYearly ? 'text-pos-primary' : 'text-pos-secondary'}`}>Yearly</span>
                    <span className="bg-pos-success/10 text-pos-success text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest animate-bounce">Save 20%</span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl w-full">
                {plans.map((plan, idx) => (
                    <div
                        key={idx}
                        className={`relative group bg-pos-terminal border p-12 rounded-[3.5rem] flex flex-col transition-all duration-500 hover:-translate-y-4 ${plan.popular
                                ? 'border-pos-primary shadow-[0_0_80px_rgba(255,51,102,0.1)] scale-105 z-10'
                                : 'border-pos-secondary/10 hover:border-pos-primary/30'
                            }`}
                    >
                        {plan.popular && (
                            <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-pos-primary text-white text-[10px] font-black px-6 py-2 rounded-full uppercase tracking-[0.2em] shadow-xl">
                                Recommended
                            </div>
                        )}

                        <div className="flex items-center justify-between mb-8">
                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${plan.popular ? 'bg-pos-primary text-white' : 'bg-pos-dark text-pos-secondary'}`}>
                                <plan.icon size={28} />
                            </div>
                            <div className="text-right">
                                <h3 className="text-2xl font-black text-white uppercase tracking-tighter">{plan.name}</h3>
                                <p className="text-pos-secondary text-[10px] font-black uppercase tracking-[0.2em]">Package</p>
                            </div>
                        </div>

                        <div className="mb-10">
                            <div className="flex items-baseline space-x-2">
                                <span className="text-6xl font-black text-white tracking-tighter">${plan.price}</span>
                                <span className="text-pos-secondary font-bold uppercase tracking-widest text-xs opacity-60">/ per month</span>
                            </div>
                            {isYearly && <p className="text-pos-success text-[10px] font-black mt-2 uppercase tracking-widest">Billed annually (${plan.price * 12})</p>}
                        </div>

                        <div className="flex-1 space-y-6 mb-12">
                            {plan.features.map((feature, fIdx) => (
                                <div key={fIdx} className="flex items-center space-x-3 group/item">
                                    <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${plan.popular ? 'bg-pos-primary/10 text-pos-primary' : 'bg-pos-secondary/10 text-pos-secondary group-hover/item:text-pos-primary'}`}>
                                        <Check size={12} strokeWidth={4} />
                                    </div>
                                    <span className="text-sm font-bold text-pos-light opacity-80">{feature}</span>
                                </div>
                            ))}
                        </div>

                        <button className={`w-full py-5 rounded-[2rem] font-black uppercase tracking-[0.2em] transition-all duration-300 ${plan.popular
                                ? 'bg-pos-primary text-white hover:bg-white hover:text-pos-primary shadow-2xl shadow-pos-primary/30'
                                : 'bg-pos-dark border border-pos-secondary/20 text-pos-secondary hover:border-pos-primary hover:text-white'
                            }`}>
                            {plan.buttonLabel}
                        </button>
                    </div>
                ))}
            </div>

            <p className="mt-20 text-pos-secondary text-sm font-bold opacity-40 uppercase tracking-[0.2em]">
                All plans include a 14-day free trial. No credit card required to start.
            </p>
        </div>
    );
};

export default PricingPage;
