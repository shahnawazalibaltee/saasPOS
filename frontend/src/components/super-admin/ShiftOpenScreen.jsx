import React, { useState, useEffect } from 'react';
import { useShift } from '../../context/ShiftContext';
import { Layout, Calculator, DollarSign, Wallet, FileText, Loader2 } from 'lucide-react';
import { authFetch } from '../../utils/api';

const ShiftOpenScreen = () => {
    const { openShift } = useShift();
    const [registers, setRegisters] = useState([]);
    const [selectedRegister, setSelectedRegister] = useState('');
    const [openingCash, setOpeningCash] = useState('0');
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [debugInfo, setDebugInfo] = useState('Fetching...');

    useEffect(() => {
        const fetchRegisters = async () => {
            try {
                const res = await authFetch('/api/admin/registers');
                setDebugInfo(`Status: ${res.status}`);
                if (res.ok) {
                    const data = await res.json();
                    setRegisters(data || []);
                    setDebugInfo(`Loaded ${data?.length || 0} registers`);
                } else {
                    setDebugInfo(`Error: ${res.status}`);
                }
            } catch (error) {
                console.error('Error fetching registers:', error);
                setDebugInfo(`Error: ${error.message}`);
            }
        };
        fetchRegisters();
    }, []);

    const denoms = [100, 50, 20, 10, 5, 2, 1, 0.5, 0.25, 0.1, 0.05, 0.01];
    const [counts, setCounts] = useState({});

    const updateCount = (denom, count) => {
        const newCounts = { ...counts, [denom]: parseInt(count) || 0 };
        setCounts(newCounts);
        const total = Object.entries(newCounts).reduce((acc, [d, c]) => acc + (parseFloat(d) * c), 0);
        setOpeningCash(total.toFixed(2));
    };

    const handleOpen = async () => {
        if (!selectedRegister) return alert('Please select a register.');
        setIsSubmitting(true);
        const result = await openShift(selectedRegister, parseFloat(openingCash), notes);
        if (!result.success) {
            alert(result.message);
        }
        setIsSubmitting(false);
    };

    return (
        <div className="fixed inset-0 bg-pos-dark/95 backdrop-blur-xl z-[100] flex items-center justify-center p-6">
            <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 bg-pos-terminal border border-pos-secondary/10 rounded-3xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">

                {/* Left Side: Setup */}
                <div className="p-10 space-y-8">
                    <div>
                        <h2 className="text-3xl font-black text-pos-primary uppercase tracking-tighter">Open New Shift</h2>
                        <p className="text-pos-secondary text-sm mt-1">Select register and record opening balance.</p>
                        <p className="text-[10px] text-pos-primary/50 mt-1 uppercase font-bold tracking-widest">{debugInfo}</p>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <label className="text-xs font-bold text-pos-secondary uppercase tracking-widest block mb-2">Register</label>
                            <select
                                value={selectedRegister}
                                onChange={(e) => setSelectedRegister(e.target.value)}
                                className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-5 py-4 text-pos-light focus:border-pos-primary/50 outline-none transition-all font-bold appearance-none"
                            >
                                <option value="">Select a Register...</option>
                                {registers.map(reg => (
                                    <option key={reg.id} value={reg.id}>{reg.name} ({reg.warehouse?.name})</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-pos-secondary uppercase tracking-widest block mb-2">Opening Cash (Total)</label>
                            <div className="relative">
                                <DollarSign size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-pos-primary" />
                                <input
                                    type="number"
                                    value={openingCash}
                                    onChange={(e) => setOpeningCash(e.target.value)}
                                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl pl-12 pr-5 py-4 text-3xl font-black text-pos-light focus:border-pos-primary/50 outline-none transition-all"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-pos-secondary uppercase tracking-widest block mb-2">Notes</label>
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Optional notes for this shift..."
                                className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-5 py-4 text-pos-light focus:border-pos-primary/50 outline-none transition-all font-medium h-24 resize-none"
                            />
                        </div>
                    </div>

                    <button
                        onClick={handleOpen}
                        disabled={isSubmitting}
                        className="w-full py-5 bg-pos-primary text-white rounded-2xl font-black text-xl uppercase tracking-widest shadow-lg shadow-pos-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center space-x-3 disabled:opacity-50"
                    >
                        {isSubmitting ? <Loader2 className="animate-spin" /> : <Layout size={24} />}
                        <span>Open Shift</span>
                    </button>
                </div>

                {/* Right Side: Denomination Counter */}
                <div className="bg-pos-dark/50 p-10 border-l border-pos-secondary/5">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-lg font-bold text-pos-light">Cash Counter</h3>
                            <p className="text-xs text-pos-secondary">Tally up physical cash by unit.</p>
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-pos-primary/10 flex items-center justify-center text-pos-primary">
                            <Calculator size={24} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 h-[400px] overflow-y-auto no-scrollbar pr-2">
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
                            <span className="text-xs font-bold text-pos-secondary uppercase tracking-widest">Calculated Total</span>
                            <span className="text-4xl font-black text-pos-primary tracking-tighter">${openingCash}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ShiftOpenScreen;
