import React, { useState, useEffect } from 'react';
import {
    Tag, Plus, ToggleLeft, ToggleRight,
    BarChart3, Calendar, Search, Trash2,
    ChevronRight, Info, AlertCircle, ShoppingBag, FolderTree
} from 'lucide-react';
import { authFetch } from '../../utils/api';

const DiscountsPage = () => {
    const [discounts, setDiscounts] = useState([]);
    const [analytics, setAnalytics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        code: '',
        type: 'percent',
        value: 0,
        applies_to: 'all',
        category_id: '',
        product_id: '',
        min_qty: 0,
        min_amount: 0,
        buy_qty: 0,
        get_qty: 0,
        start_date: new Date().toISOString().split('T')[0],
        end_date: '',
        max_uses: '',
        priority: 0,
        is_stackable: false
    });

    useEffect(() => {
        fetchDiscounts();
        fetchAnalytics();
    }, []);

    const fetchDiscounts = async () => {
        try {
            const res = await authFetch('/api/admin/discounts');
            if (res.ok) {
                const data = await res.json();
                setDiscounts(data.data || []);
            }
        } catch (error) {
            console.error('Error fetching discounts:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchAnalytics = async () => {
        try {
            const res = await authFetch('/api/admin/discounts-analytics');
            if (res.ok) {
                const data = await res.json();
                setAnalytics(data);
            }
        } catch (error) {
            console.error('Error fetching analytics:', error);
        }
    };

    const handleToggle = async (id) => {
        try {
            await authFetch(`/api/admin/discounts/${id}/toggle`, { method: 'POST' });
            fetchDiscounts();
        } catch (error) {
            console.error('Error toggling discount:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await authFetch('/api/admin/discounts', {
                method: 'POST',
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                setShowForm(false);
                fetchDiscounts();
            }
        } catch (error) {
            console.error('Error creating discount:', error);
        }
    };

    const renderPreview = () => {
        const { type, value, buy_qty, get_qty, name } = formData;
        let text = "Preview: ";
        if (type === 'percent') text += `${value}% off items`;
        if (type === 'fixed') text += `$${value} off items`;
        if (type === 'buy_x_get_y') text += `Buy ${buy_qty} Get ${get_qty} Free`;
        if (type === 'buy_x_get_discount') text += `Buy ${buy_qty} Get ${value}% Off`;
        return <div className="p-4 bg-pos-primary/5 rounded-xl border border-pos-primary/20 text-pos-primary font-bold text-center mt-4">{text}</div>;
    };

    return (
        <div className="p-8 space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-black text-pos-light tracking-tighter uppercase">Discounts & <span className="text-pos-primary">Promotions</span></h1>
                    <p className="text-pos-secondary mt-1">Manage automated rules and coupon codes.</p>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="flex items-center space-x-2 bg-pos-primary text-pos-dark px-6 py-3 rounded-2xl font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-lg shadow-pos-primary/20"
                >
                    <Plus size={20} className="stroke-[3]" />
                    <span>Create Campaign</span>
                </button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-pos-terminal p-6 rounded-3xl border border-pos-secondary/10 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Tag size={64} className="text-pos-primary" />
                    </div>
                    <p className="text-xs font-black uppercase tracking-widest text-pos-secondary">Active Rules</p>
                    <p className="text-3xl font-black text-pos-light mt-2">{discounts.filter(d => d.is_active).length}</p>
                </div>
                <div className="bg-pos-terminal p-6 rounded-3xl border border-pos-secondary/10 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <BarChart3 size={64} className="text-pos-success" />
                    </div>
                    <p className="text-xs font-black uppercase tracking-widest text-pos-secondary">Total Savings</p>
                    <p className="text-3xl font-black text-pos-success mt-2">${analytics.reduce((acc, a) => acc + parseFloat(a.total_savings), 0).toFixed(2)}</p>
                </div>
                <div className="bg-pos-terminal p-6 rounded-3xl border border-pos-secondary/10 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <ShoppingBag size={64} className="text-pos-primary" />
                    </div>
                    <p className="text-xs font-black uppercase tracking-widest text-pos-secondary">Campaign Usage</p>
                    <p className="text-3xl font-black text-pos-light mt-2">{analytics.reduce((acc, a) => acc + a.total_uses, 0)}</p>
                </div>
                <div className="bg-pos-terminal p-6 rounded-3xl border border-pos-secondary/10 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Calendar size={64} className="text-pos-danger" />
                    </div>
                    <p className="text-xs font-black uppercase tracking-widest text-pos-secondary">Expiring Soon</p>
                    <p className="text-3xl font-black text-pos-light mt-2">2</p>
                </div>
            </div>

            {/* Main Content Split */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Table Section */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-pos-terminal rounded-3xl border border-pos-secondary/10 overflow-hidden">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-pos-secondary/10 bg-pos-dark/50">
                                    <th className="px-6 py-4 text-xs font-black uppercase text-pos-secondary tracking-widest">Promotion Name</th>
                                    <th className="px-6 py-4 text-xs font-black uppercase text-pos-secondary tracking-widest text-center">Type</th>
                                    <th className="px-6 py-4 text-xs font-black uppercase text-pos-secondary tracking-widest text-center">Value</th>
                                    <th className="px-6 py-4 text-xs font-black uppercase text-pos-secondary tracking-widest text-center">Usage</th>
                                    <th className="px-6 py-4 text-xs font-black uppercase text-pos-secondary tracking-widest text-center">Status</th>
                                    <th className="px-6 py-4"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-pos-secondary/5">
                                {discounts.map((discount) => (
                                    <tr key={discount.id} className="hover:bg-pos-secondary/5 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-pos-light">{discount.name}</div>
                                            <div className="text-[10px] text-pos-secondary uppercase font-black tracking-tighter">
                                                {discount.code ? `CODE: ${discount.code}` : 'Automatic Rule'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="text-[10px] font-black uppercase px-2 py-1 bg-pos-secondary/10 rounded text-pos-secondary">
                                                {discount.type.replace(/_/g, ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center font-bold text-pos-light">
                                            {discount.type === 'percent' ? `${discount.value}%` : `$${discount.value}`}
                                        </td>
                                        <td className="px-6 py-4 text-center font-bold text-pos-light">
                                            {discount.used_count}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <button onClick={() => handleToggle(discount.id)} className="transition-transform active:scale-90">
                                                {discount.is_active ?
                                                    <ToggleRight className="text-pos-success" size={28} /> :
                                                    <ToggleLeft className="text-pos-secondary" size={28} />
                                                }
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="p-2 text-pos-secondary opacity-0 group-hover:opacity-100 transition-opacity hover:text-pos-danger">
                                                <Trash2 size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Performance Analytics */}
                <div className="space-y-6">
                    <div className="bg-pos-terminal p-6 rounded-3xl border border-pos-secondary/10">
                        <h3 className="text-sm font-black uppercase tracking-widest text-pos-primary mb-6">Top Performing Campaigns</h3>
                        <div className="space-y-6">
                            {analytics.slice(0, 5).map((stat, i) => (
                                <div key={i} className="space-y-2">
                                    <div className="flex justify-between items-end">
                                        <span className="text-sm font-bold text-pos-light truncate max-w-[150px]">{stat.discount?.name}</span>
                                        <span className="text-xs text-pos-success font-black">${parseFloat(stat.total_savings).toFixed(2)}</span>
                                    </div>
                                    <div className="h-1.5 bg-pos-dark rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-pos-primary rounded-full transition-all duration-1000"
                                            style={{ width: `${(stat.total_uses / (analytics[0]?.total_uses || 1)) * 100}%` }}
                                        ></div>
                                    </div>
                                    <div className="flex justify-between text-[10px] uppercase font-black tracking-widest text-pos-secondary">
                                        <span>{stat.total_uses} Conversions</span>
                                        <span>ROI: 12.4%</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Form */}
            {showForm && (
                <div className="fixed inset-0 bg-pos-dark/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-pos-terminal w-full max-w-2xl rounded-[40px] border border-pos-secondary/10 shadow-2xl overflow-hidden animate-in zoom-in-95">
                        <div className="bg-pos-dark px-8 py-6 border-b border-pos-secondary/10 flex justify-between items-center">
                            <h2 className="text-xl font-black uppercase tracking-widest text-pos-light">New <span className="text-pos-primary">Campaign</span></h2>
                            <button onClick={() => setShowForm(false)} className="text-pos-secondary hover:text-pos-light">×</button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 grid grid-cols-2 gap-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
                            <div className="col-span-2 space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-pos-secondary">Campaign Name</label>
                                <input
                                    required
                                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-5 py-4 text-pos-light focus:outline-none focus:border-pos-primary/50"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="e.g. Summer Clearance"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-pos-secondary">Promo Code (Optional)</label>
                                <div className="relative">
                                    <input
                                        className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-5 py-4 text-pos-light focus:outline-none focus:border-pos-primary/50 pr-12"
                                        value={formData.code}
                                        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                        placeholder="SUMMER24"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, code: Math.random().toString(36).substring(7).toUpperCase() })}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-pos-primary hover:text-pos-light transition-colors"
                                    >
                                        <Plus size={20} />
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-pos-secondary">Discount Type</label>
                                <select
                                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-5 py-4 text-pos-light focus:outline-none focus:border-pos-primary/50"
                                    value={formData.type}
                                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                >
                                    <option value="percent">Percentage (%)</option>
                                    <option value="fixed">Fixed Amount ($)</option>
                                    <option value="buy_x_get_y">Buy X Get Y Free</option>
                                    <option value="buy_x_get_discount">Buy X Get Discount</option>
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-pos-secondary">Value / Discount %</label>
                                <input
                                    type="number"
                                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-5 py-4 text-pos-light focus:outline-none focus:border-pos-primary/50"
                                    value={formData.value}
                                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-pos-secondary">Min Cart Amount</label>
                                <input
                                    type="number"
                                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-5 py-4 text-pos-light focus:outline-none focus:border-pos-primary/50"
                                    value={formData.min_amount}
                                    onChange={(e) => setFormData({ ...formData, min_amount: e.target.value })}
                                />
                            </div>

                            {(formData.type === 'buy_x_get_y' || formData.type === 'buy_x_get_discount') && (
                                <>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-pos-secondary">Buy Qty</label>
                                        <input
                                            type="number"
                                            className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-5 py-4 text-pos-light focus:outline-none focus:border-pos-primary/50"
                                            value={formData.buy_qty}
                                            onChange={(e) => setFormData({ ...formData, buy_qty: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-pos-secondary">{formData.type === 'buy_x_get_y' ? 'Free Qty' : 'Discount applies to'}</label>
                                        <input
                                            type="number"
                                            className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-5 py-4 text-pos-light focus:outline-none focus:border-pos-primary/50"
                                            value={formData.get_qty}
                                            onChange={(e) => setFormData({ ...formData, get_qty: e.target.value })}
                                        />
                                    </div>
                                </>
                            )}

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-pos-secondary">Start Date</label>
                                <input
                                    type="date"
                                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-5 py-4 text-pos-light focus:outline-none focus:border-pos-primary/50"
                                    value={formData.start_date}
                                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-pos-secondary">End Date (Optional)</label>
                                <input
                                    type="date"
                                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-5 py-4 text-pos-light focus:outline-none focus:border-pos-primary/50"
                                    value={formData.end_date}
                                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                                />
                            </div>

                            <div className="col-span-2">
                                {renderPreview()}
                            </div>

                            <div className="col-span-2 pt-4">
                                <button className="w-full bg-pos-primary text-pos-dark py-5 rounded-2xl font-black uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all">Launch Campaign</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DiscountsPage;
