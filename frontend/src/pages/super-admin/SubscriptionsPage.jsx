import React, { useState } from 'react';
import {
    CreditCard,
    Calendar,
    Search,
    Filter,
    Download,
    AlertCircle,
    CheckCircle2,
    Clock,
    ArrowRight
} from 'lucide-react';
import { authFetch } from '../../utils/api';

const SubscriptionsPage = () => {
    const [filter, setFilter] = useState('all');
    const [subscriptions, setSubscriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    React.useEffect(() => {
        fetchSubscriptions();
    }, [filter]);

    const fetchSubscriptions = async () => {
        setLoading(true);
        try {
            const statusParam = filter !== 'all' ? `?status=${filter}` : '';
            const response = await authFetch(`/api/super-admin/subscriptions${statusParam}`);
            if (response.ok) {
                const result = await response.json();
                setSubscriptions(result.data || []);
            }
        } catch (err) {
            setError('Failed to fetch subscriptions');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusIcon = (status) => {
        const s = status.toLowerCase();
        if (s === 'active') return <CheckCircle2 size={16} className="text-pos-success" />;
        if (s.includes('expiring')) return <Clock size={16} className="text-pos-warning" />;
        if (s === 'expired' || s === 'cancelled') return <AlertCircle size={16} className="text-pos-danger" />;
        return null;
    };

    const getStatusBadge = (status) => {
        const s = status.toLowerCase();
        if (s === 'active') return 'bg-pos-success/10 text-pos-success';
        if (s.includes('expiring')) return 'bg-pos-warning/10 text-pos-warning';
        if (s === 'expired' || s === 'cancelled') return 'bg-pos-danger/10 text-pos-danger';
        return 'bg-pos-secondary/10 text-pos-secondary';
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center space-x-2">
                    {['all', 'active', 'expiring', 'expired'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${filter === f
                                ? 'bg-pos-primary text-white shadow-lg shadow-pos-primary/10'
                                : 'text-pos-secondary hover:text-pos-light hover:bg-pos-secondary/10'
                                }`}
                        >
                            {f.replace('-', ' ')}
                        </button>
                    ))}
                </div>

                <button className="flex items-center space-x-2 px-4 py-2 bg-pos-terminal border border-pos-secondary/20 rounded-lg text-pos-secondary hover:text-pos-light transition-colors">
                    <Download size={18} />
                    <span>Export CSV</span>
                </button>
            </div>

            <div className="bg-pos-terminal/40 rounded-xl border border-pos-secondary/10 overflow-hidden shadow-xl">
                <table className="w-full text-left">
                    <thead className="bg-pos-terminal/60 text-pos-secondary text-xs uppercase tracking-wider">
                        <tr>
                            <th className="px-6 py-4 font-medium">Tenant</th>
                            <th className="px-6 py-4 font-medium">Plan & Billing</th>
                            <th className="px-6 py-4 font-medium">Period</th>
                            <th className="px-6 py-4 font-medium">Status</th>
                            <th className="px-6 py-4 font-medium text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-pos-secondary/10">
                        {loading ? (
                            <tr>
                                <td colSpan="5" className="px-6 py-12 text-center text-pos-secondary italic text-sm">
                                    Loading subscriptions...
                                </td>
                            </tr>
                        ) : subscriptions.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="px-6 py-12 text-center text-pos-secondary italic text-sm">
                                    No subscriptions found.
                                </td>
                            </tr>
                        ) : (
                            subscriptions.map((sub) => (
                                <tr key={sub.id} className="hover:bg-pos-secondary/5 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center space-x-3">
                                            <div className="p-2 rounded-lg bg-pos-dark border border-pos-secondary/20 text-pos-primary">
                                                <CreditCard size={18} />
                                            </div>
                                            <span className="text-sm font-semibold text-pos-light">{sub.tenant?.business_name || 'N/A'}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div>
                                            <p className="text-xs font-bold text-pos-light uppercase tracking-tight">{sub.plan?.name || 'N/A'}</p>
                                            <p className="text-[10px] text-pos-secondary mt-0.5">{sub.type} Billing</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center space-x-2 text-xs text-pos-secondary">
                                            <span>{new Date(sub.start_date).toLocaleDateString()}</span>
                                            <ArrowRight size={12} className="text-pos-secondary/40" />
                                            <span className={sub.status.toLowerCase().includes('expiring') ? 'text-pos-warning font-bold' : ''}>
                                                {new Date(sub.end_date).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-lg text-[10px] font-bold uppercase ${getStatusBadge(sub.status)}`}>
                                            {getStatusIcon(sub.status)}
                                            <span>{sub.status}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button className="text-pos-primary text-xs font-bold hover:underline">
                                            Manage
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Manual Subscription Alert */}
            <div className="p-6 bg-pos-primary/10 border border-pos-primary/20 rounded-xl flex items-start space-x-4">
                <div className="p-2 bg-pos-primary/20 rounded-lg text-pos-primary">
                    <Calendar size={24} />
                </div>
                <div>
                    <h4 className="font-bold text-pos-light">Manual Override?</h4>
                    <p className="text-sm text-pos-secondary mt-1 max-w-2xl">
                        You can manually extend or modify any tenant's subscription. Invoices will be automatically generated based on the selected plan's pricing unless you mark it as a complimentary gift.
                    </p>
                    <button className="mt-4 px-4 py-2 bg-pos-primary text-white text-xs font-bold rounded-lg hover:bg-pos-primary/90 transition-all">
                        Open Subscription Manager
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SubscriptionsPage;
