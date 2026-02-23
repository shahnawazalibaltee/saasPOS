import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Check, X } from 'lucide-react';

const BarcodeScanner = ({ onScan, onSearch, products = [], onAddProduct, autoFocusTrigger }) => {
    const [query, setQuery] = useState('');
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [dropdownIndex, setDropdownIndex] = useState(0);
    const [lastScan, setLastScan] = useState(null);
    const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 0 });

    const scanBuffer = useRef('');
    const scanTimer = useRef(null);
    const inputRef = useRef(null);
    const wrapperRef = useRef(null);
    const dropdownRef = useRef(null);

    // Auto-focus on F2
    useEffect(() => {
        if (autoFocusTrigger && inputRef.current) inputRef.current.focus();
    }, [autoFocusTrigger]);

    // Filter products
    const filtered = query.length > 0
        ? products.filter(p => {
            const q = query.toLowerCase();
            return (
                p.name?.toLowerCase().includes(q) ||
                p.barcode?.toLowerCase().includes(q) ||
                p.sku?.toLowerCase().includes(q)
            );
        }).slice(0, 7)
        : [];

    // Notify parent & reset dropdown index on query change
    useEffect(() => {
        if (onSearch) onSearch(query);
        setDropdownIndex(0);
    }, [query]);

    useEffect(() => {
        setDropdownOpen(filtered.length > 0 && query.length > 0);
    }, [filtered.length, query]);

    // Recalculate fixed dropdown position whenever it opens
    useEffect(() => {
        if (dropdownOpen && wrapperRef.current) {
            const rect = wrapperRef.current.getBoundingClientRect();
            setDropdownPos({
                top: rect.bottom + 8,
                left: rect.left,
                width: rect.width,
            });
        }
    }, [dropdownOpen]);

    // Scroll highlighted row into view
    useEffect(() => {
        if (dropdownRef.current) {
            const item = dropdownRef.current.querySelector(`[data-idx="${dropdownIndex}"]`);
            if (item) item.scrollIntoView({ block: 'nearest' });
        }
    }, [dropdownIndex]);

    const handleScanDetected = useCallback((code) => {
        setLastScan(code);
        if (onScan) onScan(code);
        setQuery('');
        setTimeout(() => setLastScan(null), 2500);
    }, [onScan]);

    // USB HID barcode scanner: fast keystrokes ending in Enter
    useEffect(() => {
        const handleGlobalKeyPress = (e) => {
            if (document.activeElement === inputRef.current) return;
            if (e.key.length > 1 && e.key !== 'Enter') return;
            clearTimeout(scanTimer.current);
            if (e.key === 'Enter') {
                if (scanBuffer.current.length > 3) handleScanDetected(scanBuffer.current);
                scanBuffer.current = '';
            } else {
                scanBuffer.current += e.key;
                scanTimer.current = setTimeout(() => { scanBuffer.current = ''; }, 80);
            }
        };
        window.addEventListener('keypress', handleGlobalKeyPress);
        return () => { window.removeEventListener('keypress', handleGlobalKeyPress); clearTimeout(scanTimer.current); };
    }, [handleScanDetected]);

    const handleKeyDown = (e) => {
        if (!dropdownOpen) {
            if (e.key === 'Enter' && query.length > 3) {
                const exact = products.find(p => p.barcode?.toLowerCase() === query.toLowerCase());
                if (exact) { handleScanDetected(query); setQuery(''); }
            }
            return;
        }
        if (e.key === 'ArrowDown') { e.preventDefault(); setDropdownIndex(i => Math.min(i + 1, filtered.length - 1)); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); setDropdownIndex(i => Math.max(i - 1, 0)); }
        else if (e.key === 'Enter') {
            e.preventDefault();
            const sel = filtered[dropdownIndex];
            if (sel) { if (onAddProduct) onAddProduct(sel); setQuery(''); setDropdownOpen(false); inputRef.current?.focus(); }
        } else if (e.key === 'Escape') { setQuery(''); setDropdownOpen(false); }
    };

    const handleSelect = (product) => {
        if (onAddProduct) onAddProduct(product);
        setQuery('');
        setDropdownOpen(false);
        inputRef.current?.focus();
    };

    return (
        <div ref={wrapperRef} className="relative w-full">
            {/* Input row */}
            <div className="flex items-center px-3 py-1.5">
                <Search size={16} className="text-white/30 flex-shrink-0 mr-2" />
                <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onFocus={() => { if (filtered.length > 0) setDropdownOpen(true); }}
                    onBlur={() => setTimeout(() => setDropdownOpen(false), 160)}
                    placeholder="Search by name, SKU or scan barcode…"
                    autoComplete="off"
                    spellCheck={false}
                    className="flex-1 bg-transparent border-none focus:ring-0 outline-none text-sm text-white/90 placeholder:text-white/20 font-semibold min-w-0"
                />
                {query && (
                    <button
                        onMouseDown={e => { e.preventDefault(); setQuery(''); inputRef.current?.focus(); }}
                        className="ml-2 text-white/20 hover:text-white/60 transition-colors flex-shrink-0"
                    >
                        <X size={14} />
                    </button>
                )}
            </div>

            {/* Dropdown — fixed so it escapes any stacking context */}
            {dropdownOpen && (
                <div
                    ref={dropdownRef}
                    style={{ position: 'fixed', top: dropdownPos.top, left: dropdownPos.left, width: dropdownPos.width }}
                    className="z-[9999] bg-[#0d1526] border border-white/10 rounded-2xl overflow-hidden shadow-2xl shadow-black/70"
                >
                    {filtered.map((product, idx) => (
                        <div
                            key={product.id}
                            data-idx={idx}
                            onMouseDown={e => { e.preventDefault(); handleSelect(product); }}
                            className={`flex items-center justify-between px-5 py-3 cursor-pointer transition-all ${idx === dropdownIndex
                                ? 'bg-blue-500/20 border-l-2 border-blue-400'
                                : 'hover:bg-white/5 border-l-2 border-transparent'
                                }`}
                        >
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-black text-white truncate uppercase tracking-tight">{product.name}</p>
                                <p className="text-[10px] text-white/30 font-mono mt-0.5">
                                    {product.barcode || product.sku || '—'}
                                    <span className="mx-2 opacity-30">·</span>
                                    {product.category?.name || 'Item'}
                                </p>
                            </div>
                            <div className="flex items-center space-x-3 ml-4 flex-shrink-0">
                                <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${product.stock < 10 ? 'text-red-400 bg-red-400/10' : 'text-emerald-400 bg-emerald-400/10'}`}>
                                    {product.stock} stk
                                </span>
                                <span className="text-sm font-black text-blue-400">${product.price}</span>
                            </div>
                        </div>
                    ))}
                    <div className="px-5 py-2 border-t border-white/5 flex items-center space-x-4 bg-white/[0.02]">
                        <span className="text-[9px] text-white/20 font-bold uppercase">↑↓ Navigate</span>
                        <span className="text-[9px] text-white/20 font-bold uppercase">↵ Add to Cart</span>
                        <span className="text-[9px] text-white/20 font-bold uppercase">Esc Close</span>
                    </div>
                </div>
            )}

            {/* Barcode scan toast */}
            {lastScan && (
                <div className="fixed bottom-8 right-8 bg-emerald-500 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center space-x-3 border border-emerald-400/50 z-[9999]">
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center"><Check size={20} /></div>
                    <div>
                        <p className="text-[10px] uppercase font-black opacity-80">Barcode Scanned</p>
                        <p className="text-lg font-black tracking-widest">{lastScan}</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BarcodeScanner;
