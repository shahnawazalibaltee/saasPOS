import React, { useState } from 'react';
import {
    Plus,
    Search,
    Filter,
    Download,
    MoreVertical,
    Package,
    Clock,
    CheckCircle2,
    AlertCircle,
    XCircle,
    TrendingUp,
    FileText
} from 'lucide-react';

const PurchasesPage = () => {
    const [filter, setFilter] = useState('all');

    const purchases = [
        { id: 1, ref: 'PO-20260218-A1', supplier: 'Global Tech Distro', date: '2026-02-18', total: '$8,500', status: 'Ordered', payment: 'Unpaid' },
        { id: 2, ref: 'PO-20260215-B2', supplier: 'Fashion Hub Co', date: '2026-02-15', total: '$12,400', status: 'Received', payment: 'Paid' },
        { id: 3, ref: 'PO-20260210-C3', supplier: 'Swift Food Logistics', date: '2026-02-10', total: '$45,000', status: 'Partial', payment: 'Partial' },
        { id: 4, ref: 'PO-20260205-D4', supplier: 'Eco Wood Furnishings', date: '2026-02-05', total: '$2,100', status: 'Cancelled', payment: 'Unpaid' },
    ];

    const getStatusBadge = (status) => {
        switch (status) {
            case 'Ordered': return 'bg-pos-warning/10 text-pos-warning border-pos-warning/20';
            case 'Partial': return 'bg-pos-info/10 text-pos-info border-pos-info/20';
            case 'Received': return 'bg-pos-success/10 text-pos-success border-pos-success/20';
            case 'Cancelled': return 'bg-pos-danger/10 text-pos-danger border-pos-danger/20';
            default: return 'bg-pos-secondary/10 text-pos-secondary border-pos-secondary/20';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Ordered': return <Clock size={14} />;
            case 'Partial': return <TrendingUp size={14} />;
            case 'Received': return <CheckCircle2 size={14} />;
            case 'Cancelled': return <XCircle size={14} />;
            default: return null;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-pos-secondary" size={18} />
                    <input
                        type="text"
                        placeholder="Search by PO number or supplier..."
                        className="w-full pl-10 pr-4 py-2 bg-pos-terminal/50 border border-pos-secondary/20 rounded-lg text-pos-light focus:outline-none focus:border-pos-primary transition-colors"
                    />
                </div>

                <div className="flex items-center gap-3">
                    <button className="flex items-center space-x-2 px-4 py-2 bg-pos-terminal border border-pos-secondary/20 rounded-lg text-pos-secondary hover:text-pos-light transition-colors">
                        <Filter size={18} />
                        <span>Filter</span>
                    </button>
                    <button className="flex items-center space-x-2 px-6 py-2 bg-pos-primary text-white rounded-lg hover:bg-pos-primary/90 shadow-lg shadow-pos-primary/20 transition-all font-bold">
                        <Plus size={18} />
                        <span>New Purchase</span>
                    </button>
                </div>
            </div>

            <div className="bg-pos-terminal/40 rounded-xl border border-pos-secondary/10 overflow-hidden shadow-xl">
                <table className="w-full text-left">
                    <thead className="bg-pos-terminal/60 text-pos-secondary text-[10px] uppercase font-bold tracking-widest">
                        <tr>
                            <th className="px-6 py-4 font-medium">Reference</th>
                            <th className="px-6 py-4 font-medium">Supplier</th>
                            <th className="px-6 py-4 font-medium">Date</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4 text-center">Grand Total</th>
                            <th className="px-6 py-4 text-center">Payment</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-pos-secondary/10">
                        {purchases.map((p) => (
                            <tr key={p.id} className="hover:bg-pos-secondary/5 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center space-x-3">
                                        <div className="p-2 rounded bg-pos-dark border border-pos-secondary/10">
                                            <FileText size={16} className="text-pos-primary" />
                                        </div>
                                        <span className="text-sm font-bold text-pos-light">{p.ref}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-sm font-medium text-pos-light">{p.supplier}</td>
                                <td className="px-6 py-4 text-xs text-pos-secondary">{p.date}</td>
                                <td className="px-6 py-4">
                                    <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full border text-[10px] font-bold uppercase ${getStatusBadge(p.status)}`}>
                                        {getStatusIcon(p.status)}
                                        <span>{p.status}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-center text-sm font-black text-pos-light">{p.total}</td>
                                <td className="px-6 py-4 text-center">
                                    <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tight ${p.payment === 'Paid' ? 'bg-pos-success text-white' :
                                            p.payment === 'Partial' ? 'bg-pos-info text-white' : 'bg-pos-danger text-white'
                                        }`}>
                                        {p.payment}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end space-x-2">
                                        <button className="text-pos-primary text-xs font-bold hover:underline">
                                            Receive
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
            </div>
        </div>
    );
};

export default PurchasesPage;
