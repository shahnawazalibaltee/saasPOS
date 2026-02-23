import React, { useState, useEffect } from 'react';
import { useShift } from '../../context/ShiftContext';
import { Clock, DollarSign, CreditCard, ChevronDown, LogOut, ArrowUpRight, ArrowDownRight, User, Wallet } from 'lucide-react';


const ShiftDashboardWidget = () => {
    const { currentShift, shiftStats, refreshShiftStatus } = useShift();
    const [duration, setDuration] = useState('00:00:00');

    useEffect(() => {
        if (!currentShift) return;

        const interval = setInterval(() => {
            const start = new Date(currentShift.opened_at);
            const now = new Date();
            const diff = now - start;

            const hours = Math.floor(diff / 3600000).toString().padStart(2, '0');
            const mins = Math.floor((diff % 3600000) / 60000).toString().padStart(2, '0');
            const secs = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');

            setDuration(`${hours}:${mins}:${secs}`);
        }, 1000);

        return () => clearInterval(interval);
    }, [currentShift]);

    if (!currentShift) return null;

    return (
        <div className="flex items-center space-x-6 bg-pos-dark/40 backdrop-blur-md border border-pos-secondary/10 px-6 py-2 rounded-2xl shadow-xl">
            {/* Shift Timer */}
            <div className="flex items-center space-x-3 pr-6 border-r border-pos-secondary/10">
                <div className="w-10 h-10 rounded-xl bg-pos-primary/10 flex items-center justify-center text-pos-primary relative overflow-hidden group">
                    <div className="absolute inset-0 bg-pos-primary opacity-0 group-hover:opacity-10 transition-opacity"></div>
                    <Clock size={20} className="animate-pulse" />
                </div>
                <div>
                    <span className="text-[10px] font-black text-pos-secondary uppercase tracking-tighter block">Shift Duration</span>
                    <span className="text-sm font-black text-pos-light font-mono">{duration}</span>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="flex items-center space-x-8 px-2">
                <div className="group cursor-help relative">
                    <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 rounded-lg bg-pos-success/10 flex items-center justify-center text-pos-success">
                            <DollarSign size={16} />
                        </div>
                        <div>
                            <span className="text-[9px] font-bold text-pos-secondary uppercase tracking-tighter block">Cash</span>
                            <span className="text-xs font-black text-pos-success">${shiftStats?.cash_sales?.toFixed(2) || '0.00'}</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-lg bg-pos-primary/10 flex items-center justify-center text-pos-primary">
                        <CreditCard size={16} />
                    </div>
                    <div>
                        <span className="text-[9px] font-bold text-pos-secondary uppercase tracking-tighter block">Card</span>
                        <span className="text-xs font-black text-pos-primary">${shiftStats?.card_sales?.toFixed(2) || '0.00'}</span>
                    </div>
                </div>

                <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-lg bg-pos-terminal flex items-center justify-center text-pos-secondary border border-pos-secondary/10">
                        <Wallet size={16} />
                    </div>
                    <div>
                        <span className="text-[9px] font-bold text-pos-secondary uppercase tracking-tighter block">Expected Cash</span>
                        <span className="text-xs font-black text-pos-light">${shiftStats?.expected_cash_in_drawer?.toFixed(2) || '0.00'}</span>
                    </div>
                </div>
            </div>

            {/* Cash Movements Indicator */}
            <div className="flex items-center space-x-2 px-4 py-1.5 bg-pos-dark/60 rounded-xl border border-pos-secondary/5">
                <div className="flex items-center space-x-3 text-[10px] font-black uppercase tracking-tighter">
                    <div className="flex items-center text-pos-success">
                        <ArrowUpRight size={12} className="mr-0.5" />
                        <span>${shiftStats?.cash_in || 0}</span>
                    </div>
                    <div className="flex items-center text-pos-danger">
                        <ArrowDownRight size={12} className="mr-0.5" />
                        <span>${shiftStats?.cash_out || 0}</span>
                    </div>
                </div>
            </div>

            {/* Cashier Info */}
            <div className="pl-6 border-l border-pos-secondary/10 flex items-center space-x-3">
                <div className="text-right">
                    <span className="text-[10px] font-black text-pos-secondary uppercase tracking-tighter block leading-none">{currentShift.register?.name}</span>
                    <span className="text-xs font-bold text-pos-light">{currentShift.user?.name}</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-pos-secondary/20 flex items-center justify-center text-pos-secondary border border-pos-secondary/10">
                    <User size={16} />
                </div>
            </div>
        </div>
    );
};

export default ShiftDashboardWidget;
