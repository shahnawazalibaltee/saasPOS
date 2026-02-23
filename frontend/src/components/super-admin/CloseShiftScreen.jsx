import React, { useState, useEffect } from 'react';
import { useShift } from '../../context/ShiftContext';
import { Calculator, DollarSign, AlertCircle, FileText, Loader2, CheckCircle2, X, LogOut } from 'lucide-react';

const CloseShiftScreen = ({ isOpen, onClose }) => {
    const { currentShift, shiftStats, closeShift } = useShift();
    const [countedCash, setCountedCash] = useState('0');
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDone, setIsDone] = useState(false);

    const denoms = [100, 50, 20, 10, 5, 2, 1, 0.5, 0.25, 0.1, 0.05, 0.01];
    const [counts, setCounts] = useState({});

    const updateCount = (denom, count) => {
        const newCounts = { ...counts, [denom]: parseInt(count) || 0 };
        setCounts(newCounts);
        const total = Object.entries(newCounts).reduce((acc, [d, c]) => acc + (parseFloat(d) * c), 0);
        setCountedCash(total.toFixed(2));
    };

    const expected = shiftStats?.expected_cash_in_drawer || 0;
    const discrepancy = parseFloat(countedCash) - expected;

    const handleClose = async () => {
        if (!window.confirm('Are you sure you want to close this shift?')) return;
        setIsSubmitting(true);
        const result = await closeShift({
            closing_cash_counted: parseFloat(countedCash),
            denominations_json: counts,
            notes
        });
        if (result.success) {
            setIsDone(true);
        }
        setIsSubmitting(false);
    };

    if (!isOpen) return null;

    if (isDone) {
        return (
            <div className="fixed inset-0 bg-pos-dark/95 backdrop-blur-xl z-[120] flex items-center justify-center p-6">
                <div className="w-full max-w-md bg-pos-terminal border border-pos-secondary/10 rounded-3xl p-10 text-center space-y-6 shadow-2xl">
                    <div className="w-20 h-20 bg-pos-success/10 rounded-full flex items-center justify-center text-pos-success mx-auto">
                        <CheckCircle2 size={40} />
                    </div>
                    <h2 className="text-2xl font-black text-pos-light uppercase tracking-tighter">Shift Closed</h2>
                    <p className="text-pos-secondary text-sm">The shift has been successfully reconciled and closed. Z-Report is available in the activity log.</p>
                    <button
                        onClick={() => { setIsDone(false); onClose(); }}
                        className="w-full py-4 bg-pos-primary text-white rounded-2xl font-bold uppercase tracking-widest shadow-lg shadow-pos-primary/20"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-pos-dark/95 backdrop-blur-xl z-[120] flex items-center justify-center p-6">
            <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8 bg-pos-terminal border border-pos-secondary/10 rounded-3xl overflow-hidden shadow-2xl">

                {/* Left Side: Reconciliation */}
                <div className="p-10 space-y-8 overflow-y-auto max-h-[90vh] custom-scrollbar">
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-3xl font-black text-pos-danger uppercase tracking-tighter">Closing Shift</h2>
                            <p className="text-pos-secondary text-sm mt-1">Verify totals and reconcile cash drawer.</p>
                        </div>
                        <button onClick={onClose} className="p-2 text-pos-secondary hover:text-pos-danger transition-colors">
                            <X size={24} />
                        </button>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-pos-dark p-6 rounded-2xl border border-pos-secondary/10">
                            <span className="text-[10px] font-black text-pos-secondary uppercase tracking-widest block mb-1">Expected Cash</span>
                            <span className="text-2xl font-black text-pos-light">${expected.toFixed(2)}</span>
                        </div>
                        <div className={`p-6 rounded-2xl border-2 transition-all ${discrepancy === 0 ? 'bg-pos-success/5 border-pos-success/20 text-pos-success' :
                            discrepancy > 0 ? 'bg-pos-primary/5 border-pos-primary/20 text-pos-primary' :
                                'bg-pos-danger/5 border-pos-danger/20 text-pos-danger'
                            }`}>
                            <span className="text-[10px] font-black opacity-60 uppercase tracking-widest block mb-1">Discrepancy</span>
                            <span className="text-2xl font-black">${discrepancy.toFixed(2)}</span>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <label className="text-xs font-bold text-pos-secondary uppercase tracking-widest block mb-2">Counted Cash</label>
                            <div className="relative">
                                <DollarSign size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-pos-primary" />
                                <input
                                    type="number"
                                    value={countedCash}
                                    readOnly
                                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl pl-12 pr-5 py-4 text-3xl font-black text-pos-light outline-none"
                                />
                                {Math.abs(discrepancy) > 0 && (
                                    <div className="absolute right-5 top-1/2 -translate-y-1/2 flex items-center text-pos-danger bg-pos-danger/10 px-3 py-1 rounded-lg">
                                        <AlertCircle size={14} className="mr-1.5" />
                                        <span className="text-[10px] font-bold uppercase">Discrepancy Detected</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-pos-secondary uppercase tracking-widest block mb-2">Shift Summary Notes</label>
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Any reasons for discrepancies or shift highlights..."
                                className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-5 py-4 text-pos-light focus:border-pos-primary outline-none transition-all font-medium h-24 resize-none"
                            />
                        </div>

                        <div className="p-4 bg-pos-dark/50 rounded-2xl border border-pos-secondary/10 space-y-3">
                            <div className="flex justify-between text-xs">
                                <span className="text-pos-secondary">Cash Sales</span>
                                <span className="font-bold text-pos-light">${shiftStats?.cash_sales?.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-xs font-bold pt-2 border-t border-pos-secondary/5">
                                <span className="text-pos-secondary">Non-Cash Sales</span>
                                <span className="text-pos-primary">${(shiftStats?.total_sales - shiftStats?.cash_sales).toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={handleClose}
                        disabled={isSubmitting}
                        className="w-full py-5 bg-pos-danger text-white rounded-2xl font-black text-xl uppercase tracking-widest shadow-lg shadow-pos-danger/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center space-x-3 disabled:opacity-50"
                    >
                        {isSubmitting ? <Loader2 className="animate-spin" /> : <LogOut size={24} />}
                        <span>Close shift & Finalize</span>
                    </button>
                </div>

                {/* Right Side: Final Count */}
                <div className="bg-pos-dark/50 p-10 border-l border-pos-secondary/5 flex flex-col">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-lg font-bold text-pos-light">Final Cash Count</h3>
                            <p className="text-xs text-pos-secondary">Enter physical counts for Z-Report.</p>
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-pos-danger/10 flex items-center justify-center text-pos-danger">
                            <Calculator size={24} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 overflow-y-auto no-scrollbar pr-2 flex-1">
                        {denoms.map(denom => (
                            <div key={denom} className="bg-pos-dark border border-pos-secondary/10 rounded-2xl p-4 flex flex-col space-y-2">
                                <span className="text-[10px] font-black text-pos-secondary uppercase tracking-tighter">
                                    ${denom} {denom >= 1 ? 'Notes' : 'Coins'}
                                </span>
                                <input
                                    type="number"
                                    min="0"
                                    placeholder="0"
                                    className="bg-transparent text-xl font-black text-pos-light border-b border-pos-secondary/20 outline-none focus:border-pos-primary"
                                    onChange={(e) => updateCount(denom, e.target.value)}
                                />
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 pt-6 border-t border-pos-secondary/10">
                        <div className="flex justify-between items-end">
                            <span className="text-xs font-bold text-pos-secondary uppercase tracking-widest">Counted Total</span>
                            <span className="text-4xl font-black text-pos-danger tracking-tighter">${countedCash}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CloseShiftScreen;
