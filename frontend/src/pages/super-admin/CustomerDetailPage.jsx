import React, { useState } from 'react';
import {
    ArrowLeft,
    MapPin,
    Phone,
    Mail,
    TrendingUp,
    CreditCard,
    ShoppingBag,
    ExternalLink,
    History,
    FileText,
    DollarSign
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

const CustomerDetailPage = () => {
    const { id } = useParams();
    const [activeTab, setActiveTab] = useState('history');

    const customer = {
        name: 'John Doe',
        phone: '+1 555-0123',
        email: 'john@example.com',
        address: '456 Retail Way, New York, NY 10001',
        group: 'VIP Members',
        balance: -150.00,
        loyalty_points: 1250,
        member_since: '2023-05-12'
    };

    const tabs = [
        { id: 'history', label: 'Purchase History', icon: History },
        { id: 'statement', label: 'Account Statement', icon: FileText },
        { id: 'loyalty', label: 'Loyalty Log', icon: TrendingUp },
    ];

    return (
        <div className="p-8 space-y-8 bg-pos-dark min-h-screen text-pos-light">
            <header className="flex items-center space-x-4">
                <Link to="/admin/customers" className="w-12 h-12 rounded-2xl bg-pos-terminal flex items-center justify-center text-pos-secondary hover:text-white border border-pos-secondary/10 transition-all">
                    <ArrowLeft size={24} />
                </Link>
                <div>
                    <h1 className="text-3xl font-black tracking-tighter uppercase">{customer.name}</h1>
                    <div className="flex items-center space-x-3 mt-1 text-xs font-bold text-pos-primary">
                        <span className="uppercase tracking-widest">{customer.group}</span>
                        <span className="text-pos-secondary">•</span>
                        <span className="text-pos-secondary">Member since {customer.member_since}</span>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column - Profile Card */}
                <div className="space-y-6">
                    <div className="bg-pos-terminal border border-pos-secondary/10 rounded-3xl p-8 space-y-8 shadow-xl">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-24 h-24 rounded-full bg-pos-primary/10 border-4 border-pos-dark flex items-center justify-center text-4xl font-black text-pos-primary mb-4 shadow-2xl">
                                {customer.name.charAt(0)}
                            </div>
                            <h4 className="text-xl font-bold">{customer.name}</h4>
                            <p className="text-sm text-pos-secondary mt-1">#CUST-98721</p>
                        </div>

                        <div className="space-y-4 pt-4 border-t border-pos-secondary/10 text-sm">
                            <div className="flex items-center space-x-3 text-pos-light">
                                <Phone size={18} className="text-pos-secondary" />
                                <span>{customer.phone}</span>
                            </div>
                            <div className="flex items-center space-x-3 text-pos-light">
                                <Mail size={18} className="text-pos-secondary" />
                                <span>{customer.email}</span>
                            </div>
                            <div className="flex items-start space-x-3 text-pos-light text-xs leading-relaxed">
                                <MapPin size={18} className="text-pos-secondary flex-shrink-0" />
                                <span>{customer.address}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <button className="flex-1 py-4 bg-pos-primary text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-pos-primary/90 transition-all shadow-lg shadow-pos-primary/20">
                                Edit Profile
                            </button>
                            <button className="flex-1 py-4 bg-pos-dark border border-pos-secondary/10 rounded-2xl font-bold text-xs uppercase tracking-widest hover:text-pos-danger hover:border-pos-danger transition-all">
                                Archive
                            </button>
                        </div>
                    </div>

                    {/* Quick Actions/Credits */}
                    <div className="bg-pos-danger/5 border border-pos-danger/10 rounded-3xl p-6">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-10 h-10 rounded-2xl bg-pos-danger/10 flex items-center justify-center text-pos-danger">
                                <CreditCard size={20} />
                            </div>
                            <span className="text-[10px] font-black uppercase text-pos-danger tracking-widest px-2 py-1 bg-pos-danger/10 rounded-lg">OVERDUE</span>
                        </div>
                        <p className="text-sm font-bold text-pos-danger/80">Outstanding Balance</p>
                        <h3 className="text-3xl font-black text-pos-light mt-1">$150.00</h3>
                        <button className="w-full mt-6 py-4 bg-pos-danger text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-pos-danger/90 transition-all shadow-lg shadow-pos-danger/30 flex items-center justify-center space-x-2">
                            <DollarSign size={16} />
                            <span>Collect Payment</span>
                        </button>
                    </div>
                </div>

                {/* Right Column - Tabs & Content */}
                <div className="lg:col-span-2 flex flex-col space-y-6">
                    <div className="grid grid-cols-3 gap-6">
                        <div className="bg-pos-terminal border border-pos-secondary/10 rounded-2xl p-6">
                            <div className="text-pos-primary mb-2"><TrendingUp size={24} /></div>
                            <p className="text-[10px] uppercase font-black tracking-widest text-pos-secondary">Loyalty Points</p>
                            <p className="text-2xl font-black">{customer.loyalty_points.toLocaleString()}</p>
                        </div>
                        <div className="bg-pos-terminal border border-pos-secondary/10 rounded-2xl p-6">
                            <div className="text-pos-success mb-2"><ShoppingBag size={24} /></div>
                            <p className="text-[10px] uppercase font-black tracking-widest text-pos-secondary">Lifetime Value</p>
                            <p className="text-2xl font-black">$4,250.00</p>
                        </div>
                        <div className="bg-pos-terminal border border-pos-secondary/10 rounded-2xl p-6">
                            <div className="text-pos-warning mb-2"><History size={24} /></div>
                            <p className="text-[10px] uppercase font-black tracking-widest text-pos-secondary">Total Sales</p>
                            <p className="text-2xl font-black">42</p>
                        </div>
                    </div>

                    <div className="flex-1 bg-pos-terminal border border-pos-secondary/10 rounded-3xl overflow-hidden flex flex-col">
                        <div className="flex border-b border-pos-secondary/10 bg-pos-dark/40">
                            {tabs.map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center space-x-2 px-8 py-5 text-xs font-black uppercase tracking-widest transition-all relative ${activeTab === tab.id ? 'text-pos-primary' : 'text-pos-secondary hover:text-pos-light'}`}
                                >
                                    <tab.icon size={16} />
                                    <span>{tab.label}</span>
                                    {activeTab === tab.id && <div className="absolute bottom-0 left-0 right-0 h-1 bg-pos-primary animate-in fade-in duration-300"></div>}
                                </button>
                            ))}
                        </div>

                        <div className="flex-1 p-6 overflow-y-auto">
                            {activeTab === 'history' && (
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="text-[10px] uppercase font-black text-pos-secondary border-b border-pos-secondary/10">
                                            <th className="pb-4">Invoice #</th>
                                            <th className="pb-4">Date</th>
                                            <th className="pb-4">Items</th>
                                            <th className="pb-4 text-right">Total</th>
                                            <th className="pb-4 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-pos-secondary/5">
                                        {[1, 2, 3].map(i => (
                                            <tr key={i} className="group hover:bg-pos-dark/40 transition-all">
                                                <td className="py-4 font-bold text-sm text-pos-primary">#INV-2024-00{i}</td>
                                                <td className="py-4 text-sm text-pos-light">May {12 + i}, 2024</td>
                                                <td className="py-4 text-sm text-pos-secondary">4 Items</td>
                                                <td className="py-4 text-right font-black text-sm">$250.00</td>
                                                <td className="py-4 text-right">
                                                    <button className="p-2 text-pos-secondary hover:text-pos-light"><ExternalLink size={16} /></button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                            {activeTab === 'statement' && (
                                <div className="h-full flex flex-col items-center justify-center p-12 text-center text-pos-secondary/30">
                                    <FileText size={80} strokeWidth={1} />
                                    <p className="mt-4 font-bold uppercase tracking-widest text-sm">Account Ledger Loading...</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerDetailPage;
