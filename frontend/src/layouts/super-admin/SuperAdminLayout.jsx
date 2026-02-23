import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ConnectivityProvider } from '../../context/ConnectivityContext';
import ConnectivityBadge from '../../components/super-admin/ConnectivityBadge';
import {
    LayoutDashboard,
    Building2,
    Layers,
    CreditCard,
    DollarSign,
    BarChart3,
    Settings,
    LogOut,
    Lock,
    Cpu
} from 'lucide-react';
import { ShiftProvider, useShift } from '../../context/ShiftContext';
import ShiftDashboardWidget from '../../components/super-admin/ShiftDashboardWidget';
import CloseShiftScreen from '../../components/super-admin/CloseShiftScreen';
import ShiftOpenScreen from '../../components/super-admin/ShiftOpenScreen';

const SuperAdminLayout = ({ children }) => {
    const location = useLocation();

    const menuItems = [
        { name: 'Sell', icon: Lock, path: '/super-admin/pos' },
        { name: 'Dashboard', icon: LayoutDashboard, path: '/super-admin' },
        { name: 'Products', icon: Layers, path: '/super-admin/products' },
        { name: 'Stock', icon: Cpu, path: '/super-admin/stock' },
        { name: 'Customers', icon: Building2, path: '/super-admin/customers' },
        { name: 'Payments', icon: DollarSign, path: '/super-admin/payments' },
        { name: 'Reports', icon: BarChart3, path: '/super-admin/reports' },
        { name: 'Settings', icon: Settings, path: '/super-admin/settings' },
    ];

    return (
        <ConnectivityProvider>
            <ShiftProvider>
                <ShiftLayoutWrapper menuItems={menuItems} location={location}>
                    {children}
                </ShiftLayoutWrapper>
            </ShiftProvider>
            <ConnectivityBadge />
        </ConnectivityProvider>
    );
};

const ShiftLayoutWrapper = ({ children, menuItems, location }) => {
    const { currentShift } = useShift();
    const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);

    return (
        <div className="flex h-screen bg-pos-dark text-pos-light font-sans">
            {/* Sidebar */}
            <aside className="w-64 bg-pos-terminal border-r border-pos-secondary/20 flex flex-col">
                <div className="p-6">
                    <h1 className="text-2xl font-bold text-pos-primary uppercase tracking-tighter">
                        POS <span className="text-pos-light">SaaS</span>
                    </h1>
                    <p className="text-xs text-pos-secondary mt-1">Super Admin Panel</p>
                </div>

                <nav className="flex-1 px-4 py-4 space-y-1">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.name}
                                to={item.path}
                                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                    ? 'bg-pos-primary text-white shadow-lg shadow-pos-primary/20'
                                    : 'text-pos-secondary hover:bg-pos-secondary/10 hover:text-pos-light'
                                    }`}
                            >
                                <Icon size={20} />
                                <span className="font-medium">{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-pos-secondary/20">
                    <button className="flex items-center space-x-3 w-full px-4 py-3 text-pos-danger hover:bg-pos-danger/10 rounded-lg transition-colors">
                        <LogOut size={20} />
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto bg-pos-dark">
                <header className="h-16 flex items-center justify-between px-8 bg-pos-terminal/50 backdrop-blur-md sticky top-0 z-10 border-b border-pos-secondary/10">
                    <h2 className="text-xl font-semibold">
                        {menuItems.find(item => item.path === location.pathname)?.name || 'Dashboard'}
                    </h2>
                    <div className="flex items-center space-x-6">
                        <ShiftDashboardWidget />

                        {currentShift && (
                            <button
                                onClick={() => setIsCloseModalOpen(true)}
                                className="px-4 py-2 bg-pos-danger/10 text-pos-danger border border-pos-danger/20 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-pos-danger hover:text-white transition-all"
                            >
                                Close Shift
                            </button>
                        )}

                        <div className="flex items-center space-x-4 pl-6 border-l border-pos-secondary/10">
                            <div className="relative">
                                <span className="absolute top-0 right-0 w-2 h-2 bg-pos-danger rounded-full border-2 border-pos-dark"></span>
                                <Settings size={20} className="text-pos-secondary cursor-pointer hover:text-pos-primary" />
                            </div>
                            <div className="w-8 h-8 rounded-full bg-pos-primary flex items-center justify-center font-bold text-sm">
                                SA
                            </div>
                        </div>
                    </div>
                </header>

                <div className="p-8">
                    {children}
                </div>
            </main>

            {/* Modals & Overlays */}
            <CloseShiftScreen isOpen={isCloseModalOpen} onClose={() => setIsCloseModalOpen(false)} />

            {location.pathname === '/super-admin/pos' && !currentShift && (
                <ShiftOpenScreen />
            )}
        </div>
    );
};

export default SuperAdminLayout;
