import React, { useState } from 'react';
import {
    Plus,
    Search,
    User,
    Phone,
    Mail,
    DollarSign,
    ArrowRight,
    MoreVertical,
    ExternalLink,
    ChevronRight
} from 'lucide-react';

const SuppliersPage = () => {
    const [searchTerm, setSearchTerm] = useState('');

    const suppliers = [
        { id: 1, name: 'Global Tech Distro', contact: 'Mark Wilson', email: 'mark@globaltech.com', phone: '+1 234 567 890', purchases: '$54,200', balance: '$12,400', status: 'Active' },
        { id: 2, name: 'Fashion Hub Co', contact: 'Sarah Jenkins', email: 'sarah@fashionhub.io', phone: '+1 987 654 321', purchases: '$125,000', balance: '$0.00', status: 'Active' },
        { id: 3, name: 'Eco Wood Furnishings', contact: 'David Atten', email: 'david@ecowood.net', phone: '+1 555 012 345', purchases: '$8,500', balance: '$2,100', status: 'Active' },
        { id: 4, name: 'Swift Food Logistics', contact: 'Anita Desai', email: 'anita@swiftfood.com', phone: '+1 444 987 654', purchases: '$320,000', balance: '$45,000', status: 'Active' },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-pos-secondary" size={18} />
                    <input
                        type="text"
                        placeholder="Search suppliers by name or email..."
                        className="w-full pl-10 pr-4 py-2 bg-pos-terminal/50 border border-pos-secondary/20 rounded-lg text-pos-light focus:outline-none focus:border-pos-primary transition-colors"
                        value={searchTerm}
                    />
                </div>

                <button className="flex items-center space-x-2 px-4 py-2 bg-pos-primary text-white rounded-lg hover:bg-pos-primary/90 shadow-lg shadow-pos-primary/20 transition-all font-bold">
                    <Plus size={18} />
                    <span>Add Supplier</span>
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {suppliers.map(s => (
                    <div key={s.id} className="bg-pos-terminal/40 rounded-2xl border border-pos-secondary/10 p-6 hover:border-pos-primary/30 transition-all group relative overflow-hidden">
                        {/* Background Decoration */}
                        <div className="absolute -right-4 -top-4 opacity-[0.03] group-hover:scale-110 transition-transform">
                            <User size={120} />
                        </div>

                        <div className="flex items-start justify-between relative">
                            <div className="flex items-center space-x-4">
                                <div className="w-14 h-14 rounded-2xl bg-pos-dark flex items-center justify-center border border-pos-secondary/20 text-pos-primary group-hover:bg-pos-primary group-hover:text-white transition-all">
                                    <User size={28} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-pos-light">{s.name}</h3>
                                    <p className="text-xs text-pos-secondary">Contact: {s.contact}</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-2">
                                <button className="p-2 text-pos-secondary hover:text-pos-light hover:bg-pos-secondary/20 rounded-lg transition-all">
                                    <MoreVertical size={18} />
                                </button>
                            </div>
                        </div>

                        <div className="mt-8 grid grid-cols-2 gap-8 border-t border-pos-secondary/10 pt-6">
                            <div>
                                <div className="flex items-center space-x-2 text-xs text-pos-secondary mb-3">
                                    <Mail size={12} />
                                    <span>{s.email}</span>
                                </div>
                                <div className="flex items-center space-x-2 text-xs text-pos-secondary">
                                    <Phone size={12} />
                                    <span>{s.phone}</span>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] text-pos-secondary uppercase font-black">Balance Due</p>
                                <p className={`text-xl font-black mt-1 ${s.balance === '$0.00' ? 'text-pos-success' : 'text-pos-danger'}`}>
                                    {s.balance}
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 flex items-center justify-between">
                            <div>
                                <span className="text-[10px] text-pos-secondary font-bold uppercase tracking-widest">Total Purchases</span>
                                <p className="text-sm font-bold text-pos-light">{s.purchases}</p>
                            </div>
                            <button className="flex items-center space-x-2 text-pos-primary hover:text-white text-xs font-bold transition-colors group/btn">
                                <span>View Statement</span>
                                <ExternalLink size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SuppliersPage;
