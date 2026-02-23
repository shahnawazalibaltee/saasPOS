import React, { useState } from 'react';
import {
    BarChart3, TrendingUp, Receipt, Package,
    Users, Wallet, Calendar, Download,
    ChevronRight, ArrowUpRight, ArrowDownRight,
    Clock, Smartphone, CreditCard, Banknote
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip as ReTooltip, ResponsiveContainer,
    LineChart, Line, AreaChart, Area, PieChart, Pie, Cell
} from 'recharts';
import { authFetch } from '../../utils/api';

const ReportsPage = () => {
    const [dateRange, setDateRange] = useState({
        from: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
        to: new Date().toISOString().split('T')[0]
    });
    const [activeTab, setActiveTab] = useState('sales');

    // Fetch Sales Summary
    const { data: sales, isLoading: salesLoading } = useQuery({
        queryKey: ['report-sales', dateRange],
        queryFn: async () => {
            const res = await authFetch(`/api/admin/reports/sales?from=${dateRange.from}&to=${dateRange.to}`);
            if (!res.ok) throw new Error('Failed to fetch sales');
            return res.json();
        }
    });

    // Fetch Profit & Loss
    const { data: pl, isLoading: plLoading } = useQuery({
        queryKey: ['report-pl', dateRange],
        queryFn: async () => {
            const res = await authFetch(`/api/admin/reports/profit-loss?from=${dateRange.from}&to=${dateRange.to}`);
            if (!res.ok) throw new Error('Failed to fetch P&L');
            return res.json();
        }
    });

    // Fetch Tax Report
    const { data: taxData, isLoading: taxLoading } = useQuery({
        queryKey: ['report-tax', dateRange],
        queryFn: async () => {
            const res = await authFetch(`/api/admin/reports/tax?from=${dateRange.from}&to=${dateRange.to}`);
            if (!res.ok) throw new Error('Failed to fetch tax data');
            return res.json();
        }
    });

    // Fetch Inventory Valuation
    const { data: invData, isLoading: invLoading } = useQuery({
        queryKey: ['report-inventory', dateRange],
        queryFn: async () => {
            const res = await authFetch(`/api/admin/reports/inventory-valuation`);
            if (!res.ok) throw new Error('Failed to fetch inventory data');
            return res.json();
        }
    });

    // Fetch Staff Performance
    const { data: staffData, isLoading: staffLoading } = useQuery({
        queryKey: ['report-staff', dateRange],
        queryFn: async () => {
            const res = await authFetch(`/api/admin/reports/staff?from=${dateRange.from}&to=${dateRange.to}`);
            if (!res.ok) throw new Error('Failed to fetch staff data');
            return res.json();
        }
    });

    const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'];

    const renderInventoryReport = () => (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Total Cost Value', value: invData?.summary?.total_cost_value, color: 'text-pos-primary' },
                    { label: 'Total Sales Value', value: invData?.summary?.total_selling_value, color: 'text-pos-success' },
                    { label: 'Potential Profit', value: invData?.summary?.total_potential_profit, color: 'text-pos-warning' },
                ].map((kpi, i) => (
                    <div key={i} className="bg-pos-terminal p-6 rounded-3xl border border-pos-secondary/10">
                        <p className="text-[10px] font-black uppercase tracking-widest text-pos-secondary">{kpi.label}</p>
                        <p className={`text-3xl font-black mt-2 ${kpi.color}`}>${kpi.value?.toFixed(2)}</p>
                    </div>
                ))}
            </div>

            <div className="bg-pos-terminal rounded-[40px] border border-pos-secondary/10 overflow-hidden">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-pos-secondary/10 bg-pos-dark/50">
                            <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-pos-secondary">Product</th>
                            <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-pos-secondary text-center">Stock</th>
                            <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-pos-secondary text-right">Cost Value</th>
                            <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-pos-secondary text-right">Sales Value</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-pos-secondary/5">
                        {invData?.items?.map((item, i) => (
                            <tr key={i} className="hover:bg-pos-secondary/5 transition-colors">
                                <td className="px-8 py-4 font-bold text-pos-light">{item.name}</td>
                                <td className="px-8 py-4 text-center font-black text-pos-secondary">{item.qty_in_stock}</td>
                                <td className="px-8 py-4 text-right text-pos-light">${parseFloat(item.total_cost_value).toFixed(2)}</td>
                                <td className="px-8 py-4 text-right font-black text-pos-primary">${parseFloat(item.total_selling_value).toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderStaffPerformance = () => (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Chart Section */}
                <div className="bg-pos-terminal p-8 rounded-[40px] border border-pos-secondary/10">
                    <h3 className="text-lg font-black uppercase tracking-widest text-pos-light mb-8">Sales by Staff</h3>
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={staffData} layout="vertical">
                                <XAxis type="number" hide />
                                <YAxis dataKey="cashier" type="category" stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                                <ReTooltip
                                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }}
                                />
                                <Bar dataKey="total_amount" fill="#3b82f6" radius={[0, 8, 8, 0]} barSize={32} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Table Section */}
                <div className="bg-pos-terminal p-8 rounded-[40px] border border-pos-secondary/10">
                    <h3 className="text-sm font-black uppercase tracking-widest text-pos-light mb-6">Efficiency Leaderboard</h3>
                    <div className="space-y-4">
                        {staffData?.map((staff, i) => (
                            <div key={i} className="bg-pos-dark p-4 rounded-2xl border border-pos-secondary/5 flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                    <div className="w-10 h-10 rounded-full bg-pos-primary/10 border border-pos-primary/20 flex items-center justify-center font-black text-pos-primary">
                                        {staff.cashier.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-bold text-pos-light">{staff.cashier}</p>
                                        <p className="text-[10px] uppercase font-black tracking-widest text-pos-secondary">{staff.sales_count} Transactions</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-lg font-black text-pos-primary">${parseFloat(staff.total_amount).toFixed(2)}</p>
                                    <p className="text-[10px] uppercase font-black tracking-widest text-pos-success">Avg: ${parseFloat(staff.avg_sale).toFixed(2)}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );

    const renderProfitLoss = () => (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {[
                    { label: 'Revenue', value: pl?.revenue, color: 'text-pos-primary' },
                    { label: 'COGS', value: pl?.cost_of_goods, color: 'text-pos-danger' },
                    { label: 'Gross Profit', value: pl?.gross_profit, color: 'text-pos-success' },
                    { label: 'Expenses', value: pl?.expenses_total, color: 'text-pos-danger' },
                    { label: 'Net Profit', value: pl?.net_profit, color: 'text-pos-success', highlight: true },
                ].map((item, i) => (
                    <div key={i} className={`p-6 rounded-3xl border ${item.highlight ? 'bg-pos-primary border-pos-primary' : 'bg-pos-terminal border-pos-secondary/10'}`}>
                        <p className={`text-[10px] font-black uppercase tracking-widest ${item.highlight ? 'text-pos-dark' : 'text-pos-secondary'}`}>{item.label}</p>
                        <p className={`text-2xl font-black mt-2 ${item.highlight ? 'text-pos-dark' : 'text-pos-light'}`}>${item.value?.toFixed(2)}</p>
                    </div>
                ))}
            </div>

            <div className="bg-pos-terminal rounded-[40px] border border-pos-secondary/10 overflow-hidden">
                <div className="p-8 border-b border-pos-secondary/10 flex justify-between items-center">
                    <h3 className="text-lg font-black uppercase tracking-widest text-pos-light">P&L Statement</h3>
                    <div className="flex items-center space-x-2">
                        <span className="text-xs font-black uppercase text-pos-secondary">Net Margin:</span>
                        <span className="text-xl font-black text-pos-success">{pl?.net_margin_percent?.toFixed(1)}%</span>
                    </div>
                </div>
                <div className="p-8">
                    <table className="w-full text-left">
                        <tbody className="divide-y divide-pos-secondary/5">
                            <tr className="font-bold text-pos-light">
                                <td className="py-4">Operating Revenue</td>
                                <td className="py-4 text-right">${pl?.revenue?.toFixed(2)}</td>
                            </tr>
                            <tr className="text-pos-secondary">
                                <td className="py-4 pl-4">Cost of Goods Sold (COGS)</td>
                                <td className="py-4 text-right text-pos-danger">(${pl?.cost_of_goods?.toFixed(2)})</td>
                            </tr>
                            <tr className="font-black text-pos-light bg-pos-dark/30">
                                <td className="py-4 px-4">Gross Profit</td>
                                <td className="py-4 px-4 text-right text-pos-success">${pl?.gross_profit?.toFixed(2)}</td>
                            </tr>
                            <tr className="text-pos-secondary">
                                <td className="py-4 pl-4">Operating Expenses</td>
                                <td className="py-4 text-right text-pos-danger">(${pl?.expenses_total?.toFixed(2)})</td>
                            </tr>
                            <tr className="font-black text-xl text-pos-dark bg-pos-primary">
                                <td className="py-6 px-8 rounded-l-3xl">Net Profit</td>
                                <td className="py-6 px-8 text-right rounded-r-3xl">${pl?.net_profit?.toFixed(2)}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );

    const renderTaxReport = () => (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="bg-pos-terminal p-8 rounded-[40px] border border-pos-secondary/10">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h3 className="text-lg font-black uppercase tracking-widest text-pos-light">Tax Liabilities</h3>
                        <p className="text-xs text-pos-secondary">Breakdown by tax percentage rates</p>
                    </div>
                    <div className="bg-pos-dark px-6 py-3 rounded-2xl border border-pos-secondary/10">
                        <p className="text-[10px] font-black uppercase tracking-widest text-pos-secondary">Total Collected</p>
                        <p className="text-2xl font-black text-pos-primary">${taxData?.total_tax_collected?.toFixed(2)}</p>
                    </div>
                </div>

                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-pos-secondary/10">
                            <th className="pb-4 text-[10px] font-black uppercase tracking-widest text-pos-secondary">Tax Rate</th>
                            <th className="pb-4 text-[10px] font-black uppercase tracking-widest text-pos-secondary text-right">Taxable Amount</th>
                            <th className="pb-4 text-[10px] font-black uppercase tracking-widest text-pos-secondary text-right">Tax Collected</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-pos-secondary/5">
                        {taxData?.by_rate?.map((row, i) => (
                            <tr key={i} className="group">
                                <td className="py-4 font-bold text-pos-light">{row.tax_percent}%</td>
                                <td className="py-4 text-right text-pos-light">${parseFloat(row.taxable_amount).toFixed(2)}</td>
                                <td className="py-4 text-right font-black text-pos-primary">${parseFloat(row.tax_collected).toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderSalesSummary = () => (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Total Sales', value: `$${sales?.total_sales?.toFixed(2)}`, trend: '+12.5%', icon: TrendingUp, color: 'text-pos-primary' },
                    { label: 'Net Sales', value: `$${sales?.net_sales?.toFixed(2)}`, trend: '+10.2%', icon: Receipt, color: 'text-pos-success' },
                    { label: 'Total Tax', value: `$${sales?.total_tax?.toFixed(2)}`, trend: '+8.4%', icon: Wallet, color: 'text-pos-warning' },
                    { label: 'Avg Sale', value: `$${sales?.avg_sale_value?.toFixed(2)}`, trend: '-2.1%', icon: BarChart3, color: 'text-pos-primary' },
                ].map((kpi, i) => (
                    <div key={i} className="bg-pos-terminal p-6 rounded-3xl border border-pos-secondary/10 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                            <kpi.icon size={64} className={kpi.color} />
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-pos-secondary">{kpi.label}</p>
                        <div className="flex items-end space-x-2 mt-2">
                            <p className="text-3xl font-black text-pos-light">{kpi.value}</p>
                            <span className={`text-[10px] font-black flex items-center mb-1 ${kpi.trend.startsWith('+') ? 'text-pos-success' : 'text-pos-danger'}`}>
                                {kpi.trend.startsWith('+') ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                                {kpi.trend}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Trend Line Chart */}
                <div className="lg:col-span-2 bg-pos-terminal p-8 rounded-[40px] border border-pos-secondary/10">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h3 className="text-lg font-black uppercase tracking-widest text-pos-light">Sales Trend</h3>
                            <p className="text-xs text-pos-secondary">Daily performance analysis</p>
                        </div>
                        <div className="flex items-center space-x-2 bg-pos-dark border border-pos-secondary/10 p-1.5 rounded-xl">
                            <button className="px-3 py-1.5 rounded-lg text-[10px] font-black uppercase bg-pos-primary text-pos-dark">Revenue</button>
                            <button className="px-3 py-1.5 rounded-lg text-[10px] font-black uppercase text-pos-secondary hover:text-pos-light">Orders</button>
                        </div>
                    </div>
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={sales?.grouped}>
                                <defs>
                                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#d946ef" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#d946ef" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                <XAxis dataKey="date" stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                                <YAxis stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                                <ReTooltip
                                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }}
                                    itemStyle={{ color: '#d946ef', fontWeight: 'bold' }}
                                />
                                <Area type="monotone" dataKey="total_sales" stroke="#d946ef" fillOpacity={1} fill="url(#colorSales)" strokeWidth={4} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Right Column: Payment & Channels */}
                <div className="space-y-8">
                    {/* Payment Methods Breakdown */}
                    <div className="bg-pos-terminal p-8 rounded-[40px] border border-pos-secondary/10">
                        <h3 className="text-sm font-black uppercase tracking-widest text-pos-light mb-6">Payment Mix</h3>
                        <div className="h-48 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={Object.entries(sales?.by_payment_method || {}).map(([name, value]) => ({ name, value }))}
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {Object.entries(sales?.by_payment_method || {}).map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <ReTooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-6">
                            {Object.entries(sales?.by_payment_method || {}).map(([method, amount], i) => (
                                <div key={method} className="bg-pos-dark p-3 rounded-2xl border border-pos-secondary/5">
                                    <p className="text-[8px] font-black uppercase tracking-widest text-pos-secondary flex items-center">
                                        <span className="w-1.5 h-1.5 rounded-full mr-2" style={{ backgroundColor: COLORS[i % COLORS.length] }}></span>
                                        {method}
                                    </p>
                                    <p className="text-sm font-black text-pos-light">${amount.toFixed(2)}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="p-8 space-y-8 animate-in fade-in duration-500">
            {/* Header with Date Range */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
                <div>
                    <h1 className="text-4xl font-black text-pos-light tracking-tighter uppercase">Insight <span className="text-pos-primary">& Analytics</span></h1>
                    <p className="text-pos-secondary mt-1">Real-time business performance metrics.</p>
                </div>

                <div className="flex flex-wrap items-center gap-3 bg-pos-terminal p-2 rounded-[28px] border border-pos-secondary/10">
                    <div className="flex items-center space-x-2 px-4 py-2 bg-pos-dark rounded-2xl border border-pos-secondary/10">
                        <Calendar size={16} className="text-pos-primary" />
                        <input
                            type="date"
                            className="bg-transparent text-xs font-bold text-pos-light focus:outline-none"
                            value={dateRange.from}
                            onChange={(e) => setDateRange(prev => ({ ...prev, from: e.target.value }))}
                        />
                        <span className="text-pos-secondary text-xs">to</span>
                        <input
                            type="date"
                            className="bg-transparent text-xs font-bold text-pos-light focus:outline-none"
                            value={dateRange.to}
                            onChange={(e) => setDateRange(prev => ({ ...prev, to: e.target.value }))}
                        />
                    </div>

                    <div className="flex items-center bg-pos-dark p-1 rounded-2xl">
                        {['Today', 'Week', 'Month', 'Year'].map(preset => (
                            <button key={preset} className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-pos-secondary hover:text-pos-light transition-colors">
                                {preset}
                            </button>
                        ))}
                    </div>

                    <button className="flex items-center space-x-2 bg-pos-primary text-pos-dark px-6 py-3 rounded-2xl font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-lg shadow-pos-primary/20">
                        <Download size={18} className="stroke-[3]" />
                        <span>Export</span>
                    </button>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar pb-1">
                {[
                    { id: 'sales', label: 'Sales Summary', icon: TrendingUp },
                    { id: 'pl', label: 'Profit & Loss', icon: Receipt },
                    { id: 'tax', label: 'Tax Report', icon: Wallet },
                    { id: 'inventory', label: 'Inventory Valuation', icon: Package },
                    { id: 'staff', label: 'Staff Performance', icon: Users },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center space-x-3 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border ${activeTab === tab.id
                            ? 'bg-pos-primary border-pos-primary text-pos-dark shadow-xl shadow-pos-primary/20'
                            : 'bg-pos-terminal border-pos-secondary/10 text-pos-secondary hover:border-pos-primary/50'
                            }`}
                    >
                        <tab.icon size={16} />
                        <span>{tab.label}</span>
                    </button>
                ))}
            </div>

            {/* Primary Report Content */}
            <div className="flex-1 min-h-0">
                {activeTab === 'sales' && renderSalesSummary()}
                {activeTab === 'pl' && renderProfitLoss()}
                {activeTab === 'tax' && renderTaxReport()}
                {activeTab === 'inventory' && renderInventoryReport()}
                {activeTab === 'staff' && renderStaffPerformance()}
            </div>
        </div>
    );
};

export default ReportsPage;
