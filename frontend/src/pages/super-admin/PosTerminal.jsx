import React, { useState, useEffect, useRef } from 'react';
import {
    Grid,
    User,
    ShoppingCart,
    Trash2,
    Minus,
    Plus,
    Zap,
    Loader2,
    Camera,
    Lock,
    DollarSign,
    RotateCcw,
    Keyboard
} from 'lucide-react';
import usePosStore from '../../store/usePosStore';
import { useOfflinePOS } from '../../hooks/useOfflinePOS';
import BarcodeScanner from '../../components/super-admin/BarcodeScanner';
import CameraScanner from '../../components/super-admin/CameraScanner';
import PaymentModal from '../../components/super-admin/PaymentModal';
import CustomerSelector from '../../components/super-admin/CustomerSelector';
import CashTransactionModal from '../../components/super-admin/CashTransactionModal';

const PosTerminal = () => {
    const { items, customer, setCustomer, addItem, removeItem, updateQty, getTotals, clearCart, holdSale, promoCode, setPromoCode, cartDiscount } = usePosStore();
    const { getProducts, createSale, isLoading } = useOfflinePOS();

    const [products, setProducts] = React.useState([]);
    const [activeCategory, setActiveCategory] = React.useState('All');
    const [showPayment, setShowPayment] = React.useState(false);
    const [showCashModal, setShowCashModal] = React.useState(false);
    const [showCameraScanner, setShowCameraScanner] = React.useState(false);
    const [showShortcutsHelp, setShowShortcutsHelp] = React.useState(false);
    const [selectedIndex, setSelectedIndex] = React.useState(0);
    const [searchFocusTrigger, setSearchFocusTrigger] = React.useState(0);

    // Search query from BarcodeScanner live search
    const [searchQuery, setSearchQuery] = React.useState('');

    // Selected cart item index for keyboard qty control
    const [selectedCartIdx, setSelectedCartIdx] = React.useState(null);

    const { subtotal, tax, total, discountValue, automatedDiscountTotal, redemptionValue } = getTotals();

    const categories = ['All', 'Footwear', 'Electronics', 'Apparel', 'Accessories', 'Groceries'];

    // Products filtered by BOTH category AND search query
    const categoryFiltered = activeCategory === 'All'
        ? products
        : products.filter(p => p.category?.name === activeCategory || p.category_id?.toString() === activeCategory);

    const filteredProducts = searchQuery.trim().length > 0
        ? categoryFiltered.filter(p => {
            const q = searchQuery.toLowerCase();
            return (
                p.name?.toLowerCase().includes(q) ||
                p.barcode?.toLowerCase().includes(q) ||
                p.sku?.toLowerCase().includes(q)
            );
        })
        : categoryFiltered;

    // Customer Display Sync
    React.useEffect(() => {
        if (window.electron?.display) {
            window.electron.display.updateCart({ items, total, subtotal, discount: discountValue + automatedDiscountTotal + redemptionValue, tax, customer });
        }
    }, [items, total, customer]);

    React.useEffect(() => {
        const fetchProducts = async () => {
            const data = await getProducts();
            setProducts(data || []);
        };
        fetchProducts();
    }, [getProducts]);

    // Auto-select first cart item when cart changes
    React.useEffect(() => {
        if (items.length === 0) setSelectedCartIdx(null);
        else if (selectedCartIdx === null) setSelectedCartIdx(items.length - 1);
        else setSelectedCartIdx(prev => Math.min(prev, items.length - 1));
    }, [items.length]);

    // ──────────────────────────────────────────────
    //  Global Keyboard Shortcuts
    // ──────────────────────────────────────────────
    React.useEffect(() => {
        const handleKeyDown = (e) => {
            const activeEl = document.activeElement;
            const isInput = activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'SELECT';
            const anyModalOpen = showPayment || showCashModal || showCameraScanner;

            // ── Always active ──────────────────────────────
            if (e.key === 'F1') { e.preventDefault(); setShowShortcutsHelp(p => !p); return; }
            if (e.key === 'F2') { e.preventDefault(); setSearchFocusTrigger(p => p + 1); return; }
            if (e.key === 'F12') { e.preventDefault(); if (!anyModalOpen) handleCharge(); return; }
            if (e.key === 'Escape') {
                setShowShortcutsHelp(false);
                setShowPayment(false);
                setShowCashModal(false);
                setShowCameraScanner(false);
                return;
            }

            // ── Only when no modal and not typing ─────────
            if (!anyModalOpen && !isInput) {

                // Arrow navigation on product grid
                if (e.key === 'ArrowRight') { e.preventDefault(); setSelectedIndex(p => Math.min(p + 1, filteredProducts.length - 1)); return; }
                if (e.key === 'ArrowLeft') { e.preventDefault(); setSelectedIndex(p => Math.max(p - 1, 0)); return; }
                if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIndex(p => Math.min(p + 4, filteredProducts.length - 1)); return; }
                if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIndex(p => Math.max(p - 4, 0)); return; }

                // Enter = add highlighted product
                if (e.key === 'Enter' && filteredProducts[selectedIndex]) {
                    e.preventDefault();
                    addItem(filteredProducts[selectedIndex]);
                    return;
                }

                // + / = → increase qty of selected cart item
                if (e.key === '+' || e.key === '=') {
                    const idx = selectedCartIdx !== null ? selectedCartIdx : items.length - 1;
                    if (items[idx]) { updateQty(items[idx].id, items[idx].qty + 1); }
                    return;
                }
                // - → decrease qty of selected cart item
                if (e.key === '-' || e.key === '_') {
                    const idx = selectedCartIdx !== null ? selectedCartIdx : items.length - 1;
                    if (items[idx]) { updateQty(items[idx].id, Math.max(0, items[idx].qty - 1)); }
                    return;
                }
                // Delete / Backspace → remove selected cart item
                if ((e.key === 'Delete' || e.key === 'Backspace') && items.length > 0) {
                    const idx = selectedCartIdx !== null ? selectedCartIdx : items.length - 1;
                    if (items[idx]) { e.preventDefault(); removeItem(items[idx].id); }
                    return;
                }

                // Tab → cycle through cart items
                if (e.key === 'Tab' && items.length > 0) {
                    e.preventDefault();
                    setSelectedCartIdx(p => (p === null ? 0 : (p + 1) % items.length));
                    return;
                }

                // 1–9 → select cart item by index
                if (/^[1-9]$/.test(e.key) && items.length > 0) {
                    const idx = parseInt(e.key) - 1;
                    if (items[idx]) { setSelectedCartIdx(idx); }
                    return;
                }

                // F3 / Delete → clear whole cart
                if (e.key === 'F3') { e.preventDefault(); clearCart(); return; }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [filteredProducts, selectedIndex, items, showPayment, showCashModal, showCameraScanner, showShortcutsHelp, selectedCartIdx]);

    const handleCharge = () => {
        if (items.length === 0) return;
        setShowPayment(true);
    };

    const handleOpenDrawer = async () => {
        if (window.electron) await window.electron.openDrawer();
    };

    const handleSaleComplete = async (paymentData) => {
        const saleData = {
            idempotency_key: `pos-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            customer_id: customer?.id || null,
            warehouse_id: 1,
            register_id: 1,
            shift_id: 1,
            promo_code: promoCode || null,
            cart_discount_type: cartDiscount?.type || 'fixed',
            cart_discount_value: cartDiscount?.value || 0,
            notes: '',
            items: items.map(i => ({
                product_id: i.product_id,
                variant_id: i.variant_id,
                category_id: i.category_id,
                quantity: i.qty,
                unit_price: i.unit_price,
                tax_rate: i.tax_percent || 10,
            })),
            payments: paymentData.payments || [{
                method: paymentData.method,
                amount: paymentData.amount || total,
                reference: paymentData.reference || null
            }],
            tax_mode: 'exclusive'
        };

        const result = await createSale(saleData);
        if (result.sale) {
            if (window.electron?.printer) {
                await window.electron.printer.printReceipt({
                    ...saleData,
                    invoice_no: result.invoice_no,
                    date: new Date().toLocaleDateString(),
                    time: new Date().toLocaleTimeString(),
                    total: result.total,
                    change_due: result.change_amount
                });
            }
            setShowPayment(false);
            clearCart();
            if (window.electron?.display) window.electron.display.updateCart({ type: 'success' });
            alert('Sale completed successfully!');
        } else if (result.message) {
            alert(`Error: ${result.message}`);
        }
    };

    return (
        <div className="h-screen flex bg-pos-dark overflow-hidden font-['Plus_Jakarta_Sans'] select-none">
            {/* ══ LEFT PANEL ══════════════════════════════════════════════════════ */}
            <div className="w-[65%] flex flex-col relative z-10 bg-gradient-to-br from-pos-dark to-pos-terminal">

                {/* Floating Glass Header — two rows */}
                <header className="absolute top-4 left-4 right-4 z-50 premium-blur glass rounded-3xl shadow-2xl border border-white/5 flex flex-col overflow-visible">

                    {/* Row 1: Search + Action Buttons */}
                    <div className="flex items-center space-x-3 p-3">
                        {/* Smart Search — takes ALL remaining width */}
                        <div className="flex-1 bg-white/[0.05] rounded-2xl border border-white/5 min-w-0">
                            <BarcodeScanner
                                autoFocusTrigger={searchFocusTrigger}
                                products={products}
                                onSearch={setSearchQuery}
                                onAddProduct={(product) => {
                                    addItem(product);
                                    setSearchQuery('');
                                }}
                                onScan={(code) => {
                                    const product = products.find(p => p.barcode === code);
                                    if (product) addItem(product);
                                }}
                            />
                        </div>

                        {/* Action icon buttons */}
                        <div className="flex items-center space-x-1 flex-shrink-0">
                            <button onClick={() => setShowCameraScanner(true)} title="Camera Scanner" className="p-2.5 text-white/40 hover:text-pos-primary hover:bg-pos-primary/10 rounded-xl transition-all"><Camera size={17} /></button>
                            <button onClick={handleOpenDrawer} title="Open Drawer" className="p-2.5 text-white/40 hover:text-pos-success hover:bg-pos-success/10 rounded-xl transition-all"><Lock size={17} /></button>
                            <button onClick={() => setShowCashModal(true)} title="Cash In/Out" className="p-2.5 text-white/40 hover:text-pos-info hover:bg-pos-info/10 rounded-xl transition-all"><DollarSign size={17} /></button>
                            <button onClick={() => setShowShortcutsHelp(true)} title="Keyboard Shortcuts (F1)" className="p-2.5 text-white/40 hover:text-white hover:bg-white/10 rounded-xl transition-all"><Keyboard size={17} /></button>
                        </div>
                    </div>

                    {/* Row 2: Category Tabs */}
                    <div className="flex items-center space-x-1 px-3 pb-3 overflow-x-auto no-scrollbar">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`flex-shrink-0 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${activeCategory === cat
                                        ? 'bg-pos-primary text-white shadow-lg shadow-pos-primary/40'
                                        : 'text-white/40 hover:text-white hover:bg-white/10'
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </header>

                {/* ─ Product Grid ─ */}
                <div className="flex-1 overflow-y-auto pt-40 pb-8 px-8 custom-scrollbar">
                    {filteredProducts.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-60 opacity-20 mt-10">
                            <Grid size={48} strokeWidth={1} className="mb-4" />
                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white">No products found</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {filteredProducts.map((product, idx) => (
                                <div
                                    key={product.id}
                                    onClick={() => { setSelectedIndex(idx); addItem(product); }}
                                    className={`glass-card group cursor-pointer border-white/5 pos-card-gradient bg-white/[0.03] transition-all duration-300 ${selectedIndex === idx
                                        ? 'ring-4 ring-pos-primary border-pos-primary/50 scale-[1.02] translate-y-[-4px]'
                                        : 'hover:border-pos-primary/30'
                                        }`}
                                >
                                    <div className="relative aspect-square overflow-hidden m-2 rounded-2xl">
                                        {product.image ? (
                                            <img src={product.image} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" alt={product.name} />
                                        ) : (
                                            <div className="w-full h-full bg-gradient-to-br from-pos-primary/20 via-pos-terminal to-pos-terminal flex items-center justify-center">
                                                <div className="w-16 h-16 rounded-full bg-pos-primary/5 flex items-center justify-center">
                                                    <Zap size={32} className="text-pos-primary opacity-20 group-hover:opacity-60 transition-all duration-500" />
                                                </div>
                                            </div>
                                        )}

                                        {/* Stock Badge */}
                                        <div className="absolute top-3 right-3 premium-blur bg-black/40 border border-white/10 px-3 py-1 rounded-full">
                                            <span className={`text-[9px] font-black tracking-tighter uppercase ${product.stock < 10 ? 'text-pos-danger animate-pulse' : 'text-pos-success'}`}>
                                                {product.stock} In Stock
                                            </span>
                                        </div>

                                        {/* Hover Overlay */}
                                        <div className="absolute inset-0 bg-pos-primary/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-500 backdrop-blur-[2px]">
                                            <div className="w-12 h-12 rounded-full bg-white text-pos-primary flex items-center justify-center shadow-2xl translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                                                <Plus size={24} strokeWidth={3} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-5 pt-2 space-y-1">
                                        <h4 className="text-xs font-black text-white/90 group-hover:text-white transition-colors leading-tight line-clamp-2 uppercase tracking-tight">{product.name}</h4>
                                        <div className="flex items-center justify-between pt-2">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">{product.category?.name || 'Item'}</span>
                                                <span className="text-2xl font-black text-white tracking-tighter leading-none">
                                                    <span className="text-xs text-pos-primary mr-1 opacity-60">$</span>
                                                    {product.price}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* ══ RIGHT PANEL — Cart ══════════════════════════════════════════════ */}
            <div className="w-[35%] flex flex-col premium-blur bg-white/[0.02] border-l border-white/5 relative z-20">
                <div className="absolute inset-0 bg-gradient-to-b from-pos-primary/[0.02] to-transparent pointer-events-none"></div>

                {/* Cart Header */}
                <div className="p-8 pb-6 border-b border-white/5 bg-white/[0.01]">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center space-x-3">
                            <div className="p-2.5 bg-pos-primary/10 rounded-xl text-pos-primary">
                                <ShoppingCart size={20} />
                            </div>
                            <h2 className="text-lg font-black text-white uppercase tracking-widest">Cart</h2>
                        </div>
                        {items.length > 0 && (
                            <div className="flex items-center space-x-2">
                                <div className="px-3 py-1 bg-white/5 rounded-full border border-white/10">
                                    <span className="text-[10px] font-black text-pos-primary uppercase">{items.reduce((a, b) => a + b.qty, 0)} Items</span>
                                </div>
                                {/* keyboard hint */}
                                <div className="px-2 py-1 bg-white/5 rounded-full border border-white/10 flex items-center space-x-1">
                                    <span className="text-[9px] text-white/20 font-bold">TAB</span>
                                    <span className="text-[9px] text-white/20">to select row</span>
                                </div>
                            </div>
                        )}
                    </div>
                    <CustomerSelector onSelect={setCustomer} selectedCustomer={customer} />
                </div>

                {/* Cart Items */}
                <div className="flex-1 overflow-y-auto p-8 pt-6 space-y-4 custom-scrollbar">
                    {items.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center opacity-20">
                            <div className="w-32 h-32 rounded-full border-2 border-dashed border-white/20 flex items-center justify-center mb-6">
                                <ShoppingCart size={48} strokeWidth={1} />
                            </div>
                            <p className="text-[10px] font-black text-white uppercase tracking-[0.4em]">Cart is currently empty</p>
                        </div>
                    ) : (
                        items.map((item, idx) => {
                            const isSelected = selectedCartIdx === idx;
                            return (
                                <div
                                    key={item.id}
                                    onClick={() => setSelectedCartIdx(idx)}
                                    className={`glass border bg-white/[0.03] p-4 rounded-2xl cursor-pointer transition-all ${isSelected
                                        ? 'border-pos-primary/60 bg-pos-primary/5 ring-2 ring-pos-primary/30'
                                        : 'border-white/5 hover:bg-white/[0.06] hover:border-white/10'
                                        }`}
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-start space-x-2 flex-1 min-w-0 pr-4">
                                            {/* Row number badge */}
                                            <span className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-md text-[9px] font-black flex items-center justify-center ${isSelected ? 'bg-pos-primary text-white' : 'bg-white/5 text-white/30'}`}>
                                                {idx + 1}
                                            </span>
                                            <div>
                                                <p className="text-xs font-black text-white uppercase leading-tight truncate">{item.name}</p>
                                                <div className="flex items-center space-x-2 mt-1">
                                                    <span className="text-[10px] font-bold text-white/40 tracking-tighter">${item.price} / unit</span>
                                                    {item.automated_discount > 0 && (
                                                        <span className="text-[8px] font-black text-pos-info bg-pos-info/10 px-2 py-0.5 rounded leading-none uppercase">Event Active</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <button onClick={(e) => { e.stopPropagation(); removeItem(item.id); }} className="p-2 text-white/10 hover:text-pos-danger hover:bg-pos-danger/10 rounded-xl transition-all">
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center bg-pos-terminal/80 rounded-2xl border border-white/5 p-1 shadow-inner">
                                            <button onClick={(e) => { e.stopPropagation(); updateQty(item.id, item.qty - 1); }} className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded-xl text-white/40 hover:text-white transition-colors"><Minus size={14} /></button>
                                            <span className="w-10 text-center text-xs font-black text-pos-primary">{item.qty}</span>
                                            <button onClick={(e) => { e.stopPropagation(); updateQty(item.id, item.qty + 1); }} className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded-xl text-white/40 hover:text-white transition-colors"><Plus size={14} /></button>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-lg font-black text-white leading-none tracking-tighter">
                                                <span className="text-[10px] text-pos-primary mr-1">$</span>
                                                {(item.price * item.qty).toFixed(2)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Keyboard hint when selected */}
                                    {isSelected && (
                                        <div className="mt-3 flex items-center space-x-3 pt-2 border-t border-pos-primary/20">
                                            <span className="text-[9px] text-pos-primary/60 font-bold">+ / −  qty</span>
                                            <span className="text-[9px] text-white/20">·</span>
                                            <span className="text-[9px] text-pos-danger/60 font-bold">Del  remove</span>
                                            <span className="text-[9px] text-white/20">·</span>
                                            <span className="text-[9px] text-white/20 font-bold">Tab  next</span>
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Checkout Section */}
                <div className="p-8 pt-6 space-y-6 bg-pos-terminal/60 border-t border-white/5">
                    <div className="space-y-4">
                        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                            <span className="text-white/30">Subtotal</span>
                            <span className="text-white/80">${subtotal.toFixed(2)}</span>
                        </div>
                        {discountValue > 0 && (
                            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                                <span className="text-pos-danger">Total Discounts</span>
                                <span className="text-pos-danger">-${discountValue.toFixed(2)}</span>
                            </div>
                        )}
                        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest pb-4 border-b border-white/5">
                            <span className="text-white/30">Tax (Integrated 10%)</span>
                            <span className="text-white/80">${tax.toFixed(2)}</span>
                        </div>

                        <div className="flex flex-col space-y-1">
                            <span className="text-[10px] font-black text-pos-primary uppercase tracking-[0.3em] opacity-80">Total Amount</span>
                            <div className="flex items-baseline justify-between overflow-hidden">
                                <span className="text-2xl font-black text-pos-primary mr-2 opacity-50">$</span>
                                <span className="text-6xl font-black text-white tracking-tighter truncate leading-none">
                                    {total.toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex space-x-3 h-20">
                        <button onClick={clearCart} title="Clear Cart (F3)" className="w-20 bg-white/5 hover:bg-pos-danger/10 text-white/20 hover:text-pos-danger rounded-3xl transition-all flex items-center justify-center border border-white/5 shadow-xl">
                            <RotateCcw size={22} />
                        </button>
                        <button
                            onClick={handleCharge}
                            disabled={items.length === 0 || isLoading}
                            className={`flex-1 overflow-hidden relative rounded-3xl premium-btn bg-pos-primary text-white shadow-2xl shadow-pos-primary/40 flex items-center justify-center space-x-4 group active:scale-[0.98] transition-all disabled:opacity-50 disabled:grayscale disabled:scale-100 ${isLoading ? 'cursor-wait' : ''}`}
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                            {isLoading ? <Loader2 size={24} className="animate-spin text-white" /> : <Zap size={22} fill="currentColor" />}
                            <span className="text-xl font-black tracking-[0.2em] uppercase">Charge</span>
                            <kbd className="absolute bottom-2 right-4 text-[9px] font-black text-white/30 bg-white/5 px-2 py-0.5 rounded">F12</kbd>
                        </button>
                    </div>
                </div>
            </div>

            {/* ── Modals ─────────────────────────────────────────────────────────── */}
            <PaymentModal isOpen={showPayment} onClose={() => setShowPayment(false)} onComplete={handleSaleComplete} total={total} />
            <CashTransactionModal isOpen={showCashModal} onClose={() => setShowCashModal(false)} />
            <CameraScanner isOpen={showCameraScanner} onClose={() => setShowCameraScanner(false)} onScan={(code) => {
                const product = products.find(p => p.barcode === code);
                if (product) addItem(product);
            }} />

            {/* ── Keyboard Shortcuts Help Modal ──────────────────────────────────── */}
            {showShortcutsHelp && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-pos-dark/90 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="bg-pos-terminal border border-pos-primary/30 rounded-[2.5rem] p-12 max-w-2xl w-full shadow-[0_0_100px_rgba(59,130,246,0.1)] relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-pos-primary/5 rounded-full blur-3xl -mr-32 -mt-32"></div>

                        <h2 className="text-4xl font-black text-white uppercase tracking-tighter mb-8 flex items-center">
                            <Keyboard className="text-pos-primary mr-4" size={32} />
                            Keyboard Shortcuts
                        </h2>

                        <div className="grid grid-cols-2 gap-4 relative z-10">
                            {[
                                { key: 'F1', desc: 'Toggle this Help panel' },
                                { key: 'F2', desc: 'Focus Search / Barcode input' },
                                { key: 'F3', desc: 'Clear entire cart' },
                                { key: 'F12', desc: 'Charge / Checkout' },
                                { key: '↑ ↓ ← →', desc: 'Navigate product grid' },
                                { key: 'Enter', desc: 'Add highlighted product' },
                                { key: 'Tab', desc: 'Select next cart item' },
                                { key: '1 – 9', desc: 'Select cart item by row' },
                                { key: '+ / −', desc: 'Increase / decrease qty' },
                                { key: 'Delete', desc: 'Remove selected cart item' },
                                { key: 'Esc', desc: 'Close modals / clear search' },
                                { key: 'Type anything', desc: 'Search products by name/barcode' },
                            ].map((s, i) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                                    <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">{s.desc}</span>
                                    <kbd className="px-3 py-1 bg-pos-primary text-white text-[10px] font-black rounded-lg shadow-lg shadow-pos-primary/20 ml-3 flex-shrink-0">{s.key}</kbd>
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={() => setShowShortcutsHelp(false)}
                            className="w-full mt-10 py-5 bg-pos-primary/10 hover:bg-pos-primary text-pos-primary hover:text-white rounded-2xl font-black uppercase tracking-[0.2em] transition-all border border-pos-primary/20"
                        >
                            Got it — Close (Esc)
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PosTerminal;
