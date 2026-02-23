import React, { useState, useEffect } from 'react';
import {
    ArrowLeftRight,
    RotateCcw,
    Search,
    Warehouse,
    History,
    AlertTriangle,
    ChevronDown,
    User,
    Clock,
    RefreshCw
} from 'lucide-react';
import { authFetch } from '../../utils/api';

const StockPage = () => {
    const [activeTab, setActiveTab] = useState('inventory');
    const [warehouses, setWarehouses] = useState([]);
    const [stockData, setStockData] = useState([]);
    const [movements, setMovements] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const whRes = await authFetch('/api/admin/warehouses');
            if (whRes.ok) {
                const whData = await whRes.json();
                setWarehouses(whData || []);
            }

            if (activeTab === 'inventory') {
                const stockRes = await authFetch('/api/admin/stock');
                if (stockRes.ok) {
                    const sData = await stockRes.json();
                    setStockData(sData.data || []);
                }
            } else {
                const movRes = await authFetch('/api/admin/stock/movements');
                if (movRes.ok) {
                    const mData = await movRes.json();
                    setMovements(mData.data || []);
                }
            }
        } catch (error) {
            console.error('Error fetching stock data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center space-x-4 border-b border-pos-secondary/10 px-2">
                <button
                    onClick={() => setActiveTab('inventory')}
                    className={`px-6 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'inventory' ? 'border-pos-primary text-pos-primary' : 'border-transparent text-pos-secondary hover:text-pos-light'}`}
                >
                    Inventory Levels
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    className={`px-6 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'history' ? 'border-pos-primary text-pos-primary' : 'border-transparent text-pos-secondary hover:text-pos-light'}`}
                >
                    Movement History
                </button>
            </div>

            {isLoading ? (
                <div className="h-64 flex items-center justify-center">
                    <RefreshCw className="animate-spin text-pos-primary" size={48} />
                </div>
            ) : activeTab === 'inventory' ? (
                <div className="space-y-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-pos-secondary" size={16} />
                            <input type="text" placeholder="Filter inventory..." className="w-full bg-pos-dark border border-pos-secondary/20 rounded-lg pl-10 pr-4 py-2 text-sm text-pos-light focus:border-pos-primary outline-none" />
                        </div>
                        <div className="flex items-center gap-3">
                            <button className="flex items-center space-x-2 px-4 py-2 bg-pos-terminal border border-pos-secondary/20 text-pos-secondary hover:text-pos-light rounded-lg text-sm transition-all text-xs font-bold">
                                <ArrowLeftRight size={14} />
                                <span>Transfer Stock</span>
                            </button>
                            <button className="flex items-center space-x-2 px-4 py-2 bg-pos-terminal border border-pos-secondary/20 text-pos-secondary hover:text-pos-light rounded-lg text-sm transition-all text-xs font-bold">
                                <RotateCcw size={14} />
                                <span>Adjustment</span>
                            </button>
                        </div>
                    </div>

                    <div className="bg-pos-terminal/40 rounded-xl border border-pos-secondary/10 overflow-x-auto shadow-xl">
                        <table className="w-full text-left min-w-[800px]">
                            <thead className="bg-pos-terminal/60 text-pos-secondary text-[10px] uppercase font-bold tracking-widest">
                                <tr>
                                    <th className="px-6 py-4 min-w-[200px]">Product / SKU</th>
                                    {warehouses.map(wh => (
                                        <th key={wh.id} className="px-6 py-4 text-center border-l border-pos-secondary/5">
                                            <div className="flex flex-col items-center">
                                                <Warehouse size={14} className="mb-1 text-pos-primary" />
                                                <span>{wh.name}</span>
                                            </div>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-pos-secondary/10">
                                {stockData.length > 0 ? stockData.map(item => (
                                    <tr key={item.id} className="hover:bg-pos-secondary/5 transition-colors">
                                        <td className="px-6 py-4">
                                            <p className="text-sm font-semibold text-pos-light">{item.product?.name}</p>
                                            <p className="text-[10px] text-pos-secondary font-mono">{item.product?.sku}</p>
                                        </td>
                                        {warehouses.map(wh => {
                                            const qty = item.warehouse_id === wh.id ? item.quantity : 0; // Simplified for this view
                                            return (
                                                <td key={wh.id} className={`px-6 py-4 text-center border-l border-pos-secondary/5 ${qty === 0 ? 'bg-pos-danger/5' : ''}`}>
                                                    <span className={`text-lg font-black ${qty === 0 ? 'text-pos-danger' : qty < 5 ? 'text-pos-warning' : 'text-pos-light'}`}>
                                                        {qty}
                                                    </span>
                                                </td>
                                            );
                                        })}
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={warehouses.length + 1} className="py-20 text-center text-pos-secondary font-bold uppercase tracking-widest text-xs opacity-50">
                                            No inventory records found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="space-y-4">
                    {movements.length > 0 ? movements.map(m => (
                        <div key={m.id} className="bg-pos-terminal/30 border border-pos-secondary/10 rounded-xl p-4 flex items-center justify-between hover:border-pos-primary/30 transition-all group">
                            <div className="flex items-center space-x-4">
                                <div className={`p-3 rounded-lg ${m.quantity > 0 ? 'bg-pos-success/10 text-pos-success' : 'bg-pos-danger/10 text-pos-danger'}`}>
                                    <History size={20} />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-pos-light">{m.product?.name}</h4>
                                    <div className="flex items-center space-x-2 text-[10px] text-pos-secondary mt-1">
                                        <Warehouse size={12} />
                                        <span>{m.warehouse?.name}</span>
                                        <span className="opacity-20">|</span>
                                        <User size={12} />
                                        <span>{m.creator?.name || 'System'}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className={`text-lg font-black ${m.quantity > 0 ? 'text-pos-success' : 'text-pos-danger'}`}>
                                    {m.quantity > 0 ? '+' : ''}{m.quantity}
                                </p>
                                <div className="flex items-center justify-end text-[10px] text-pos-secondary mt-1">
                                    <Clock size={12} className="mr-1" />
                                    <span>{new Date(m.created_at).toLocaleTimeString()}</span>
                                </div>
                            </div>
                        </div>
                    )) : (
                        <div className="py-20 text-center text-pos-secondary font-bold uppercase tracking-widest text-xs opacity-50 bg-pos-terminal/20 rounded-xl border border-dashed border-pos-secondary/20">
                            No movement history found
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default StockPage;
