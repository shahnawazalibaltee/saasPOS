import React, { useState, useEffect, useRef } from 'react';
import {
    X, CreditCard, Banknote, Smartphone, LayoutGrid,
    CheckCircle2, ArrowRight, Star, User, ShoppingCart, Delete
} from 'lucide-react';

/**
 * PaymentModal – fully keyboard-operable
 *
 * Shortcuts (active while modal is open):
 *   F5          → Cash
 *   F6          → Card
 *   F7          → Mobile
 *   0-9 / .     → Cash numpad
 *   Backspace   → Delete last digit
 *   C           → Clear tendered amount
 *   Enter       → Process Payment
 *   Escape      → Close modal
 */
const METHODS = [
    { id: 'cash', icon: Banknote, label: 'Cash', shortcut: 'F5' },
    { id: 'card', icon: CreditCard, label: 'Card', shortcut: 'F6' },
    { id: 'mobile', icon: Smartphone, label: 'Mobile', shortcut: 'F7' },
    { id: 'loyalty', icon: Star, label: 'Points', shortcut: null },
    { id: 'credit', icon: User, label: 'Credit', shortcut: null },
    { id: 'split', icon: LayoutGrid, label: 'Split', shortcut: null },
];

const PaymentModal = ({ isOpen, total, onComplete, onClose }) => {
    const [method, setMethod] = useState('cash');
    const [cashTendered, setCashTendered] = useState('');
    const [reference, setReference] = useState('');
    const referenceRef = useRef(null);

    const quickCash = [10, 20, 50, 100, 200];

    // Reset state whenever modal opens
    useEffect(() => {
        if (isOpen) {
            setMethod('cash');
            setCashTendered(total.toFixed(2));
            setReference('');
        }
    }, [isOpen, total]);

    const displayedTendered = cashTendered === '' ? '0' : cashTendered;
    const changeDue = Math.max(0, parseFloat(cashTendered || 0) - total);

    const handleNumpad = (val) => {
        if (val === 'C') {
            setCashTendered('0');
        } else if (val === 'DEL') {
            setCashTendered(prev => {
                const s = prev.toString().slice(0, -1);
                return s === '' ? '0' : s;
            });
        } else if (val === '.') {
            setCashTendered(prev => prev.toString().includes('.') ? prev : prev + '.');
        } else {
            setCashTendered(prev => {
                const p = prev.toString();
                if (p === '0') return val.toString();
                return p + val.toString();
            });
        }
    };

    const handleComplete = () => {
        if (method === 'cash' && parseFloat(cashTendered || 0) < total) return; // underpaid
        onComplete({
            method,
            amount: parseFloat(cashTendered || total),
            reference: reference || null,
            payments: [{
                method,
                amount: total,
                tendered: parseFloat(cashTendered || total),
                change: changeDue
            }]
        });
    };

    // ── Keyboard handler ────────────────────────────────────────────────────
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e) => {
            // Don't intercept if the reference text input is focused
            const isRefFocused = document.activeElement === referenceRef.current;

            // Method switching
            if (e.key === 'F5') { e.preventDefault(); setMethod('cash'); return; }
            if (e.key === 'F6') { e.preventDefault(); setMethod('card'); return; }
            if (e.key === 'F7') { e.preventDefault(); setMethod('mobile'); return; }

            // Confirm
            if (e.key === 'Enter' && !isRefFocused) { e.preventDefault(); handleComplete(); return; }

            // Close
            if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }

            // Cash numpad keys (only when cash method active and reference not focused)
            if (method === 'cash' && !isRefFocused) {
                if (/^[0-9]$/.test(e.key)) { e.preventDefault(); handleNumpad(parseInt(e.key)); return; }
                if (e.key === '.' || e.key === ',') { e.preventDefault(); handleNumpad('.'); return; }
                if (e.key === 'Backspace') { e.preventDefault(); handleNumpad('DEL'); return; }
                if (e.key === 'c' || e.key === 'C') { e.preventDefault(); handleNumpad('C'); return; }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, method, cashTendered, onClose]);

    if (!isOpen) return null;

    const canConfirm = method !== 'cash' || parseFloat(cashTendered || 0) >= total;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-pos-dark/95 backdrop-blur-md animate-in fade-in duration-500">
            <div className="bg-pos-terminal border border-white/5 rounded-[40px] w-full max-w-5xl shadow-[0_0_100px_rgba(0,0,0,0.8)] overflow-hidden flex h-[85vh] relative text-['Plus_Jakarta_Sans']">

                {/* ── Sidebar Nav ──────────────────────────────────────────────── */}
                <div className="w-28 border-r border-white/5 bg-pos-terminal/50 premium-blur flex flex-col items-center py-10 space-y-6">
                    {METHODS.map(item => (
                        <button
                            key={item.id}
                            onClick={() => setMethod(item.id)}
                            className={`flex flex-col items-center space-y-1.5 transition-all group relative ${method === item.id ? 'text-pos-primary' : 'text-white/20 hover:text-white/60'}`}
                        >
                            {method === item.id && (
                                <div className="absolute -left-1 w-1 h-8 bg-pos-primary rounded-full shadow-[0_0_15px_var(--pos-primary-glow)]"></div>
                            )}
                            <div className={`w-14 h-14 rounded-[22px] flex items-center justify-center border-2 transition-all duration-500 ${method === item.id ? 'bg-pos-primary/10 border-pos-primary glow-primary' : 'bg-pos-dark border-white/5 group-hover:border-white/20'}`}>
                                <item.icon size={24} strokeWidth={method === item.id ? 2.5 : 2} />
                            </div>
                            <span className={`text-[9px] font-black uppercase tracking-widest ${method === item.id ? 'opacity-100' : 'opacity-40'}`}>{item.label}</span>
                            {item.shortcut && (
                                <kbd className="text-[7px] font-black bg-white/5 text-white/20 px-1.5 py-0.5 rounded">{item.shortcut}</kbd>
                            )}
                        </button>
                    ))}
                </div>

                {/* ── Content Area ─────────────────────────────────────────────── */}
                <div className="flex-1 flex flex-col bg-gradient-to-br from-white/[0.02] to-transparent">
                    <header className="p-10 pb-6 flex justify-between items-center">
                        <div>
                            <div className="flex items-center space-x-3 mb-1">
                                <div className="p-2 bg-pos-primary/10 rounded-lg text-pos-primary">
                                    <ShoppingCart size={18} />
                                </div>
                                <h2 className="text-4xl font-black text-white tracking-widest uppercase">Checkout</h2>
                            </div>
                            <p className="text-[10px] text-white/30 uppercase tracking-[0.4em]">
                                {method === 'cash' ? 'Press 0-9 to enter amount · Enter to confirm' : 'Switch method: F5 Cash · F6 Card · F7 Mobile · Enter to confirm'}
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-14 h-14 rounded-2xl bg-white/5 text-white/40 flex items-center justify-center hover:bg-pos-danger/10 hover:text-pos-danger transition-all border border-white/5"
                        >
                            <X size={28} />
                        </button>
                    </header>

                    <main className="flex-1 overflow-y-auto px-10 pb-10">
                        <div className="max-w-4xl mx-auto">

                            {/* ── CASH ─────────────────────────────────────────── */}
                            {method === 'cash' && (
                                <div className="grid grid-cols-5 gap-10 animate-in slide-in-from-bottom-8 duration-700">
                                    {/* Left: Amount + Change */}
                                    <div className="col-span-3 space-y-8">
                                        <div className="space-y-4">
                                            <div className="flex justify-between items-end">
                                                <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Cash Tendered</label>
                                                <span className="text-[10px] font-bold text-pos-primary opacity-60">Press C to clear</span>
                                            </div>
                                            <div className="relative group">
                                                <div className="absolute left-8 top-1/2 -translate-y-1/2 text-5xl font-black text-pos-primary/40 group-focus-within:text-pos-primary transition-all">$</div>
                                                <div className="w-full bg-pos-dark border-2 border-white/5 rounded-[32px] p-8 pl-20 text-6xl font-black text-white text-right tracking-tighter shadow-2xl focus-within:border-pos-primary/40 transition-all min-h-[90px] flex items-center justify-end">
                                                    {displayedTendered}
                                                    <span className="inline-block w-0.5 h-12 bg-pos-primary ml-2 animate-pulse"></span>
                                                </div>
                                            </div>

                                            {/* Quick Cash Buttons */}
                                            <div className="grid grid-cols-5 gap-3">
                                                {quickCash.map(val => (
                                                    <button
                                                        key={val}
                                                        onClick={() => setCashTendered((parseFloat(cashTendered || 0) + val).toFixed(2))}
                                                        className="py-4 bg-white/5 border border-white/5 rounded-2xl text-xs font-black text-white/40 hover:text-white hover:bg-pos-primary hover:border-pos-primary transition-all active:scale-95 shadow-lg"
                                                    >
                                                        +{val}
                                                    </button>
                                                ))}
                                            </div>

                                            {/* Exact amount button */}
                                            <button
                                                onClick={() => setCashTendered(total.toFixed(2))}
                                                className="w-full py-3 bg-white/5 border border-white/5 rounded-2xl text-xs font-black text-pos-primary/60 hover:text-white hover:bg-pos-primary/20 transition-all"
                                            >
                                                Exact Amount — ${total.toFixed(2)}
                                            </button>
                                        </div>

                                        {/* Change Due */}
                                        <div className="flex items-center justify-between p-8 premium-blur bg-pos-primary/5 border border-pos-primary/10 rounded-[32px] relative overflow-hidden">
                                            <div className="absolute top-0 right-0 p-8 opacity-5">
                                                <Banknote size={80} strokeWidth={1} className="text-pos-primary" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-pos-primary uppercase tracking-[0.3em] mb-2">Change Due</p>
                                                <h3 className="text-6xl font-black text-white tracking-tighter">
                                                    <span className="text-2xl opacity-30 mr-2">$</span>
                                                    {changeDue.toFixed(2)}
                                                </h3>
                                            </div>
                                            {changeDue > 0 && (
                                                <div className="px-4 py-2 bg-pos-primary text-white rounded-xl text-[10px] font-black uppercase tracking-widest animate-bounce">
                                                    Give Change
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Right: Numpad */}
                                    <div className="col-span-2 flex flex-col justify-start pt-2">
                                        <div className="grid grid-cols-3 gap-3 p-5 bg-pos-terminal/40 rounded-[32px] border border-white/5 shadow-inner">
                                            {[7, 8, 9, 4, 5, 6, 1, 2, 3, '.', 0, 'DEL'].map(btn => (
                                                <button
                                                    key={btn}
                                                    onClick={() => handleNumpad(btn)}
                                                    className={`h-16 rounded-2xl flex items-center justify-center text-xl font-black transition-all active:scale-[0.9] border border-white/5 shadow-xl
                                                        ${btn === 'DEL'
                                                            ? 'bg-pos-danger/10 text-pos-danger hover:bg-pos-danger hover:text-white col-span-1'
                                                            : btn === '.'
                                                                ? 'bg-pos-dark text-white/60 hover:bg-white/10'
                                                                : 'bg-pos-dark text-white hover:bg-white/10'
                                                        }`}
                                                >
                                                    {btn === 'DEL' ? <Delete size={18} /> : btn}
                                                </button>
                                            ))}
                                        </div>
                                        <button
                                            onClick={() => handleNumpad('C')}
                                            className="mt-3 py-3 bg-white/5 border border-white/5 rounded-2xl text-xs font-black text-white/30 hover:text-pos-danger hover:bg-pos-danger/10 transition-all"
                                        >
                                            C — Clear
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* ── NON-CASH ─────────────────────────────────────── */}
                            {method !== 'cash' && (
                                <div className="h-[50vh] flex flex-col items-center justify-center text-center space-y-8 animate-in zoom-in-95 duration-500">
                                    <div className="w-32 h-32 rounded-[40px] bg-pos-primary/10 border border-pos-primary/20 flex items-center justify-center text-pos-primary glow-primary">
                                        {method === 'card' && <CreditCard size={64} className="animate-pulse" />}
                                        {method === 'mobile' && <Smartphone size={64} className="animate-pulse" />}
                                        {method === 'loyalty' && <Star size={64} className="animate-pulse" />}
                                        {method === 'credit' && <User size={64} className="animate-pulse" />}
                                        {method === 'split' && <LayoutGrid size={64} className="animate-pulse" />}
                                    </div>
                                    <div className="space-y-2">
                                        <h4 className="text-3xl font-black text-white uppercase tracking-widest">Waiting for {method}</h4>
                                        <p className="text-xs text-white/30 uppercase tracking-[.3em]">Authorize on external terminal, then press Enter</p>
                                    </div>
                                    <div className="w-full max-w-md">
                                        <input
                                            ref={referenceRef}
                                            type="text"
                                            placeholder="Auth Reference (optional)"
                                            className="w-full bg-pos-dark border-2 border-white/5 rounded-3xl p-6 text-center text-sm font-bold text-white focus:border-pos-primary/40 outline-none transition-all placeholder:text-white/10 uppercase tracking-widest"
                                            value={reference}
                                            onChange={(e) => setReference(e.target.value)}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    </main>

                    {/* ── Footer ──────────────────────────────────────────────── */}
                    <footer className="p-8 bg-pos-terminal/80 border-t border-white/5 flex items-center justify-between premium-blur">
                        <div className="flex flex-col">
                            <p className="text-[10px] text-pos-primary font-black uppercase tracking-[0.4em] mb-1">Total Due</p>
                            <h4 className="text-5xl font-black text-white tracking-tighter leading-none">
                                <span className="text-2xl opacity-20 mr-2">$</span>
                                {total.toFixed(2)}
                            </h4>
                        </div>
                        <button
                            onClick={handleComplete}
                            disabled={!canConfirm}
                            className={`h-20 px-12 rounded-[28px] shadow-[0_20px_50px_rgba(16,185,129,0.3)] transition-all flex items-center space-x-4 active:scale-95 group relative
                                ${canConfirm
                                    ? 'bg-pos-success text-white hover:bg-pos-success/90'
                                    : 'bg-white/5 text-white/20 cursor-not-allowed'
                                }`}
                        >
                            <span className="text-xl font-black uppercase tracking-[0.2em]">Process Payment</span>
                            <ArrowRight size={28} className="group-hover:translate-x-2 transition-transform" />
                            <kbd className="absolute bottom-2 right-4 text-[9px] font-black text-white/30 bg-white/10 px-2 py-0.5 rounded">Enter</kbd>
                        </button>
                    </footer>
                </div>
            </div>
        </div>
    );
};

export default PaymentModal;
