import React, { useState, useEffect } from 'react';
import {
    Users,
    Search,
    Plus,
    Filter,
    MoreHorizontal,
    Mail,
    Phone,
    Tag,
    ChevronRight,
    TrendingUp,
    CreditCard
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { authFetch } from '../../utils/api';

const CustomersPage = () => {
    const [search, setSearch] = React.useState('');
    const [customers, setCustomers] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [stats, setStats] = React.useState({
        total_customers: 0,
        total_outstanding_balance: 0,
        total_customer_points: 0,
        active_customers_month: 0
    });

    const [showAddModal, setShowAddModal] = React.useState(false);
    const [submitting, setSubmitting] = React.useState(false);
    const [newCustomer, setNewCustomer] = React.useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        loyalty_points: 0,
        balance: 0
    });

    React.useEffect(() => {
        fetchCustomers();
        fetchStats();
    }, []);

    const fetchCustomers = async (searchTerm = '') => {
        setLoading(true);
        try {
            const response = await authFetch(`/api/admin/customers?search=${searchTerm}`);
            if (response.ok) {
                const data = await response.json();
                setCustomers(data.data || data);
            }
        } catch (err) {
            console.error('Failed to fetch customers:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await authFetch('/api/admin/reports/dashboard');
            if (response.ok) {
                const data = await response.json();
                setStats(data);
            }
        } catch (err) {
            console.error('Failed to fetch customer stats:', err);
        }
    };

    const handleSearch = (e) => {
        const val = e.target.value;
        setSearch(val);
        fetchCustomers(val);
    };

    const handleAddCustomer = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const response = await authFetch('/api/admin/customers', {
                method: 'POST',
                body: JSON.stringify(newCustomer)
            });
            if (response.ok) {
                setShowAddModal(false);
                setNewCustomer({ name: '', email: '', phone: '', address: '', loyalty_points: 0, balance: 0 });
                fetchCustomers();
                fetchStats();
            } else {
                const errorData = await response.json();
                alert('Error: ' + (errorData.message || 'Failed to add customer'));
            }
        } catch (err) {
            console.error('Failed to add customer:', err);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="p-8 space-y-8 bg-pos-dark min-h-screen text-pos-light">
            <header className="flex justify-between items-center">
                <div>
                    <h1 className="text-4xl font-black tracking-tighter uppercase">Customers</h1>
                    <p className="text-pos-secondary text-sm mt-1 uppercase tracking-widest font-bold">Manage your loyalty program and credit accounts</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center space-x-2 px-6 py-3 bg-pos-primary text-white rounded-2xl hover:bg-white text-pos-dark shadow-lg shadow-pos-primary/20 transition-all font-black uppercase tracking-widest text-sm"
                >
                    <Plus size={20} />
                    <span>Add New Customer</span>
                </button>
            </header>

            {/* Add Customer Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-pos-dark/80 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
                    <div className="relative bg-pos-terminal border border-pos-secondary/20 rounded-3xl p-8 w-full max-w-lg shadow-2xl">
                        <h2 className="text-2xl font-black uppercase tracking-tighter mb-6">New Customer</h2>
                        <form onSubmit={handleAddCustomer} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase font-black tracking-widest text-pos-secondary">Full Name</label>
                                <input
                                    required
                                    type="text"
                                    className="w-full bg-pos-dark border border-pos-secondary/10 rounded-xl px-4 py-3 text-sm focus:border-pos-primary outline-none transition-all"
                                    placeholder="e.g. John Doe"
                                    value={newCustomer.name}
                                    onChange={e => setNewCustomer({ ...newCustomer, name: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-black tracking-widest text-pos-secondary">Phone Number</label>
                                    <input
                                        type="tel"
                                        className="w-full bg-pos-dark border border-pos-secondary/10 rounded-xl px-4 py-3 text-sm focus:border-pos-primary outline-none transition-all"
                                        placeholder="+1 555-0000"
                                        value={newCustomer.phone}
                                        onChange={e => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-black tracking-widest text-pos-secondary">Email</label>
                                    <input
                                        type="email"
                                        className="w-full bg-pos-dark border border-pos-secondary/10 rounded-xl px-4 py-3 text-sm focus:border-pos-primary outline-none transition-all"
                                        placeholder="john@example.com"
                                        value={newCustomer.email}
                                        onChange={e => setNewCustomer({ ...newCustomer, email: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase font-black tracking-widest text-pos-secondary">Address</label>
                                <textarea
                                    className="w-full bg-pos-dark border border-pos-secondary/10 rounded-xl px-4 py-3 text-sm focus:border-pos-primary outline-none transition-all h-20"
                                    placeholder="Customer street address..."
                                    value={newCustomer.address}
                                    onChange={e => setNewCustomer({ ...newCustomer, address: e.target.value })}
                                />
                            </div>
                            <div className="flex space-x-4 mt-8">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="flex-1 px-6 py-4 bg-pos-dark border border-pos-secondary/10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-pos-secondary/10 transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex-1 px-6 py-4 bg-pos-primary text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-pos-primary/20 hover:bg-white hover:text-pos-dark transition-all disabled:opacity-50"
                                >
                                    {submitting ? 'Adding...' : 'Save Customer'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Total Customers', value: stats.total_customers.toLocaleString(), icon: Users, color: 'text-pos-primary' },
                    { label: 'Total Outstanding', value: `$${stats.total_outstanding_balance.toLocaleString()}`, icon: CreditCard, color: 'text-pos-danger' },
                    { label: 'Loyalty Points Issued', value: (stats.total_customer_points / 1000).toFixed(1) + 'k', icon: TrendingUp, color: 'text-pos-success' },
                    { label: 'Active This Month', value: stats.active_customers_month, icon: Tag, color: 'text-pos-warning' },
                ].map((stat, i) => (
                    <div key={i} className="bg-pos-terminal/40 border border-pos-secondary/10 p-6 rounded-3xl group hover:border-pos-primary/30 transition-all">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 bg-pos-dark border border-pos-secondary/10 ${stat.color}`}>
                            <stat.icon size={24} />
                        </div>
                        <p className="text-[10px] uppercase font-black tracking-widest text-pos-secondary">{stat.label}</p>
                        <h3 className="text-3xl font-black mt-1 tracking-tighter">{stat.value}</h3>
                    </div>
                ))}
            </div>

            {/* Filters & Table */}
            <div className="bg-pos-terminal/20 border border-pos-secondary/10 rounded-3xl overflow-hidden">
                <div className="p-6 border-b border-pos-secondary/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-pos-secondary" size={20} />
                        <input
                            type="text"
                            placeholder="Search by name, phone or email..."
                            className="w-full bg-pos-dark border border-pos-secondary/10 rounded-2xl py-3 pl-12 pr-4 text-sm focus:border-pos-primary outline-none transition-all"
                            value={search}
                            onChange={handleSearch}
                        />
                    </div>
                    {/* ... other buttons ... */}
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-pos-dark/50 text-[10px] uppercase font-black tracking-widest text-pos-secondary border-b border-pos-secondary/10">
                                <th className="px-6 py-4">Customer Name</th>
                                <th className="px-6 py-4">Contact</th>
                                <th className="px-6 py-4">Group</th>
                                <th className="px-6 py-4 text-right">Loyalty Points</th>
                                <th className="px-6 py-4 text-right">Account Balance</th>
                                <th className="px-6 py-4"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-pos-secondary/5">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-pos-secondary italic text-sm">
                                        Loading customers...
                                    </td>
                                </tr>
                            ) : customers.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-pos-secondary italic text-sm">
                                        No customers found.
                                    </td>
                                </tr>
                            ) : customers.map((customer) => (
                                <tr key={customer.id} className="hover:bg-pos-primary/5 transition-all group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 rounded-full bg-pos-primary/10 flex items-center justify-center font-bold text-pos-primary">
                                                {customer.name?.charAt(0)}
                                            </div>
                                            <span className="font-bold text-sm">{customer.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="space-y-1">
                                            <div className="flex items-center space-x-2 text-xs text-pos-light">
                                                <Phone size={12} className="text-pos-secondary" />
                                                <span>{customer.phone || 'N/A'}</span>
                                            </div>
                                            <div className="flex items-center space-x-2 text-xs text-pos-secondary">
                                                <Mail size={12} />
                                                <span>{customer.email || 'N/A'}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="px-3 py-1 bg-pos-dark border border-pos-secondary/10 rounded-lg text-[10px] font-black uppercase text-pos-primary ring-1 ring-pos-primary/30">
                                            {customer.group?.name || 'REGULAR'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end space-x-1">
                                            <TrendingUp size={14} className="text-pos-success" />
                                            <span className="font-black text-sm">{(customer.loyalty_points || 0).toLocaleString()}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <span className={`font-black text-sm ${customer.balance < 0 ? 'text-pos-danger' : 'text-pos-success'}`}>
                                            {customer.balance < 0 ? `-$${Math.abs(customer.balance).toFixed(2)}` : `$${(customer.balance || 0).toFixed(2)}`}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end space-x-2">
                                            <Link to={`/admin/customers/${customer.id}`} className="p-2 text-pos-secondary hover:text-pos-primary transition-all">
                                                <ChevronRight size={20} />
                                            </Link>
                                        </div>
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

export default CustomersPage;
