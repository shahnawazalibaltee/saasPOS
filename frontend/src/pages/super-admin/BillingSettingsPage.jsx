import React, { useState, useEffect } from 'react';
import {
    CreditCard,
    Calendar,
    ArrowUpCircle,
    XCircle,
    Download,
    ExternalLink,
    CheckCircle2,
    Clock,
    AlertCircle,
    ShieldCheck
} from 'lucide-react';
import { authFetch } from '../../utils/api';

const BillingSettingsPage = () => {
    const [subscription, setSubscription] = useState(null);
    const [invoices, setInvoices] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchBillingData();
    }, []);

    const fetchBillingData = async () => {
        setIsLoading(true);
        try {
            // In a real app, these would be separate endpoints
            const subRes = await authFetch('/api/billing/current');
            if (subRes.ok) {
                const subData = await subRes.json();
                setSubscription(subData);
            }

            const invRes = await authFetch('/api/billing/invoices');
            if (invRes.ok) {
                const invData = await invRes.json();
                setInvoices(invData);
            }
        } catch (error) {
            console.error('Error fetching billing data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) return <div className="p-10 text-pos-secondary">Loading billing details...</div>;

    return (
        <div className="p-10 space-y-12 animate-in fade-in duration-500">
            {/* Header */}
            <div>
                <h1 className="text-4xl font-black text-white uppercase tracking-tighter italic">Billing <span className="text-pos-primary">& Subscription</span></h1>
                <p className="text-pos-secondary font-bold opacity-60">Manage your plan, payments, and view your invoice history.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Current Plan Card */}
                <div className="lg:col-span-2 bg-pos-terminal border border-pos-secondary/10 rounded-[3rem] p-10 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity">
                        <CreditCard size={120} />
                    </div>

                    <div className="relative space-y-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <span className="bg-pos-primary/10 text-pos-primary text-[10px] font-black px-4 py-1 rounded-full uppercase tracking-widest border border-pos-primary/20">
                                    {subscription?.status === 'active' ? 'Active Plan' : 'Action Required'}
                                </span>
                                <h2 className="text-5xl font-black text-white uppercase tracking-tighter mt-4">{subscription?.plan_name || 'Pro'} Plan</h2>
                            </div>
                            <div className="text-right">
                                <p className="text-pos-secondary text-[10px] font-black uppercase tracking-widest opacity-40">Monthly Charge</p>
                                <p className="text-3xl font-black text-white">${subscription?.price || '59.00'}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-8 py-8 border-y border-pos-secondary/5">
                            <div className="flex items-center space-x-4">
                                <div className="w-12 h-12 bg-pos-dark rounded-2xl flex items-center justify-center text-pos-secondary">
                                    <Calendar size={20} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-pos-secondary uppercase tracking-widest opacity-40">Next Renewal</p>
                                    <p className="text-pos-light font-bold">{subscription?.next_billing || 'March 19, 2026'}</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-4">
                                <div className="w-12 h-12 bg-pos-dark rounded-2xl flex items-center justify-center text-pos-secondary">
                                    <CheckCircle2 size={20} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-pos-secondary uppercase tracking-widest opacity-40">Payment Method</p>
                                    <p className="text-pos-light font-bold">•••• 4242 (Visa)</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex space-x-4">
                            <button className="flex-1 bg-pos-primary text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-pos-primary/90 transition-all shadow-xl shadow-pos-primary/20 flex items-center justify-center space-x-3">
                                <ArrowUpCircle size={18} />
                                <span>Upgrade Plan</span>
                            </button>
                            <button className="px-8 border border-pos-secondary/10 text-pos-secondary py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-pos-danger/10 hover:text-pos-danger hover:border-pos-danger/20 transition-all flex items-center space-x-3">
                                <XCircle size={18} />
                                <span>Cancel</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Quick Support / Status */}
                <div className="bg-pos-dark/40 border border-pos-secondary/10 rounded-[3rem] p-10 flex flex-col justify-between">
                    <div className="space-y-6">
                        <div className="w-14 h-14 bg-pos-success/10 rounded-2xl flex items-center justify-center text-pos-success">
                            <ShieldCheck size={28} />
                        </div>
                        <h3 className="text-xl font-black text-white uppercase tracking-tighter leading-tight">Your account is fully compliant.</h3>
                        <p className="text-pos-secondary text-sm font-bold opacity-60">Automatic renewals are enabled. You will be notified 3 days before any charge.</p>
                    </div>
                    <button className="w-full text-pos-primary font-black uppercase text-xs tracking-widest flex items-center justify-center space-x-2 py-4 border-t border-pos-secondary/5 mt-8">
                        <span>Billing Help Center</span>
                        <ExternalLink size={14} />
                    </button>
                </div>
            </div>

            {/* Invoices Table */}
            <div className="space-y-6">
                <h3 className="text-xl font-black text-white uppercase tracking-tighter">Invoicing History</h3>
                <div className="bg-pos-terminal border border-pos-secondary/10 rounded-[2.5rem] overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-pos-dark/50 border-b border-pos-secondary/5">
                                <th className="px-8 py-5 text-[10px] font-black text-pos-secondary uppercase tracking-widest">Invoice Date</th>
                                <th className="px-8 py-5 text-[10px] font-black text-pos-secondary uppercase tracking-widest">Plan</th>
                                <th className="px-8 py-5 text-[10px] font-black text-pos-secondary uppercase tracking-widest">Amount</th>
                                <th className="px-8 py-5 text-[10px] font-black text-pos-secondary uppercase tracking-widest">Status</th>
                                <th className="px-8 py-5 text-[10px] font-black text-pos-secondary uppercase tracking-widest text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-pos-secondary/5">
                            {(invoices.length > 0 ? invoices : [
                                { date: '2026-02-19', plan: 'Pro Monthly', amount: '59.00', status: 'Paid' },
                                { date: '2026-01-19', plan: 'Pro Monthly', amount: '59.00', status: 'Paid' },
                            ]).map((inv, idx) => (
                                <tr key={idx} className="hover:bg-pos-dark/20 transition-colors">
                                    <td className="px-8 py-6 font-bold text-pos-light text-sm">{inv.date}</td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center space-x-2">
                                            <div className="w-2 h-2 rounded-full bg-pos-primary" />
                                            <span className="font-bold text-white text-sm">{inv.plan}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 font-black text-pos-light text-sm">${inv.amount}</td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center space-x-2 text-pos-success font-black text-[10px] uppercase tracking-widest">
                                            <CheckCircle2 size={14} />
                                            <span>{inv.status}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <button className="p-3 text-pos-secondary hover:text-pos-primary transition-colors">
                                            <Download size={20} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default BillingSettingsPage;
