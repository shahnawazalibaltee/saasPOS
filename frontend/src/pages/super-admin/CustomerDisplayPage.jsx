import React, { useState, useEffect } from 'react';
import { ShoppingCart, User, Zap, Star, CheckCircle2 } from 'lucide-react';

const CustomerDisplayPage = () => {
    const [view, setView] = useState({ type: 'idle', data: null });
    const [time, setTime] = useState(new Date().toLocaleTimeString());

    useEffect(() => {
        if (window.electron && window.electron.display) {
            window.electron.display.onUpdate((payload) => {
                setView(payload);

                // If success, auto-revert to idle after 10 seconds
                if (payload.type === 'success') {
                    setTimeout(() => {
                        window.electron.display.showIdle();
                    }, 10000);
                }
            });
        }

        const timer = setInterval(() => {
            setTime(new Date().toLocaleTimeString());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    // 1. Idle View
    if (view.type === 'idle') {
        return (
            <div className="h-screen bg-pos-terminal flex flex-col items-center justify-center space-y-12 overflow-hidden relative">
                <div className="absolute top-0 right-0 w-1/2 h-full bg-pos-primary opacity-[0.03] skew-x-12 translate-x-20" />

                <div className="animate-bounce-slow">
                    <img
                        src="/logo_large.png"
                        alt="Business Logo"
                        className="w-64 h-64 object-contain grayscale opacity-50 contrast-125"
                    />
                </div>

                <div className="text-center space-y-4 relative">
                    <h1 className="text-6xl font-black text-pos-light uppercase tracking-tighter opacity-80">
                        Welcome to Our <span className="text-pos-primary">Store</span>
                    </h1>
                    <div className="h-1 w-24 bg-pos-primary mx-auto rounded-full" />
                    <p className="text-8xl font-black text-pos-secondary/40 font-mono tracking-tighter">
                        {time}
                    </p>
                </div>

                <div className="absolute bottom-12 w-full px-12">
                    <div className="bg-pos-dark border border-pos-secondary/10 p-8 rounded-[3rem] text-center shadow-2xl">
                        <div className="flex items-center justify-center space-x-4 text-pos-primary mb-4">
                            <Star size={24} fill="currentColor" />
                            <Star size={24} fill="currentColor" />
                            <Star size={24} fill="currentColor" />
                        </div>
                        <p className="text-2xl font-bold text-pos-light uppercase tracking-widest italic">
                            Sign up for Loyalty Points and Save Today!
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // 2. Success View
    if (view.type === 'success') {
        return (
            <div className="h-screen bg-pos-success/90 flex flex-col items-center justify-center space-y-8 animate-in fade-in duration-500 overflow-hidden relative">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/20 to-transparent animate-pulse" />

                <div className="scale-[2.5] text-white animate-in zoom-in-50 duration-700">
                    <CheckCircle2 size={120} strokeWidth={1.5} />
                </div>

                <div className="text-center space-y-2 relative z-10">
                    <h2 className="text-8xl font-black text-white uppercase tracking-tighter shadow-sm">PAYMENT SUCCESS</h2>
                    <p className="text-3xl font-bold text-white/80 uppercase tracking-widest italic drop-shadow-md">
                        Thank you for your business!
                    </p>
                </div>

                <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-[2.5rem] mt-12 animate-in slide-in-from-bottom-10 duration-1000">
                    <p className="text-xl font-black text-white uppercase tracking-widest text-center">
                        Your Digital Receipt is being processed.
                    </p>
                </div>
            </div>
        );
    }

    // 3. Cart View (Default)
    const { items = [], total = 0, subtotal = 0, discount = 0, tax = 0, customer = null } = view.data || {};

    return (
        <div className="h-screen flex bg-pos-dark text-pos-light font-sans overflow-hidden">
            {/* Left: Cart Items (70%) */}
            <div className="w-[70%] flex flex-col bg-pos-terminal border-r border-pos-secondary/20">
                <header className="p-10 border-b border-pos-secondary/10 flex items-center justify-between">
                    <div className="flex items-center space-x-6">
                        <div className="w-16 h-16 bg-pos-primary rounded-[2rem] flex items-center justify-center text-white shadow-lg shadow-pos-primary/30">
                            <ShoppingCart size={32} />
                        </div>
                        <div>
                            <h2 className="text-4xl font-black uppercase tracking-tighter">Your Purchase</h2>
                            <p className="text-pos-secondary text-lg mt-1 font-medium italic">Items currently in cart</p>
                        </div>
                    </div>
                    {customer && (
                        <div className="bg-pos-primary/10 border border-pos-primary/20 px-6 py-3 rounded-2xl flex items-center space-x-4">
                            <div className="w-10 h-10 bg-pos-primary rounded-full flex items-center justify-center font-bold">
                                {customer.name[0]}
                            </div>
                            <div>
                                <p className="text-sm font-bold text-pos-primary uppercase tracking-widest">LOYALTY MEMBER</p>
                                <p className="text-lg font-black text-pos-light">{customer.name}</p>
                            </div>
                        </div>
                    )}
                </header>

                <div className="flex-1 overflow-y-auto p-10 space-y-6 custom-scrollbar">
                    {items.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center opacity-20">
                            <ShoppingCart size={200} strokeWidth={0.5} />
                            <p className="text-4xl font-black uppercase tracking-widest mt-8">Ready to Scan</p>
                        </div>
                    ) : (
                        items.map((item, idx) => (
                            <div key={idx} className="bg-pos-dark/40 border border-pos-secondary/10 rounded-[2.5rem] p-8 flex items-center justify-between animate-in slide-in-from-right duration-300">
                                <div className="flex items-center space-x-8">
                                    <div className="w-24 h-24 bg-pos-terminal rounded-3xl overflow-hidden border border-pos-secondary/10">
                                        <img src={item.image} className="w-full h-full object-cover" alt={item.name} />
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="text-2xl font-black text-pos-light uppercase tracking-tighter">{item.name}</h3>
                                        <p className="text-pos-secondary text-lg font-bold">Qty: {item.qty} × ${item.price.toFixed(2)}</p>
                                        {item.automated_discount > 0 && (
                                            <span className="inline-flex items-center space-x-2 bg-pos-primary/10 text-pos-primary px-3 py-1 rounded-xl text-xs font-black uppercase tracking-widest">
                                                <Star size={12} fill="currentColor" />
                                                <span>PROMO APPLIED</span>
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <span className="text-4xl font-black text-pos-light tracking-tighter">
                                    ${(item.price * item.qty).toFixed(2)}
                                </span>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Right: Summary & Total (30%) */}
            <div className="flex-1 flex flex-col bg-pos-primary text-white p-12 shadow-[0_0_100px_rgba(37,99,235,0.2)] z-10">
                <div className="flex-1 space-y-8">
                    <div className="space-y-4">
                        <div className="flex justify-between text-2xl font-bold opacity-60">
                            <span>Subtotal</span>
                            <span>${subtotal?.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-2xl font-bold text-yellow-300">
                            <span>Savings</span>
                            <span>-${discount?.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-2xl font-bold opacity-60">
                            <span>Tax</span>
                            <span>${tax?.toFixed(2)}</span>
                        </div>
                    </div>

                    <div className="pt-8 border-t border-white/20">
                        <p className="text-sm font-black uppercase tracking-[0.2em] mb-4 opacity-70">Total Due</p>
                        <div className="flex items-baseline space-x-4">
                            <span className="text-9xl font-black tracking-tighter">${total?.toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                <div className="space-y-8">
                    <div className="bg-white/10 backdrop-blur-md rounded-[2.5rem] p-8 border border-white/10">
                        <div className="flex items-center space-x-4 mb-3">
                            <Zap size={24} fill="currentColor" className="text-yellow-300" />
                            <p className="font-black uppercase tracking-widest text-lg italic">Instant Checkout</p>
                        </div>
                        <p className="opacity-80 text-lg leading-relaxed font-medium">Please present your card or mobile device to the terminal.</p>
                    </div>

                    <div className="text-center italic opacity-60 font-bold tracking-widest uppercase text-sm">
                        Terminal ID: POS-TR-001
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerDisplayPage;
