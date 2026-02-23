import React, { useState } from 'react';
import {
    Check,
    X,
    Layers,
    Settings,
    Users,
    Database,
    Warehouse,
    Edit,
    Trash2,
    Plus
} from 'lucide-react';
import { authFetch } from '../../utils/api';

const PlanCard = ({ plan }) => (
    <div className={`relative bg-pos-terminal/40 rounded-2xl border ${plan.is_active ? 'border-pos-primary/40 shadow-lg shadow-pos-primary/10' : 'border-pos-secondary/10 grayscale opacity-80'} overflow-hidden transition-all hover:scale-[1.02]`}>
        {!plan.is_active && (
            <div className="absolute top-4 right-4 bg-pos-danger/20 text-pos-danger text-[10px] font-bold px-2 py-1 rounded-full uppercase">
                Inactive
            </div>
        )}

        <div className="p-8">
            <div className="flex items-center space-x-3 mb-6">
                <div className={`p-3 rounded-xl bg-pos-primary ${plan.is_active ? 'bg-opacity-20' : 'bg-opacity-10'}`}>
                    <Layers className="text-pos-primary" size={24} />
                </div>
                <h4 className="text-xl font-bold text-pos-light">{plan.name}</h4>
            </div>

            <div className="flex items-baseline space-x-1 mb-8">
                <span className="text-4xl font-black text-pos-light">${plan.price_monthly}</span>
                <span className="text-pos-secondary text-sm">/ month</span>
            </div>

            <div className="space-y-4 mb-8">
                <div className="flex items-center text-sm text-pos-secondary">
                    <Users size={16} className="mr-3 text-pos-primary" />
                    <span>Up to <strong>{plan.max_users === -1 ? 'Unlimited' : plan.max_users}</strong> Users</span>
                </div>
                <div className="flex items-center text-sm text-pos-secondary">
                    <Database size={16} className="mr-3 text-pos-primary" />
                    <span>Up to <strong>{plan.max_products === -1 ? 'Unlimited' : plan.max_products}</strong> Products</span>
                </div>
                <div className="flex items-center text-sm text-pos-secondary">
                    <Warehouse size={16} className="mr-3 text-pos-primary" />
                    <span><strong>{plan.max_warehouses}</strong> Warehouses</span>
                </div>
            </div>

            <div className="pt-8 border-t border-pos-secondary/10 space-y-3">
                {plan.features.map((feature, i) => (
                    <div key={i} className="flex items-start text-xs text-pos-light">
                        <Check size={14} className="mr-2 text-pos-success mt-0.5" />
                        <span>{feature}</span>
                    </div>
                ))}
                {plan.excluded?.map((feature, i) => (
                    <div key={i} className="flex items-start text-xs text-pos-secondary line-through">
                        <X size={14} className="mr-2 text-pos-danger mt-0.5" />
                        <span>{feature}</span>
                    </div>
                ))}
            </div>
        </div>

        <div className="p-4 bg-pos-terminal/60 border-t border-pos-secondary/10 flex justify-end space-x-2">
            <button className="p-2 text-pos-secondary hover:text-pos-primary hover:bg-pos-primary/10 rounded-lg transition-all">
                <Edit size={16} />
            </button>
            <button className="p-2 text-pos-secondary hover:text-pos-danger hover:bg-pos-danger/10 rounded-lg transition-all">
                <Trash2 size={16} />
            </button>
        </div>
    </div>
);

const PlansPage = () => {
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);

    React.useEffect(() => {
        fetchPlans();
    }, []);

    const fetchPlans = async () => {
        setLoading(true);
        try {
            const response = await authFetch('/api/super-admin/plans');
            if (response.ok) {
                const result = await response.json();
                // Map API structure to PlanCard expectations if needed
                const mappedPlans = (result.data || result || []).map(p => ({
                    ...p,
                    features: Array.isArray(p.features_json) ? p.features_json : []
                }));
                setPlans(mappedPlans);
            }
        } catch (err) {
            console.error('Failed to fetch plans:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-2xl font-bold">Subscription Plans</h3>
                    <p className="text-pos-secondary text-sm">Manage the tiers you offer to businesses.</p>
                </div>
                <button className="flex items-center space-x-2 px-6 py-3 bg-pos-primary text-white rounded-xl hover:bg-pos-primary/90 shadow-lg shadow-pos-primary/20 transition-all">
                    <Plus size={20} />
                    <span className="font-bold">Create New Plan</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading ? (
                    <div className="col-span-full py-20 text-center text-pos-secondary italic text-sm">
                        Loading plans...
                    </div>
                ) : plans.length === 0 ? (
                    <div className="col-span-full py-20 text-center text-pos-secondary italic text-sm">
                        No plans found.
                    </div>
                ) : (
                    plans.map(plan => (
                        <PlanCard key={plan.id} plan={plan} />
                    ))
                )}
            </div>
        </div>
    );
};

export default PlansPage;
