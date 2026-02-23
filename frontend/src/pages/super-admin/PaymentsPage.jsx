import React, { useState } from 'react';
import {
    DollarSign,
    Search,
    Filter,
    Download,
    MoreVertical,
    CheckCircle2,
    Clock,
    AlertCircle,
    ChevronRight,
    ExternalLink
} from 'lucide-react';

const PaymentsPage = () => {
    const [searchTerm, setSearchTerm] = useState('');

    const payments = [
        { id: 'PAY-1001', tenant: 'Acme Supermarket', amount: '$199.00', status: 'Success', date: '2026-02-18', method: 'Visa ending in 4242' },
        { id: 'PAY-1002', tenant: 'Best Buy Fast Food', amount: '$59.00', status: 'Success', date: '2026-02-17', method: 'Mastercard ending in 8899' },
        { id: 'PAY-1003', tenant: 'Corner Bakery', amount: '$29.00', status: 'Pending', date: '2026-02-17', method: 'Bank Transfer' },
        { id: 'PAY-1004', tenant: 'Downtown Electronics', amount: '$59.00', status: 'Failed', date: '2026-02-16', method: 'Visa ending in 1111' },
        { id: 'PAY-1005', tenant: 'Go Green Groceries', amount: '$199.00', status: 'Success', date: '2026-02-15', method: 'Visa ending in 4242' },
    ];

    const getStatusStyles = (status) => {
        switch (status) {
            case 'Success': return 'bg-pos-success/10 text-pos-success border-pos-success/20';
            case 'Pending': return 'bg-pos-warning/10 text-pos-warning border-pos-warning/20';
            case 'Failed': return 'bg-pos-danger/10 text-pos-danger border-pos-danger/20';
            default: return 'bg-pos-secondary/10 text-pos-secondary border-pos-secondary/20';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Success': return <CheckCircle2 size={12} />;
            case 'Pending': return <Clock size={12} />;
            case 'Failed': return <AlertCircle size={12} />;
            default: return null;
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-pos-secondary" size={18} />
                    <input
                        type="text"
                        placeholder="Search by ID, business or amount..."
                        className="w-full pl-10 pr-4 py-2.5 bg-pos-terminal/50 border border-pos-secondary/20 rounded-xl text-pos-light focus:outline-none focus:border-pos-primary transition-all font-medium"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="flex items-center gap-3">
                    <button className="flex items-center space-x-2 px-4 py-2.5 bg-pos-terminal border border-pos-secondary/20 rounded-xl text-pos-secondary hover:text-pos-light transition-all">
                        <Filter size={18} />
                        <span className="text-sm font-bold uppercase tracking-widest">Filter</span>
                    </button>
                    <button className="flex items-center space-x-2 px-4 py-2.5 bg-pos-terminal border border-pos-secondary/20 rounded-xl text-pos-secondary hover:text-pos-light transition-all">
                        <Download size={18} />
                        <span className="text-sm font-bold uppercase tracking-widest">Export CSV</span>
                    </button>
                </div>
            </div>

            <div className="bg-pos-terminal/40 rounded-2xl border border-pos-secondary/10 overflow-hidden shadow-2xl backdrop-blur-sm">
                <table className="w-full text-left">
                    <thead className="bg-pos-terminal/60 text-pos-secondary text-[10px] font-black uppercase tracking-[0.2em]">
                        <tr>
                            <th className="px-6 py-5">Transaction ID</th>
                            <th className="px-6 py-5">Business / Tenant</th>
                            <th className="px-6 py-5">Amount</th>
                            <th className="px-6 py-5">Payment Method</th>
                            <th className="px-6 py-5">Status</th>
                            <th className="px-6 py-5">Date</th>
                            <th className="px-6 py-5 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-pos-secondary/5">
                        {payments.map((payment) => (
                            <tr key={payment.id} className="hover:bg-pos-secondary/5 transition-colors group">
                                <td className="px-6 py-4 font-mono text-xs text-pos-primary font-bold">
                                    {payment.id}
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-8 h-8 rounded-lg bg-pos-dark flex items-center justify-center border border-pos-secondary/10">
                                            <DollarSign size={16} className="text-pos-secondary" />
                                        </div>
                                        <p className="text-sm font-bold text-pos-light">{payment.tenant}</p>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="text-sm font-black text-pos-light">{payment.amount}</span>
                                </td>
                                <td className="px-6 py-4 text-xs font-medium text-pos-secondary">
                                    {payment.method}
                                </td>
                                <td className="px-6 py-4">
                                    <div className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest ${getStatusStyles(payment.status)}`}>
                                        {getStatusIcon(payment.status)}
                                        <span>{payment.status}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-xs font-bold text-pos-secondary">
                                    {payment.date}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end space-x-2">
                                        <button title="View Receipt" className="p-2 text-pos-secondary hover:text-pos-primary hover:bg-pos-primary/10 rounded-lg transition-all">
                                            <ExternalLink size={16} />
                                        </button>
                                        <button className="p-2 text-pos-secondary hover:text-pos-light hover:bg-pos-secondary/20 rounded-lg transition-all">
                                            <MoreVertical size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <div className="p-5 border-t border-pos-secondary/5 bg-pos-terminal/20 flex items-center justify-between">
                    <p className="text-[10px] font-bold text-pos-secondary uppercase tracking-widest">Showing 5 of 14,248 transactions</p>
                    <div className="flex items-center space-x-2">
                        <button className="px-4 py-1.5 bg-pos-dark border border-pos-secondary/10 text-[10px] font-black uppercase tracking-widest rounded-lg hover:border-pos-primary transition-all disabled:opacity-30" disabled>Prev</button>
                        <button className="px-4 py-1.5 bg-pos-dark border border-pos-secondary/10 text-[10px] font-black uppercase tracking-widest rounded-lg hover:border-pos-primary transition-all">Next</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentsPage;
