import React, { useState } from 'react';
import {
    Building2,
    Search,
    Filter,
    Plus,
    MoreVertical,
    Unlock,
    Lock,
    RefreshCcw,
    Trash2
} from 'lucide-react';
import { authFetch } from '../../utils/api';

const TenantsPage = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [tenants, setTenants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ total: 0 });

    React.useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchTenants();
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    const fetchTenants = async () => {
        setLoading(true);
        try {
            const searchParam = searchTerm ? `?search=${searchTerm}` : '';
            const response = await authFetch(`/api/super-admin/tenants${searchParam}`);
            if (response.ok) {
                const result = await response.json();
                setTenants(result.data || []);
                setStats({ total: result.total || 0 });
            }
        } catch (err) {
            console.error('Failed to fetch tenants:', err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        const s = status.toLowerCase();
        switch (s) {
            case 'active': return 'bg-pos-success/10 text-pos-success';
            case 'suspended': return 'bg-pos-warning/10 text-pos-warning';
            case 'expired': return 'bg-pos-danger/10 text-pos-danger';
            default: return 'bg-pos-secondary/10 text-pos-secondary';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-pos-secondary" size={18} />
                    <input
                        type="text"
                        placeholder="Search businesses, emails..."
                        className="w-full pl-10 pr-4 py-2 bg-pos-terminal/50 border border-pos-secondary/20 rounded-lg text-pos-light focus:outline-none focus:border-pos-primary transition-colors"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="flex items-center gap-3">
                    <button className="flex items-center space-x-2 px-4 py-2 bg-pos-terminal border border-pos-secondary/20 rounded-lg text-pos-secondary hover:text-pos-light transition-colors">
                        <Filter size={18} />
                        <span>Filter</span>
                    </button>
                    <button className="flex items-center space-x-2 px-4 py-2 bg-pos-primary text-white rounded-lg hover:bg-pos-primary/90 shadow-lg shadow-pos-primary/20 transition-all">
                        <Plus size={18} />
                        <span>New Tenant</span>
                    </button>
                </div>
            </div>

            <div className="bg-pos-terminal/40 rounded-xl border border-pos-secondary/10 overflow-hidden shadow-xl">
                <table className="w-full text-left">
                    <thead className="bg-pos-terminal/60 text-pos-secondary text-xs uppercase tracking-wider">
                        <tr>
                            <th className="px-6 py-4 font-medium">Business Name</th>
                            <th className="px-6 py-4 font-medium">Plan</th>
                            <th className="px-6 py-4 font-medium">Status</th>
                            <th className="px-6 py-4 font-medium">Joined Date</th>
                            <th className="px-6 py-4 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-pos-secondary/10">
                        {loading ? (
                            <tr>
                                <td colSpan="5" className="px-6 py-12 text-center text-pos-secondary italic text-sm">
                                    Loading tenants...
                                </td>
                            </tr>
                        ) : tenants.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="px-6 py-12 text-center text-pos-secondary italic text-sm">
                                    No tenants found.
                                </td>
                            </tr>
                        ) : (
                            tenants.map((tenant) => {
                                const activeSub = tenant.subscriptions?.[0];
                                const planName = activeSub?.plan?.name || 'No Plan';

                                return (
                                    <tr key={tenant.id} className="hover:bg-pos-secondary/5 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-10 h-10 rounded-full bg-pos-dark flex items-center justify-center border border-pos-secondary/20">
                                                    <Building2 size={20} className="text-pos-primary" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-pos-light">{tenant.business_name}</p>
                                                    <p className="text-xs text-pos-secondary">{tenant.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm font-medium text-pos-light">{planName}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${getStatusColor(tenant.status)}`}>
                                                {tenant.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-pos-secondary">
                                            {new Date(tenant.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end space-x-2">
                                                <button title="Reset Password" className="p-2 text-pos-secondary hover:text-pos-primary hover:bg-pos-primary/10 rounded-lg transition-all opacity-0 group-hover:opacity-100">
                                                    <RefreshCcw size={16} />
                                                </button>
                                                <button title={tenant.status === 'active' ? 'Suspend' : 'Activate'} className={`p-2 transition-all opacity-0 group-hover:opacity-100 rounded-lg ${tenant.status === 'active' ? 'text-pos-warning hover:bg-pos-warning/10' : 'text-pos-success hover:bg-pos-success/10'
                                                    }`}>
                                                    {tenant.status === 'active' ? <Lock size={16} /> : <Unlock size={16} />}
                                                </button>
                                                <button className="p-2 text-pos-secondary hover:text-pos-light hover:bg-pos-secondary/20 rounded-lg transition-all">
                                                    <MoreVertical size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>

                <div className="p-4 border-t border-pos-secondary/10 bg-pos-terminal/20 flex items-center justify-between">
                    <p className="text-xs text-pos-secondary">Showing {tenants.length} of {stats.total} tenants</p>
                    <div className="flex items-center space-x-2">
                        <button className="px-3 py-1 bg-pos-dark border border-pos-secondary/20 text-xs rounded hover:border-pos-primary transition-colors disabled:opacity-50" disabled>Previous</button>
                        <button className="px-3 py-1 bg-pos-dark border border-pos-secondary/20 text-xs rounded hover:border-pos-primary transition-colors">Next</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TenantsPage;
