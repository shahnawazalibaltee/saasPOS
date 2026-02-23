import React from 'react';
import { AlertCircle, RefreshCw, PhoneCall, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SubscriptionExpiredPage = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/auth/login');
    };

    return (
        <div className="min-h-screen bg-pos-dark flex items-center justify-center p-6 relative overflow-hidden">
            {/* Warning Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-pos-danger/5 rounded-full blur-[120px] -z-10" />

            <div className="max-w-xl w-full text-center space-y-10 animate-in fade-in zoom-in duration-700">
                <div className="relative inline-block">
                    <div className="w-32 h-32 bg-pos-danger/10 rounded-[2.5rem] flex items-center justify-center text-pos-danger mx-auto">
                        <AlertCircle size={64} strokeWidth={2.5} />
                    </div>
                    <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-pos-terminal border-4 border-pos-dark rounded-full flex items-center justify-center text-pos-secondary">
                        <Clock size={18} />
                    </div>
                </div>

                <div className="space-y-4">
                    <h1 className="text-5xl font-black text-white uppercase tracking-tighter leading-none italic">
                        Subscription <span className="text-pos-danger">Expired</span>
                    </h1>
                    <p className="text-pos-secondary text-lg font-bold opacity-60">
                        Access to your POS terminal has been suspended due to an outstanding billing issue.
                    </p>
                </div>

                <div className="bg-pos-terminal border border-pos-danger/20 p-8 rounded-[2.5rem] space-y-6">
                    <p className="text-sm font-bold text-pos-light italic">
                        "Renew today to restore full access to your inventory, sales data, and hardware peripherals."
                    </p>
                    <div className="flex flex-col space-y-3">
                        <button
                            onClick={() => navigate('/super-admin/billing')}
                            className="w-full bg-pos-primary text-white py-5 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-pos-primary/20 hover:scale-[1.02] transition-all flex items-center justify-center space-x-3"
                        >
                            <RefreshCw size={20} />
                            <span>Renew Subscription Now</span>
                        </button>
                        <button
                            className="w-full bg-pos-dark border border-pos-secondary/10 text-pos-secondary py-4 rounded-2xl font-black uppercase tracking-widest hover:border-pos-primary/40 hover:text-white transition-all flex items-center justify-center space-x-3"
                        >
                            <PhoneCall size={18} />
                            <span>Contact Billing Support</span>
                        </button>
                    </div>
                </div>

                <button
                    onClick={handleLogout}
                    className="flex items-center space-x-2 text-pos-secondary hover:text-white transition-colors mx-auto font-black uppercase tracking-widest text-xs"
                >
                    <LogOut size={14} />
                    <span>Switch or Sign Out</span>
                </button>
            </div>
        </div>
    );
};

export default SubscriptionExpiredPage;
