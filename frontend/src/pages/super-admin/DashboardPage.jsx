import React from 'react';
import { Link } from 'react-router-dom';
import {
    Users,
    CheckCircle,
    XCircle,
    TrendingUp,
    Calendar,
    ChevronRight,
    Zap,
    Layers
} from 'lucide-react';
import { authFetch } from '../../utils/api';

const StatCard = ({ title, value, icon: Icon, color, trend }) => (
    <div className="bg-pos-terminal/40 border border-pos-secondary/10 rounded-2xl p-6 transition-all hover:scale-[1.02] hover:border-pos-primary/40 group">
        <div className="flex items-center justify-between mb-4">
            <div className={`w-12 h-12 ${color}/10 rounded-xl flex items-center justify-center text-pos-primary group-hover:scale-110 transition-transform`}>
                <Icon size={24} className={color.replace('bg-', 'text-')} />
            </div>
            {trend && (
                <span className="text-[10px] font-black text-pos-success uppercase tracking-widest">{trend}</span>
            )}
        </div>
        <h3 className="text-pos-secondary text-xs font-black uppercase tracking-widest opacity-60">{title}</h3>
        <p className="text-3xl font-black text-pos-light mt-1">{value}</p>
    </div>
);

const DashboardPage = () => {
    const [stats, setStats] = React.useState({
        total_tenants: '...',
        active_subscriptions: '...',
        monthly_revenue: '...',
        expiring_soon: '...'
    });
    const [expiring, setExpiring] = React.useState([]);
    const [payments, setPayments] = React.useState([]);

    React.useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            // First try tenant-level dashboard stats
            const statsRes = await authFetch('/api/admin/reports/dashboard');
            if (statsRes.ok) {
                const statsData = await statsRes.json();
                setStats({
                    ...statsData,
                    total_tenants: statsData.active_customers, // map to existing UI keys
                    active_subscriptions: statsData.sales_volume,
                    expiring_soon: statsData.stock_alerts
                });
            }

            // Optional: fetch latest sales instead of super-admin payments
            const salesRes = await authFetch('/api/admin/reports/sales?limit=5');
            if (salesRes.ok) {
                const salesData = await salesRes.json();
                setPayments(salesData.grouped || []); // Reuse payments state for sales list
            }
        } catch (err) {
            console.error('Failed to load dashboard data:', err);
        }
    };


    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Main Action Header */}
            <div className="bg-gradient-to-r from-pos-primary/20 to-pos-dark border border-pos-primary/30 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between shadow-2xl shadow-pos-primary/10">
                <div className="text-center md:text-left mb-6 md:mb-0">
                    <h2 className="text-4xl font-black text-pos-light tracking-tighter uppercase leading-none">Welcome back, Admin</h2>
                    <p className="text-pos-secondary mt-3 text-sm max-w-md">The shop is open and ready. Launch the terminal to start processing sales and managing inventory.</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                    <Link to="/super-admin/pos" className="flex items-center justify-center space-x-3 px-10 py-5 bg-pos-primary text-pos-dark font-black text-xl rounded-2xl hover:bg-white transition-all hover:scale-105 shadow-xl shadow-pos-primary/20 group">
                        <Zap size={24} fill="currentColor" />
                        <span className="uppercase tracking-widest">Launch POS</span>
                    </Link>
                    <Link to="/super-admin/products/new" className="flex items-center justify-center space-x-3 px-8 py-5 bg-pos-terminal border border-pos-secondary/20 text-pos-light font-bold rounded-2xl hover:border-pos-primary transition-all group">
                        <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                        <span className="uppercase tracking-widest text-sm">Add Product</span>
                    </Link>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Revenue"
                    value={`$${Number(stats.monthly_revenue).toLocaleString()}`}
                    icon={TrendingUp}
                    color="bg-pos-primary"
                    trend="+12% from last week"
                />
                <StatCard
                    title="Sales Volume"
                    value={stats.active_subscriptions} // Placeholder for sales count
                    icon={CheckCircle}
                    color="bg-pos-success"
                />
                <StatCard
                    title="Active Customers"
                    value={stats.total_tenants} // Placeholder for customer count
                    icon={Users}
                    color="bg-pos-info"
                />
                <StatCard
                    title="Stock Alerts"
                    value={stats.expiring_soon} // Placeholder for low stock count
                    icon={Calendar}
                    color="bg-pos-warning"
                />
            </div>

            {/* Quick Navigation Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Link to="/super-admin/products" className="bg-pos-terminal/40 p-8 rounded-2xl border border-pos-secondary/10 hover:border-pos-primary/50 transition-all group">
                    <div className="w-12 h-12 bg-pos-primary/10 rounded-xl flex items-center justify-center text-pos-primary mb-4 group-hover:scale-110 transition-transform">
                        <Layers size={24} />
                    </div>
                    <h4 className="text-xl font-black text-pos-light uppercase tracking-tighter">Inventory</h4>
                    <p className="text-xs text-pos-secondary mt-1 uppercase tracking-widest font-bold">Manage Products & Stock</p>
                </Link>
                <Link to="/super-admin/reports" className="bg-pos-terminal/40 p-8 rounded-2xl border border-pos-secondary/10 hover:border-pos-primary/50 transition-all group">
                    <div className="w-12 h-12 bg-pos-success/10 rounded-xl flex items-center justify-center text-pos-success mb-4 group-hover:scale-110 transition-transform">
                        <TrendingUp size={24} />
                    </div>
                    <h4 className="text-xl font-black text-pos-light uppercase tracking-tighter">Analytics</h4>
                    <p className="text-xs text-pos-secondary mt-1 uppercase tracking-widest font-bold">Sales & Profit Reports</p>
                </Link>
                <Link to="/super-admin/settings" className="bg-pos-terminal/40 p-8 rounded-2xl border border-pos-secondary/10 hover:border-pos-primary/50 transition-all group">
                    <div className="w-12 h-12 bg-pos-info/10 rounded-xl flex items-center justify-center text-pos-info mb-4 group-hover:scale-110 transition-transform">
                        <Users size={24} />
                    </div>
                    <h4 className="text-xl font-black text-pos-light uppercase tracking-tighter">Customers</h4>
                    <p className="text-xs text-pos-secondary mt-1 uppercase tracking-widest font-bold">CRM & Loyalty Programs</p>
                </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Activity / Charts Placeholder */}
                <div className="lg:col-span-2 bg-pos-terminal/40 rounded-xl border border-pos-secondary/10 p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h4 className="text-lg font-black uppercase tracking-tighter">Sales Performance</h4>
                        <select className="bg-pos-dark border border-pos-secondary/20 rounded-xl px-4 py-2 text-xs font-bold uppercase text-pos-secondary outline-none focus:border-pos-primary transition-all">
                            <option>Last 12 Months</option>
                            <option>Last 6 Months</option>
                        </select>
                    </div>
                    <div className="h-64 flex items-end space-x-2">
                        {[40, 60, 45, 70, 80, 50, 90, 100, 85, 75, 95, 110].map((h, i) => (
                            <div key={i} className="flex-1 bg-pos-primary/10 hover:bg-pos-primary transition-all rounded-t-lg group relative cursor-pointer" style={{ height: `${h}%` }}>
                                <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-pos-primary text-pos-dark text-[10px] font-black px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">
                                    ${(h * 120).toLocaleString()}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-between mt-4 text-[10px] font-black uppercase text-pos-secondary tracking-widest">
                        <span>Jan</span><span>Mar</span><span>May</span><span>Jul</span><span>Sep</span><span>Nov</span>
                    </div>
                </div>

                {/* Expiring Subscriptions */}
                <div className="bg-pos-terminal/40 rounded-xl border border-pos-secondary/10 p-6">
                    <h4 className="text-lg font-semibold mb-6">Expiring Soon</h4>
                    <div className="space-y-4">
                        {expiring.length === 0 ? (
                            <p className="text-xs text-pos-secondary italic">No subscriptions expiring soon.</p>
                        ) : (
                            expiring.map((item, i) => (
                                <div key={i} className="flex items-center justify-between p-3 hover:bg-pos-secondary/10 rounded-lg transition-colors cursor-pointer group">
                                    <div>
                                        <p className="text-sm font-medium text-pos-light">{item.tenant?.business_name}</p>
                                        <p className="text-xs text-pos-secondary">{item.plan?.name}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-bold text-pos-warning">
                                            {Math.ceil((new Date(item.end_date) - new Date()) / (1000 * 60 * 60 * 24))} days
                                        </p>
                                        <ChevronRight size={14} className="inline ml-1 text-pos-secondary group-hover:text-pos-primary" />
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                    <button className="w-full mt-6 py-2 text-sm text-pos-primary font-medium hover:underline">
                        View All Subscriptions
                    </button>
                </div>
            </div>

            {/* Latest Payments */}
            <div className="bg-pos-terminal/40 rounded-xl border border-pos-secondary/10 overflow-hidden">
                <div className="p-6 border-b border-pos-secondary/10 flex justify-between items-center">
                    <h4 className="text-lg font-semibold">Latest Payments</h4>
                    <button className="text-sm text-pos-primary hover:underline">View All</button>
                </div>
                <table className="w-full text-left">
                    <thead className="bg-pos-terminal/60 text-pos-secondary text-xs uppercase tracking-wider">
                        <tr>
                            <th className="px-6 py-4 font-medium">Tenant</th>
                            <th className="px-6 py-4 font-medium">Plan</th>
                            <th className="px-6 py-4 font-medium">Amount</th>
                            <th className="px-6 py-4 font-medium">Status</th>
                            <th className="px-6 py-4 font-medium">Date</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-pos-secondary/10">
                        {payments.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="px-6 py-12 text-center text-pos-secondary italic text-sm">
                                    No recent payments found.
                                </td>
                            </tr>
                        ) : (
                            payments.map((p, i) => (
                                <tr key={i} className="hover:bg-pos-secondary/5 transition-colors">
                                    <td className="px-6 py-4 text-sm font-medium text-pos-light">{p.subscription?.tenant?.business_name || 'N/A'}</td>
                                    <td className="px-6 py-4 text-sm text-pos-secondary">{p.subscription?.plan?.name || 'N/A'}</td>
                                    <td className="px-6 py-4 text-sm font-bold">${Number(p.total).toLocaleString()}</td>
                                    <td className="px-6 py-4 text-sm">
                                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${p.status === 'paid' ? 'bg-pos-success/10 text-pos-success' : 'bg-pos-danger/10 text-pos-danger'
                                            }`}>
                                            {p.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-pos-secondary">
                                        {new Date(p.created_at).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default DashboardPage;
