import React, { useState } from 'react';
import { Search, UserPlus, Star, ChevronDown, User, ShieldCheck } from 'lucide-react';

const CustomerSelector = ({ onSelect, selectedCustomer }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const mockSearch = (val) => {
        setQuery(val);
        if (val.length > 2) {
            setResults([
                { id: 1, name: 'John Doe', phone: '+1 555-0123', points: 1250, group: 'VIP', discount: '10%' },
                { id: 2, name: 'Jane Smith', phone: '+1 555-0456', points: 450, group: null, discount: null },
            ]);
            setIsDropdownOpen(true);
        } else {
            setResults([]);
            setIsDropdownOpen(false);
        }
    };

    return (
        <div className="relative group">
            {!selectedCustomer ? (
                <div className="flex items-center space-x-2 bg-pos-dark border border-pos-secondary/10 rounded-2xl p-2 transition-all hover:border-pos-primary/50">
                    <div className="p-2 text-pos-secondary group-hover:text-pos-primary transition-all">
                        <Search size={20} />
                    </div>
                    <input
                        type="text"
                        placeholder="Search by name or phone..."
                        className="flex-1 bg-transparent border-none outline-none text-sm font-bold text-pos-light placeholder:text-pos-secondary/50 placeholder:font-normal"
                        value={query}
                        onChange={(e) => mockSearch(e.target.value)}
                        onFocus={() => query.length > 2 && setIsDropdownOpen(true)}
                    />
                    <button className="p-2 bg-pos-terminal border border-pos-secondary/10 rounded-xl text-pos-secondary hover:text-pos-primary transition-all shadow-lg">
                        <UserPlus size={20} />
                    </button>
                </div>
            ) : (
                <div className="flex items-center justify-between bg-pos-primary/10 border border-pos-primary/30 rounded-2xl p-3 animate-in zoom-in-95 duration-200">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-xl bg-pos-primary flex items-center justify-center text-white shadow-lg shadow-pos-primary/30">
                            <User size={20} />
                        </div>
                        <div>
                            <p className="text-sm font-black text-pos-light flex items-center space-x-2">
                                <span>{selectedCustomer.name}</span>
                                {selectedCustomer.group && (
                                    <span className="flex items-center space-x-1 px-2 py-0.5 bg-pos-primary text-[8px] uppercase tracking-widest text-white rounded-full">
                                        <ShieldCheck size={8} />
                                        <span>{selectedCustomer.group}</span>
                                    </span>
                                )}
                            </p>
                            <div className="flex items-center space-x-4 mt-1">
                                <div className="flex items-center space-x-1 text-[10px] text-pos-primary font-bold">
                                    <Star size={10} fill="currentColor" />
                                    <span>{selectedCustomer.points.toLocaleString()} Points</span>
                                </div>
                                {selectedCustomer.discount && (
                                    <p className="text-[10px] text-pos-success font-black border border-pos-success/30 px-2 rounded-lg">{selectedCustomer.discount} Group Discount Applied</p>
                                )}
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={() => onSelect(null)}
                        className="p-2 text-pos-secondary hover:text-pos-danger transition-all rounded-xl"
                    >
                        <ChevronDown size={20} />
                    </button>
                </div>
            )}

            {/* Results Dropdown */}
            {isDropdownOpen && results.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-pos-terminal border border-pos-secondary/20 shadow-2xl rounded-2xl overflow-hidden z-[60] animate-in slide-in-from-top-2 duration-300">
                    <div className="p-2 border-b border-pos-secondary/5 bg-pos-dark/40 text-[10px] uppercase font-black tracking-widest text-pos-secondary px-4">
                        Search Results ({results.length})
                    </div>
                    <div className="max-h-[300px] overflow-y-auto">
                        {results.map(res => (
                            <button
                                key={res.id}
                                onClick={() => {
                                    onSelect(res);
                                    setIsDropdownOpen(false);
                                    setQuery('');
                                }}
                                className="w-full p-4 flex items-center justify-between hover:bg-pos-primary/10 text-left border-b border-pos-secondary/5 transition-all outline-none"
                            >
                                <div>
                                    <p className="font-bold text-pos-light text-sm">{res.name}</p>
                                    <p className="text-xs text-pos-secondary">{res.phone}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-black uppercase text-pos-primary tracking-widest">{res.points.toLocaleString()} PTS</p>
                                    {res.group && <p className="text-[8px] font-bold text-pos-secondary uppercase tracking-widest mt-1">{res.group} VIP</p>}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default CustomerSelector;
