import React, { useState } from 'react';
import { useShift } from '../../context/ShiftContext';
import { DollarSign, ShieldCheck, ArrowUpRight, ArrowDownRight, Loader2, X } from 'lucide-react';

const CashTransactionModal = ({ isOpen, onClose }) => {
    const { recordCashTransaction } = useShift();
    const [type, setType] = useState('cash_out'); // Default to cash out (expense)
    const [amount, setAmount] = useState('');
    const [reason, setReason] = useState('');
    const [managerPin, setManagerPin] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!amount || !reason || !managerPin) {
            return setError('Please fill in all fields.');
        }

        setIsSubmitting(true);
        const result = await recordCashTransaction({
            type,
            amount: parseFloat(amount),
            reason,
            manager_pin: managerPin
        });

        if (result.success) {
            onClose();
            // Reset form
            setAmount('');
            setReason('');
            setManagerPin('');
        } else {
            setError(result.message || 'Verification failed.');
        }
        setIsSubmitting(false);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-pos-dark/80 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-pos-terminal border border-pos-secondary/20 rounded-3xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
                <div className="p-6 border-b border-pos-secondary/10 flex items-center justify-between">
                    <h3 className="text-xl font-black text-pos-light uppercase tracking-tighter">Cash Transaction</h3>
                    <button onClick={onClose} className="p-2 text-pos-secondary hover:text-pos-danger transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    {/* Type Selector */}
                    <div className="grid grid-cols-2 gap-4">
                        <button
                            type="button"
                            onClick={() => setType('cash_in')}
                            className={`flex items-center justify-center space-x-3 py-4 rounded-2xl border-2 transition-all font-black text-xs uppercase tracking-widest ${type === 'cash_in'
                                    ? 'bg-pos-success/10 border-pos-success text-pos-success shadow-lg shadow-pos-success/10'
                                    : 'bg-pos-dark border-pos-secondary/10 text-pos-secondary hover:border-pos-success/30'
                                }`}
                        >
                            <ArrowUpRight size={18} />
                            <span>Cash In</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setType('cash_out')}
                            className={`flex items-center justify-center space-x-3 py-4 rounded-2xl border-2 transition-all font-black text-xs uppercase tracking-widest ${type === 'cash_out'
                                    ? 'bg-pos-danger/10 border-pos-danger text-pos-danger shadow-lg shadow-pos-danger/10'
                                    : 'bg-pos-dark border-pos-secondary/10 text-pos-secondary hover:border-pos-danger/30'
                                }`}
                        >
                            <ArrowDownRight size={18} />
                            <span>Cash Out</span>
                        </button>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="text-[10px] font-black text-pos-secondary uppercase tracking-widest block mb-2">Transaction Amount</label>
                            <div className="relative">
                                <DollarSign size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-pos-primary" />
                                <input
                                    type="number"
                                    step="0.01"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder="0.00"
                                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl pl-12 pr-5 py-4 text-2xl font-black text-pos-light focus:border-pos-primary outline-none transition-all"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-[10px] font-black text-pos-secondary uppercase tracking-widest block mb-2">Reason / Description</label>
                            <select
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-5 py-4 text-sm font-bold text-pos-light focus:border-pos-primary outline-none transition-all appearance-none"
                            >
                                <option value="">Select Reason...</option>
                                <option value="Till Float Addition">Till Float Addition</option>
                                <option value="Petty Cash">Petty Cash</option>
                                <option value="Expense Payment">Expense Payment</option>
                                <option value="Supplier Cash Payment">Supplier Cash Payment</option>
                                <option value="Cash Removal / Safe Drop">Cash Removal / Safe Drop</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div className="pt-4 border-t border-pos-secondary/10">
                            <label className="text-[10px] font-black text-pos-danger uppercase tracking-widest block mb-2 flex items-center">
                                <ShieldCheck size={12} className="mr-1" />
                                Manager Verification Required
                            </label>
                            <input
                                type="password"
                                value={managerPin}
                                onChange={(e) => setManagerPin(e.target.value)}
                                placeholder="Enter Manager PIN"
                                className="w-full bg-pos-dark border border-pos-danger/20 rounded-2xl px-5 py-4 text-center text-2xl font-black tracking-[1em] text-pos-light focus:border-pos-danger focus:ring-4 focus:ring-pos-danger/5 outline-none transition-all"
                            />
                        </div>
                    </div>

                    {error && (
                        <p className="text-pos-danger text-xs font-bold text-center animate-bounce">{error}</p>
                    )}

                    <button
                        disabled={isSubmitting}
                        className={`w-full py-5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl transition-all flex items-center justify-center space-x-3 ${type === 'cash_in'
                                ? 'bg-pos-success text-white shadow-pos-success/20 hover:bg-pos-success/90'
                                : 'bg-pos-danger text-white shadow-pos-danger/20 hover:bg-pos-danger/90'
                            }`}
                    >
                        {isSubmitting ? <Loader2 className="animate-spin" /> : <DollarSign size={18} />}
                        <span>Confirm {type === 'cash_in' ? 'Addition' : 'Withdrawal'}</span>
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CashTransactionModal;
