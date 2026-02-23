import React, { useState } from 'react';
import {
    X,
    CheckCircle2,
    AlertCircle,
    Package,
    ArrowRight,
    Calculator,
    Scan,
    RefreshCcw,
    Truck
} from 'lucide-react';

const ReceivePurchaseModal = ({ purchase, onClose }) => {
    const [receivedItems, setReceivedItems] = useState([
        { id: 1, name: 'Nike Air Max 270', ordered: 100, already_received: 0, current_receiving: 100 },
        { id: 2, name: 'Smart Watch Series 7', ordered: 20, already_received: 5, current_receiving: 15 },
    ]);

    const handleQtyChange = (id, val) => {
        setReceivedItems(prev => prev.map(item =>
            item.id === id ? { ...item, current_receiving: parseInt(val) || 0 } : item
        ));
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-pos-dark/80 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-pos-terminal border border-pos-secondary/20 rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="p-8 border-b border-pos-secondary/10 flex justify-between items-start bg-pos-terminal/50 backdrop-blur-md">
                    <div className="flex items-center space-x-4">
                        <div className="w-14 h-14 rounded-2xl bg-pos-primary/10 flex items-center justify-center text-pos-primary shadow-inner">
                            <Truck size={28} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-pos-light uppercase tracking-tighter">Receive Inventory</h2>
                            <p className="text-xs text-pos-secondary">Updating stock for <strong>PO-20260218-A1</strong></p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-pos-danger/10 text-pos-secondary hover:text-pos-danger rounded-xl transition-all"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-8 overflow-y-auto flex-1 custom-scrollbar">
                    <div className="bg-pos-info/5 border border-pos-info/20 rounded-2xl p-6 mb-8 flex items-start space-x-4">
                        <AlertCircle className="text-pos-info mt-1" size={20} />
                        <div>
                            <h5 className="text-sm font-bold text-pos-info">Warehouse: Main Hub</h5>
                            <p className="text-[10px] text-pos-secondary mt-1">Received items will be automatically added to the designated warehouse inventory. Partial receiving is supported.</p>
                        </div>
                    </div>

                    <div className="bg-pos-dark/40 rounded-2xl border border-pos-secondary/10 overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-pos-terminal/60 text-pos-secondary text-[10px] uppercase font-bold tracking-widest">
                                <tr>
                                    <th className="px-6 py-4">Item Name</th>
                                    <th className="px-6 py-4 text-center">Ordered</th>
                                    <th className="px-6 py-4 text-center">Received (Prev)</th>
                                    <th className="px-6 py-4 text-center">Receiving Now</th>
                                    <th className="px-6 py-4 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-pos-secondary/10">
                                {receivedItems.map(item => {
                                    const totalAfter = item.already_received + item.current_receiving;
                                    const isFull = totalAfter >= item.ordered;
                                    return (
                                        <tr key={item.id} className="hover:bg-pos-secondary/5 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center space-x-3">
                                                    <Package size={16} className="text-pos-secondary" />
                                                    <span className="text-sm font-bold text-pos-light">{item.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center text-sm font-mono text-pos-light">{item.ordered}</td>
                                            <td className="px-6 py-4 text-center text-sm font-mono text-pos-secondary">{item.already_received}</td>
                                            <td className="px-6 py-4">
                                                <div className="w-24 mx-auto relative group">
                                                    <input
                                                        type="number"
                                                        className={`w-full bg-pos-dark border rounded-xl px-4 py-2 text-sm text-center font-black focus:outline-none transition-all ${isFull ? 'border-pos-success text-pos-success' : 'border-pos-secondary/30 text-pos-light focus:border-pos-primary'
                                                            }`}
                                                        value={item.current_receiving}
                                                        onChange={(e) => handleQtyChange(item.id, e.target.value)}
                                                    />
                                                    <RefreshCcw size={10} className="absolute -right-2 top-1/2 -translate-y-1/2 text-pos-secondary group-hover:rotate-180 transition-transform cursor-pointer" />
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                {isFull ? (
                                                    <div className="flex items-center justify-end text-pos-success space-x-1">
                                                        <CheckCircle2 size={16} />
                                                        <span className="text-[10px] uppercase font-black">Complete</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-[10px] uppercase font-black text-pos-secondary">Pending</span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-8 bg-pos-terminal/80 border-t border-pos-secondary/10 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2 text-xs text-pos-secondary">
                            <Calculator size={14} />
                            <span>Total Items Selected: {receivedItems.filter(i => i.current_receiving > 0).length}</span>
                        </div>
                    </div>
                    <div className="flex space-x-4">
                        <button
                            onClick={onClose}
                            className="px-6 py-3 text-sm font-bold text-pos-secondary hover:text-pos-light transition-all"
                        >
                            Draft for Later
                        </button>
                        <button className="flex items-center space-x-2 px-10 py-3 bg-pos-success text-white rounded-2xl hover:bg-pos-success/90 shadow-xl shadow-pos-success/20 transition-all font-black uppercase tracking-widest">
                            <CheckCircle2 size={18} />
                            <span>Confirm Receipt</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReceivePurchaseModal;
