import React, { useState } from 'react';
import {
    ArrowLeft,
    CreditCard,
    DollarSign,
    Calendar,
    Plus,
    Download,
    AlertCircle,
    Clock,
    CheckCircle2,
    TrendingUp,
    FileText
} from 'lucide-react';

const SupplierDetailPage = () => {
    const [activeTab, setActiveTab] = useState('ledger');

    const supplier = {
        name: 'Global Tech Distro',
        contact: 'Mark Wilson',
        email: 'mark@globaltech.com',
        phone: '+1 234 567 890',
        address: '254 Tech Avenue, Silicon Valley, CA',
        purchases_total: '$54,200',
        paid_total: '$41,800',
        balance: '$12,400',
    };

    const ledger = [
        { date: '2026-02-18', type: 'Payment', ref: 'PAY-1284', debit: '-', credit: '$2,000', balance: '$12,400' },
        { date: '2026-02-15', type: 'Purchase', ref: 'PO-20260215-A1', debit: '$8,500', credit: '-', balance: '$14,400' },
        { date: '2026-02-01', type: 'Payment', ref: 'PAY-1192', debit: '-', credit: '$5,000', balance: '$5,900' },
        { date: '2026-01-20', type: 'Purchase', ref: 'PO-20260120-B5', debit: '$10,900', credit: '-', balance: '$10,900' },
    ];

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <button className="flex items-center space-x-2 text-pos-secondary hover:text-pos-light transition-colors">
                    <ArrowLeft size={18} />
                    <span>Back to Suppliers</span>
                </button>
                <div className="flex items-center gap-3">
                    <button className="flex items-center space-x-2 px-4 py-2 bg-pos-terminal border border-pos-secondary/20 text-pos-light rounded-lg text-sm hover:bg-pos-secondary/10 transition-all">
                        <Download size={16} />
                        <span>Export PDF</span>
                    </button>
                    <button className="flex items-center space-x-2 px-6 py-2 bg-pos-primary text-white rounded-lg hover:bg-pos-primary/90 shadow-lg shadow-pos-primary/20 transition-all font-bold">
                        <DollarSign size={16} />
                        <span>Record Payment</span>
                    </button>
                </div>
            </div>

            {/* Profile Header Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-1 bg-pos-terminal/40 rounded-2xl border border-pos-secondary/10 p-6 flex flex-col items-center">
                    <div className="w-20 h-20 rounded-full bg-pos-primary/20 border-4 border-pos-dark flex items-center justify-center text-pos-primary mb-4 shadow-xl">
                        <User size={40} />
                    </div>
                    <h3 className="text-xl font-bold text-pos-light">{supplier.name}</h3>
                    <p className="text-xs text-pos-secondary mt-1">{supplier.contact}</p>
                    <div className="mt-6 w-full space-y-4 pt-6 border-t border-pos-secondary/10">
                        <div className="flex items-center space-x-3 text-xs text-pos-secondary">
                            <Mail size={14} className="text-pos-primary" />
                            <span>{supplier.email}</span>
                        </div>
                        <div className="flex items-center space-x-3 text-xs text-pos-secondary">
                            <Phone size={14} className="text-pos-primary" />
                            <span>{supplier.phone}</span>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-pos-terminal/40 rounded-2xl border border-pos-secondary/10 p-6 flex flex-col justify-between">
                        <div>
                            <p className="text-[10px] text-pos-secondary uppercase font-black">Total Purchases</p>
                            <h4 className="text-2xl font-black mt-2 text-pos-light">{supplier.purchases_total}</h4>
                        </div>
                        <div className="flex items-center text-xs text-pos-success mt-4">
                            <TrendingUp size={14} className="mr-1" />
                            <span>12 orders total</span>
                        </div>
                    </div>
                    <div className="bg-pos-terminal/40 rounded-2xl border border-pos-secondary/10 p-6 flex flex-col justify-between">
                        <div>
                            <p className="text-[10px] text-pos-secondary uppercase font-black">Total Paid</p>
                            <h4 className="text-2xl font-black mt-2 text-pos-success">{supplier.paid_total}</h4>
                        </div>
                        <div className="flex items-center text-xs text-pos-secondary mt-4">
                            <CheckCircle2 size={14} className="mr-1" />
                            <span>8 payments recorded</span>
                        </div>
                    </div>
                    <div className="bg-pos-dark rounded-2xl border-2 border-pos-danger/40 p-6 flex flex-col justify-between shadow-lg shadow-pos-danger/5">
                        <div>
                            <p className="text-[10px] text-pos-danger uppercase font-black animate-pulse">Balance Due</p>
                            <h4 className="text-3xl font-black mt-2 text-pos-light">{supplier.balance}</h4>
                        </div>
                        <div className="flex items-center text-xs text-pos-danger mt-4 font-bold">
                            <AlertCircle size={14} className="mr-1" />
                            <span>Payment Overdue</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Ledger Tabs */}
            <div className="bg-pos-terminal/40 rounded-2xl border border-pos-secondary/10 overflow-hidden shadow-2xl">
                <div className="flex items-center space-x-2 border-b border-pos-secondary/10 px-6 bg-pos-terminal/60">
                    {['ledger', 'purchases', 'payments'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-6 py-4 text-xs font-black uppercase tracking-widest transition-all border-b-2 ${activeTab === tab ? 'border-pos-primary text-pos-primary' : 'border-transparent text-pos-secondary hover:text-pos-light'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                <div className="p-0">
                    <table className="w-full text-left">
                        <thead className="bg-pos-terminal/20 text-pos-secondary text-[10px] uppercase font-bold tracking-widest">
                            <tr>
                                <th className="px-6 py-4">Date</th>
                                <th className="px-6 py-4">Type</th>
                                <th className="px-6 py-4">Reference</th>
                                <th className="px-6 py-4 text-center">Debit (+)</th>
                                <th className="px-6 py-4 text-center">Credit (-)</th>
                                <th className="px-6 py-4 text-right">Balance</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-pos-secondary/10">
                            {ledger.map((item, i) => (
                                <tr key={i} className="hover:bg-pos-secondary/5 transition-colors">
                                    <td className="px-6 py-4 text-sm text-pos-secondary">{item.date}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase ${item.type === 'Purchase' ? 'bg-pos-info/10 text-pos-info' : 'bg-pos-success/10 text-pos-success'}`}>
                                            {item.type}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm font-mono text-pos-light">{item.ref}</td>
                                    <td className="px-6 py-4 text-center text-sm font-bold text-pos-danger">{item.debit}</td>
                                    <td className="px-6 py-4 text-center text-sm font-bold text-pos-success">{item.credit}</td>
                                    <td className="px-6 py-4 text-right text-sm font-black text-pos-light">{item.balance}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default SupplierDetailPage;
