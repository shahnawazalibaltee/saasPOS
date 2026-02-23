import React, { useState } from 'react';
import {
    ArrowLeft,
    Search,
    Warehouse,
    Truck,
    Trash2,
    Plus,
    DollarSign,
    Percent,
    Calculator,
    Save,
    User,
    Package
} from 'lucide-react';

const PurchaseForm = () => {
    const [items, setItems] = useState([
        { id: 1, name: 'Nike Air Max 270', cost: 85, qty: 100, tax: 5, discount: 0, total: 8925 },
        { id: 2, name: 'Smart Watch Series 7', cost: 250, qty: 20, tax: 10, discount: 50, total: 5450 },
    ]);

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex items-center justify-between bg-pos-terminal border border-pos-secondary/10 p-6 rounded-2xl shadow-xl">
                <div className="flex items-center space-x-4">
                    <button className="p-2 hover:bg-pos-secondary/10 rounded-full transition-all text-pos-secondary hover:text-pos-light">
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h2 className="text-2xl font-black text-pos-light uppercase tracking-tighter">New Purchase Order</h2>
                        <p className="text-xs text-pos-secondary">Drafting order for inventory replenishment</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="text-right">
                        <p className="text-xs text-pos-secondary font-bold uppercase tracking-widest">Grand Total</p>
                        <p className="text-3xl font-black text-pos-primary">$14,375.00</p>
                    </div>
                    <button className="flex items-center space-x-2 px-8 py-3 bg-pos-primary text-white rounded-xl hover:bg-pos-primary/90 shadow-lg shadow-pos-primary/30 transition-all font-bold">
                        <Save size={18} />
                        <span>Place Order</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Side: Order Details */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Select Supplier & Info */}
                    <div className="bg-pos-terminal/40 rounded-2xl border border-pos-secondary/10 p-6 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-pos-secondary uppercase tracking-widest flex items-center">
                                    <User size={12} className="mr-2 text-pos-primary" />
                                    Supplier
                                </label>
                                <div className="relative">
                                    <select className="w-full bg-pos-dark border border-pos-secondary/20 rounded-xl px-4 py-3 text-sm text-pos-light focus:border-pos-primary outline-none appearance-none cursor-pointer">
                                        <option>Search Supplier...</option>
                                        <option>Global Tech Distro</option>
                                        <option>Fashion Hub Co</option>
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-pos-secondary">
                                        <ArrowLeft size={16} className="-rotate-90" />
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-pos-secondary uppercase tracking-widest flex items-center">
                                    <Warehouse size={12} className="mr-2 text-pos-primary" />
                                    Receipt Warehouse
                                </label>
                                <select className="w-full bg-pos-dark border border-pos-secondary/20 rounded-xl px-4 py-3 text-sm text-pos-light focus:border-pos-primary outline-none">
                                    <option>Main Warehouse</option>
                                    <option>Downtown Outlet</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-pos-secondary uppercase tracking-widest">Order Date</label>
                                <input type="date" className="w-full bg-pos-dark border border-pos-secondary/20 rounded-xl px-4 py-3 text-sm text-pos-light focus:border-pos-primary outline-none [color-scheme:dark]" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-pos-secondary uppercase tracking-widest">Expected Date</label>
                                <input type="date" className="w-full bg-pos-dark border border-pos-secondary/20 rounded-xl px-4 py-3 text-sm text-pos-light focus:border-pos-primary outline-none [color-scheme:dark]" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-pos-secondary uppercase tracking-widest">Payment Status</label>
                                <select className="w-full bg-pos-dark border border-pos-secondary/20 rounded-xl px-4 py-3 text-sm text-pos-light focus:border-pos-primary outline-none">
                                    <option>Unpaid</option>
                                    <option>Partial</option>
                                    <option>Paid</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Product Search & Table */}
                    <div className="bg-pos-terminal/40 rounded-2xl border border-pos-secondary/10 overflow-hidden flex flex-col min-h-[400px]">
                        <div className="p-4 border-b border-pos-secondary/10 bg-pos-terminal/60">
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-pos-secondary" size={18} />
                                <input
                                    type="text"
                                    placeholder="Scan barcode or type product name..."
                                    className="w-full pl-12 pr-4 py-4 bg-pos-dark border border-pos-secondary/20 rounded-xl text-pos-light focus:border-pos-primary outline-none shadow-inner"
                                />
                            </div>
                        </div>

                        <div className="flex-1 overflow-auto">
                            <table className="w-full text-left">
                                <thead className="bg-pos-terminal/20 text-pos-secondary text-[10px] uppercase font-bold tracking-widest">
                                    <tr>
                                        <th className="px-6 py-4">Item</th>
                                        <th className="px-6 py-4 text-center">Cost</th>
                                        <th className="px-6 py-4 text-center">Qty</th>
                                        <th className="px-6 py-4 text-center">Tax/Disc</th>
                                        <th className="px-6 py-4 text-right">Subtotal</th>
                                        <th className="px-6 py-4"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-pos-secondary/10">
                                    {items.map(item => (
                                        <tr key={item.id} className="hover:bg-pos-secondary/5 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center space-x-3">
                                                    <div className="p-2 bg-pos-dark border border-pos-secondary/20 rounded-lg">
                                                        <Package size={16} className="text-pos-secondary" />
                                                    </div>
                                                    <span className="text-sm font-bold text-pos-light">{item.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="w-24 mx-auto relative group">
                                                    <DollarSign size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-pos-secondary" />
                                                    <input type="number" className="w-full bg-pos-dark border border-pos-secondary/10 rounded-lg pl-5 pr-2 py-1.5 text-xs text-center text-pos-light group-hover:border-pos-primary outline-none transition-all" defaultValue={item.cost} />
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="w-20 mx-auto">
                                                    <input type="number" className="w-full bg-pos-dark border border-pos-secondary/10 rounded-lg px-2 py-1.5 text-xs text-center text-pos-light focus:border-pos-primary outline-none" defaultValue={item.qty} />
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col items-center space-y-1">
                                                    <span className="text-[10px] text-pos-secondary flex items-center"><Percent size={10} className="mr-1" /> {item.tax}%</span>
                                                    <span className="text-[10px] text-pos-danger flex items-center"><DollarSign size={10} className="mr-1" /> {item.discount}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right font-black text-pos-light text-sm">${item.total.toLocaleString()}</td>
                                            <td className="px-6 py-4 text-right">
                                                <button className="p-2 text-pos-secondary hover:text-pos-danger rounded-lg transition-colors">
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Right Side: Summary Card */}
                <div className="space-y-6">
                    <div className="bg-pos-terminal border border-pos-secondary/10 rounded-2xl p-6 shadow-xl sticky top-8">
                        <div className="flex items-center space-x-2 text-pos-primary mb-6">
                            <Calculator size={20} />
                            <h3 className="text-sm font-black uppercase tracking-widest">Order Summary</h3>
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between text-sm">
                                <span className="text-pos-secondary">Subtotal</span>
                                <span className="text-pos-light font-bold">$13,500.00</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-pos-secondary">Total Tax</span>
                                <span className="text-pos-light font-bold">$925.00</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-pos-secondary">Total Discount</span>
                                <span className="text-pos-danger font-bold">-$50.00</span>
                            </div>
                            <div className="flex justify-between text-sm pt-4 border-t border-pos-secondary/10">
                                <span className="text-pos-secondary">Shipping</span>
                                <div className="relative w-24">
                                    <DollarSign size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-pos-secondary" />
                                    <input type="number" className="w-full bg-pos-dark border border-pos-secondary/20 rounded-lg pl-5 pr-2 py-1 text-xs text-right text-pos-light" defaultValue="0" />
                                </div>
                            </div>
                            <div className="flex flex-col pt-6 border-t-2 border-pos-secondary/10">
                                <div className="flex justify-between items-end">
                                    <span className="text-xs font-black uppercase tracking-tighter text-pos-primary">Grand Total</span>
                                    <span className="text-3xl font-black text-pos-light leading-none">$14,375.00</span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-8 space-y-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-pos-secondary uppercase tracking-widest">Order Notes</label>
                                <textarea className="w-full bg-pos-dark border border-pos-secondary/20 rounded-xl p-3 text-xs text-pos-light h-24 focus:border-pos-primary outline-none" placeholder="Add some notes for this order..."></textarea>
                            </div>
                        </div>
                    </div>

                    <div className="bg-pos-warning/5 border border-pos-warning/20 rounded-2xl p-6">
                        <div className="flex items-start space-x-3">
                            <Truck className="text-pos-warning mt-1" size={20} />
                            <div>
                                <h5 className="text-sm font-bold text-pos-warning">Stock Update</h5>
                                <p className="text-[10px] text-pos-secondary mt-1 leading-relaxed">Inventory levels will NOT be updated immediately. Stock will only be added to <strong>Main Warehouse</strong> once the items are marked as <strong>Received</strong>.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PurchaseForm;
