import React, { useState, useEffect } from 'react';
import {
    Settings,
    Globe,
    Percent,
    FileText,
    CreditCard,
    Star,
    Bell,
    Database,
    Save,
    Upload,
    Mail,
    ShieldCheck,
    Trash2,
    Plus,
    Download,
    RefreshCw,
    CheckCircle2,
    MapPin,
    Monitor,
    Layout
} from 'lucide-react';
import { authFetch } from '../../utils/api';

/**
 * Tenant Settings Page
 * Features 7 tabs for comprehensive business configuration.
 */
const SettingsPage = () => {
    const [activeTab, setActiveTab] = useState('general');
    const [settings, setSettings] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        setIsLoading(true);
        try {
            const response = await authFetch('/api/admin/settings');
            if (response.ok) {
                const data = await response.json();
                // Convert flat array/object to key-value map for easier state management
                const settingsMap = {};
                data.forEach(s => settingsMap[s.key] = s.value);
                setSettings(settingsMap);
            }
        } catch (error) {
            console.error('Error fetching settings:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async (group) => {
        setIsSaving(true);
        try {
            // Filter settings by some logic if needed, or just send all
            const payload = Object.keys(settings).map(key => ({
                key,
                value: settings[key],
                group: group // In a real app, you might want more granular group mapping
            }));

            const response = await authFetch('/api/admin/settings', {
                method: 'POST',
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                setSuccessMessage('Settings updated successfully!');
                setTimeout(() => setSuccessMessage(''), 3000);
            }
        } catch (error) {
            console.error('Error saving settings:', error);
        } finally {
            setIsSaving(false);
        }
    };

    const updateSetting = (key, value) => {
        setSettings(prev => ({ ...prev, [key]: value }));
    };

    const tabs = [
        { id: 'general', name: 'General', icon: Globe },
        { id: 'tax', name: 'Tax', icon: Percent },
        { id: 'receipt', name: 'Receipt & Invoice', icon: FileText },
        { id: 'payment', name: 'Payment Methods', icon: CreditCard },
        { id: 'loyalty', name: 'Loyalty Program', icon: Star },
        { id: 'locations', name: 'Store Locations', icon: MapPin },
        { id: 'registers', name: 'Registers', icon: Monitor },
        { id: 'notifications', name: 'Notifications', icon: Bell },
        { id: 'data', name: 'Data Management', icon: Database },
    ];

    if (isLoading) {
        return (
            <div className="h-full flex items-center justify-center">
                <RefreshCw className="animate-spin text-pos-primary" size={48} />
            </div>
        );
    }

    return (
        <div className="p-8 h-full flex flex-col bg-pos-dark space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-pos-primary/10 rounded-2xl flex items-center justify-center text-pos-primary">
                        <Settings size={28} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-pos-light uppercase tracking-tighter">System Settings</h1>
                        <p className="text-pos-secondary text-sm font-bold opacity-60">Configure your business identity and terminal rules</p>
                    </div>
                </div>

                {successMessage && (
                    <div className="bg-pos-success/10 border border-pos-success/20 px-6 py-3 rounded-2xl flex items-center space-x-3 text-pos-success animate-in slide-in-from-top-4">
                        <CheckCircle2 size={20} />
                        <span className="font-bold text-sm">{successMessage}</span>
                    </div>
                )}
            </div>

            <div className="flex-1 flex space-x-8 overflow-hidden">
                {/* Sidebar Navigation */}
                <div className="w-64 flex flex-col space-y-2">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center space-x-3 px-6 py-4 rounded-2xl font-bold text-sm transition-all border ${activeTab === tab.id
                                ? 'bg-pos-primary border-pos-primary text-white shadow-lg shadow-pos-primary/20'
                                : 'bg-pos-terminal border-pos-secondary/5 text-pos-secondary hover:border-pos-primary/40'
                                }`}
                        >
                            <tab.icon size={18} />
                            <span>{tab.name}</span>
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="flex-1 bg-pos-terminal border border-pos-secondary/10 rounded-[2.5rem] overflow-y-auto custom-scrollbar flex flex-col">
                    <div className="p-10 flex-1">
                        {activeTab === 'general' && <GeneralTab settings={settings} updateSetting={updateSetting} />}
                        {activeTab === 'tax' && <TaxTab settings={settings} updateSetting={updateSetting} />}
                        {activeTab === 'receipt' && <ReceiptTab settings={settings} updateSetting={updateSetting} />}
                        {activeTab === 'payment' && <PaymentTab settings={settings} updateSetting={updateSetting} />}
                        {activeTab === 'loyalty' && <LoyaltyTab settings={settings} updateSetting={updateSetting} />}
                        {activeTab === 'notifications' && <NotificationsTab settings={settings} updateSetting={updateSetting} />}
                        {activeTab === 'locations' && <LocationsTab />}
                        {activeTab === 'registers' && <RegistersTab />}
                        {activeTab === 'data' && <DataTab settings={settings} />}
                    </div>

                    {/* Sticky Save Footer (Except for Data, Locations, Registers) */}
                    {!['data', 'locations', 'registers'].includes(activeTab) && (
                        <div className="p-8 border-t border-pos-secondary/10 bg-pos-terminal/80 backdrop-blur-md flex justify-end items-center space-x-6">
                            <span className="text-xs text-pos-secondary font-bold uppercase tracking-widest italic opacity-60">
                                Unsaved changes detected
                            </span>
                            <button
                                onClick={() => handleSave(activeTab)}
                                disabled={isSaving}
                                className="flex items-center space-x-3 bg-pos-primary text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-pos-primary/90 transition-all shadow-xl shadow-pos-primary/20 disabled:opacity-50"
                            >
                                {isSaving ? <RefreshCw className="animate-spin" size={18} /> : <Save size={18} />}
                                <span>Save Changes</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

/* --- TAB COMPONENTS --- */

const GeneralTab = ({ settings, updateSetting }) => (
    <div className="space-y-8 max-w-4xl">
        <h2 className="text-2xl font-black text-pos-light uppercase tracking-tighter border-b border-pos-secondary/10 pb-4">Business Identity</h2>

        <div className="grid grid-cols-2 gap-8">
            <div className="space-y-2">
                <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">Business Name</label>
                <input
                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-4 text-pos-light font-bold focus:border-pos-primary outline-none"
                    value={settings.business_name || ''}
                    onChange={e => updateSetting('business_name', e.target.value)}
                />
            </div>
            <div className="space-y-2">
                <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">Tagline</label>
                <input
                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-4 text-pos-light font-bold focus:border-pos-primary outline-none"
                    value={settings.tagline || ''}
                    onChange={e => updateSetting('tagline', e.target.value)}
                />
            </div>
            <div className="col-span-2 space-y-2">
                <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">Address</label>
                <textarea
                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-4 text-pos-light font-bold focus:border-pos-primary outline-none h-32"
                    value={settings.address || ''}
                    onChange={e => updateSetting('address', e.target.value)}
                />
            </div>
        </div>

        <div className="grid grid-cols-3 gap-8">
            <div className="space-y-2">
                <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">Currency</label>
                <select
                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-4 text-pos-light font-bold focus:border-pos-primary outline-none"
                    value={settings.currency || 'USD'}
                    onChange={e => updateSetting('currency', e.target.value)}
                >
                    <option value="USD">USD - Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="GBP">GBP - Pound</option>
                    <option value="KES">KES - Shilling</option>
                    <option value="ZAR">ZAR - Rand</option>
                    <option value="NGN">NGN - Naira</option>
                </select>
            </div>
            <div className="space-y-2">
                <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">Timezone</label>
                <select
                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-4 text-pos-light font-bold focus:border-pos-primary outline-none"
                    value={settings.timezone || 'UTC'}
                    onChange={e => updateSetting('timezone', e.target.value)}
                >
                    <option value="UTC">UTC (Universal)</option>
                    <option value="Africa/Nairobi">EAT (Nairobi)</option>
                    <option value="Europe/London">GMT (London)</option>
                    <option value="America/New_York">EST (New York)</option>
                </select>
            </div>
            <div className="space-y-2">
                <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">Language</label>
                <select
                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-4 text-pos-light font-bold focus:border-pos-primary outline-none"
                    value={settings.language || 'en'}
                    onChange={e => updateSetting('language', e.target.value)}
                >
                    <option value="en">English</option>
                    <option value="fr">French</option>
                    <option value="sw">Swahili</option>
                    <option value="ar">Arabic</option>
                </select>
            </div>
        </div>
    </div>
);

const TaxTab = ({ settings, updateSetting }) => {
    const taxRates = Array.isArray(settings.tax_rates) ? settings.tax_rates : [];

    const addTaxRate = () => {
        updateSetting('tax_rates', [...taxRates, { name: '', rate: 0 }]);
    };

    const removeTaxRate = (index) => {
        const newRates = [...taxRates];
        newRates.splice(index, 1);
        updateSetting('tax_rates', newRates);
    };

    const updateTaxRate = (index, key, value) => {
        const newRates = [...taxRates];
        newRates[index][key] = value;
        updateSetting('tax_rates', newRates);
    };

    return (
        <div className="space-y-8 max-w-4xl">
            <h2 className="text-2xl font-black text-pos-light uppercase tracking-tighter border-b border-pos-secondary/10 pb-4">Tax Configuration</h2>

            <div className="grid grid-cols-2 gap-8">
                <div className="space-y-2">
                    <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">Tax Type</label>
                    <div className="flex space-x-4">
                        {['inclusive', 'exclusive'].map(type => (
                            <button
                                key={type}
                                onClick={() => updateSetting('tax_type', type)}
                                className={`flex-1 py-4 rounded-2xl font-bold uppercase text-xs border transition-all ${(settings.tax_type || 'exclusive') === type
                                    ? 'bg-pos-primary border-pos-primary text-white'
                                    : 'bg-pos-dark border-pos-secondary/10 text-pos-secondary hover:border-pos-primary/40'
                                    }`}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">Tax Number (PIN/TRN)</label>
                    <input
                        className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-4 text-pos-light font-bold focus:border-pos-primary outline-none"
                        value={settings.tax_number || ''}
                        onChange={e => updateSetting('tax_number', e.target.value)}
                        placeholder="e.g. TRN12345678"
                    />
                </div>
            </div>

            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">Tax Rates</label>
                    <button
                        onClick={addTaxRate}
                        className="text-pos-primary font-black uppercase text-[10px] tracking-widest flex items-center space-x-1 hover:text-white transition-colors"
                    >
                        <Plus size={14} />
                        <span>Add Rate</span>
                    </button>
                </div>

                {taxRates.map((rate, idx) => (
                    <div key={idx} className="flex items-center space-x-4 animate-in slide-in-from-right-4">
                        <input
                            className="flex-1 bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-3 text-pos-light font-bold focus:border-pos-primary outline-none"
                            placeholder="Rate Name (e.g. VAT)"
                            value={rate.name}
                            onChange={e => updateTaxRate(idx, 'name', e.target.value)}
                        />
                        <div className="relative w-32">
                            <input
                                className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-3 text-pos-light font-bold focus:border-pos-primary outline-none pr-10"
                                type="number"
                                value={rate.rate}
                                onChange={e => updateTaxRate(idx, 'rate', parseFloat(e.target.value))}
                            />
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-pos-secondary font-bold">%</span>
                        </div>
                        <button onClick={() => removeTaxRate(idx)} className="p-3 text-pos-secondary hover:text-pos-danger transition-colors">
                            <Trash2 size={20} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ReceiptTab = ({ settings, updateSetting }) => (
    <div className="space-y-8 max-w-4xl">
        <h2 className="text-2xl font-black text-pos-light uppercase tracking-tighter border-b border-pos-secondary/10 pb-4">Receipt & Invoice Branding</h2>

        <div className="grid grid-cols-2 gap-8">
            <div className="space-y-2">
                <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">Invoice Prefix</label>
                <input
                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-4 text-pos-light font-bold focus:border-pos-primary outline-none"
                    value={settings.invoice_prefix || 'INV-'}
                    onChange={e => updateSetting('invoice_prefix', e.target.value)}
                />
            </div>
            <div className="space-y-2">
                <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">Starting Number</label>
                <input
                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-4 text-pos-light font-bold focus:border-pos-primary outline-none"
                    type="number"
                    value={settings.invoice_start || 1}
                    onChange={e => updateSetting('invoice_start', parseInt(e.target.value))}
                />
            </div>
            <div className="col-span-2 space-y-2">
                <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">Receipt Header Note</label>
                <textarea
                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-4 text-pos-light font-bold focus:border-pos-primary outline-none h-24"
                    value={settings.receipt_header || ''}
                    onChange={e => updateSetting('receipt_header', e.target.value)}
                    placeholder="e.g. Special Holiday Hours 9am-6pm"
                />
            </div>
            <div className="col-span-2 space-y-2">
                <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">Receipt Footer / Terms</label>
                <textarea
                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-4 text-pos-light font-bold focus:border-pos-primary outline-none h-24"
                    value={settings.receipt_footer || ''}
                    onChange={e => updateSetting('receipt_footer', e.target.value)}
                    placeholder="e.g. No refunds after 7 days"
                />
            </div>
        </div>

        <div className="grid grid-cols-3 gap-8">
            <div className="space-y-2">
                <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">Paper Size</label>
                <select
                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-4 text-pos-light font-bold focus:border-pos-primary outline-none"
                    value={settings.paper_size || '80mm'}
                    onChange={e => updateSetting('paper_size', e.target.value)}
                >
                    <option value="58mm">58mm Thermal</option>
                    <option value="80mm">80mm Thermal</option>
                    <option value="A4">A4 / Standard</option>
                </select>
            </div>
            <div className="flex items-center space-x-4 pt-6">
                <input
                    type="checkbox"
                    checked={settings.auto_print || false}
                    onChange={e => updateSetting('auto_print', e.target.checked)}
                    className="w-6 h-6 rounded-lg bg-pos-dark border-pos-secondary/20 text-pos-primary focus:ring-pos-primary"
                />
                <span className="text-sm font-bold text-pos-light uppercase tracking-tighter">Auto-Print on Sale</span>
            </div>
            <div className="flex items-center space-x-4 pt-6">
                <input
                    type="checkbox"
                    checked={settings.show_tax_breakdown || false}
                    onChange={e => updateSetting('show_tax_breakdown', e.target.checked)}
                    className="w-6 h-6 rounded-lg bg-pos-dark border-pos-secondary/20 text-pos-primary focus:ring-pos-primary"
                />
                <span className="text-sm font-bold text-pos-light uppercase tracking-tighter">Show Tax Breakdown</span>
            </div>
        </div>
    </div>
);

const PaymentTab = ({ settings, updateSetting }) => {
    const methods = [
        { id: 'cash', label: 'Cash' },
        { id: 'card', label: 'Card / Debit' },
        { id: 'mobile', label: 'Mobile Money' },
        { id: 'loyalty', label: 'Loyalty Points' },
        { id: 'credit', label: 'Store Credit' },
    ];

    const enabledMethods = settings.enabled_payments || ['cash', 'card'];

    const toggleMethod = (id) => {
        let newList = [...enabledMethods];
        if (newList.includes(id)) {
            newList = newList.filter(m => m !== id);
        } else {
            newList.push(id);
        }
        updateSetting('enabled_payments', newList);
    };

    return (
        <div className="space-y-8 max-w-4xl">
            <h2 className="text-2xl font-black text-pos-light uppercase tracking-tighter border-b border-pos-secondary/10 pb-4">Payment Methods</h2>

            <div className="grid grid-cols-2 gap-6">
                {methods.map(m => (
                    <div key={m.id} className="bg-pos-dark/40 border border-pos-secondary/10 p-6 rounded-[2rem] flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${enabledMethods.includes(m.id) ? 'bg-pos-primary text-white' : 'bg-pos-terminal text-pos-secondary'}`}>
                                {m.label[0]}
                            </div>
                            <span className="font-bold text-pos-light uppercase tracking-tighter">{m.label}</span>
                        </div>
                        <button
                            onClick={() => toggleMethod(m.id)}
                            className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${enabledMethods.includes(m.id)
                                ? 'bg-pos-success/10 border-pos-success/20 text-pos-success shadow-lg shadow-pos-success/10'
                                : 'bg-pos-dark border-pos-secondary/10 text-pos-secondary'
                                }`}
                        >
                            {enabledMethods.includes(m.id) ? 'Enabled' : 'Disabled'}
                        </button>
                    </div>
                ))}
            </div>

            <div className="space-y-4">
                <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">Custom Payment Labels</label>
                <div className="grid grid-cols-2 gap-4">
                    <input
                        className="bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-3 text-pos-light font-bold"
                        placeholder="Customize 'Mobile Money' label (e.g. M-Pesa)"
                        value={settings.label_mobile || ''}
                        onChange={e => updateSetting('label_mobile', e.target.value)}
                    />
                    <input
                        className="bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-3 text-pos-light font-bold"
                        placeholder="Customize 'Card' label (e.g. Stripe/Monzo)"
                        value={settings.label_card || ''}
                        onChange={e => updateSetting('label_card', e.target.value)}
                    />
                </div>
            </div>
        </div>
    );
};

const LoyaltyTab = ({ settings, updateSetting }) => (
    <div className="space-y-8 max-w-4xl">
        <h2 className="text-2xl font-black text-pos-light uppercase tracking-tighter border-b border-pos-secondary/10 pb-4">Loyalty Program</h2>

        <div className="flex items-center justify-between bg-pos-primary/10 border border-pos-primary/20 p-8 rounded-[2.5rem]">
            <div className="flex items-center space-x-6">
                <Star className="text-pos-primary animate-pulse" size={32} fill="currentColor" />
                <div>
                    <h3 className="text-xl font-black text-pos-primary uppercase tracking-tighter">Enable Loyalty Rewards</h3>
                    <p className="text-pos-secondary text-sm font-bold opacity-80">Reward customers with points for every purchase</p>
                </div>
            </div>
            <button
                onClick={() => updateSetting('loyalty_enabled', !settings.loyalty_enabled)}
                className={`px-10 py-4 rounded-2xl font-black uppercase tracking-widest transition-all ${settings.loyalty_enabled
                    ? 'bg-pos-primary text-white shadow-xl shadow-pos-primary/30'
                    : 'bg-pos-dark border border-pos-secondary/20 text-pos-secondary'
                    }`}
            >
                {settings.loyalty_enabled ? 'Active' : 'Disabled'}
            </button>
        </div>

        <div className="grid grid-cols-2 gap-8 mt-8">
            <div className="space-y-2">
                <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">Points per Spend</label>
                <div className="relative">
                    <input
                        className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-4 text-pos-light font-bold outline-none pl-12"
                        type="number"
                        value={settings.points_per_currency || 1}
                        onChange={e => updateSetting('points_per_currency', parseFloat(e.target.value))}
                    />
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-pos-primary font-bold">$</span>
                    <span className="absolute right-6 top-1/2 -translate-y-1/2 text-pos-secondary text-xs font-black uppercase tracking-widest">= 1 Point</span>
                </div>
            </div>
            <div className="space-y-2">
                <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">Redemption Value</label>
                <div className="relative">
                    <input
                        className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-4 text-pos-light font-bold outline-none pl-12"
                        type="number"
                        value={settings.currency_per_point || 0.01}
                        onChange={e => updateSetting('currency_per_point', parseFloat(e.target.value))}
                    />
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-pos-secondary font-bold">Pt</span>
                    <span className="absolute right-6 top-1/2 -translate-y-1/2 text-pos-primary text-xs font-black uppercase tracking-widest">= $0.01</span>
                </div>
            </div>
            <div className="space-y-2">
                <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">Min Redemption Points</label>
                <input
                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-4 text-pos-light font-bold outline-none"
                    type="number"
                    value={settings.min_redeem_points || 100}
                    onChange={e => updateSetting('min_redeem_points', parseInt(e.target.value))}
                />
            </div>
            <div className="space-y-2">
                <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">Points Expiry (Days)</label>
                <input
                    className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-4 text-pos-light font-bold outline-none"
                    type="number"
                    placeholder="0 = Never"
                    value={settings.points_expiry || 0}
                    onChange={e => updateSetting('points_expiry', parseInt(e.target.value))}
                />
            </div>
        </div>
    </div>
);

const NotificationsTab = ({ settings, updateSetting }) => {
    const [testEmail, setTestEmail] = useState('');
    const [isTesting, setIsTesting] = useState(false);

    const handleTest = async () => {
        if (!testEmail) return;
        setIsTesting(true);
        try {
            const response = await authFetch('/api/admin/settings/test-email', {
                method: 'POST',
                body: JSON.stringify({ email: testEmail })
            });
            if (response.ok) {
                alert('Test email sent! Check your inbox.');
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsTesting(false);
        }
    };

    return (
        <div className="space-y-8 max-w-4xl">
            <h2 className="text-2xl font-black text-pos-light uppercase tracking-tighter border-b border-pos-secondary/10 pb-4">Notifications & SMTP</h2>

            <div className="grid grid-cols-2 gap-8">
                <div className="space-y-2">
                    <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">Email From Name</label>
                    <input
                        className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-4 text-pos-light font-bold outline-none"
                        value={settings.email_from_name || ''}
                        onChange={e => updateSetting('email_from_name', e.target.value)}
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">SMTP Host</label>
                    <input
                        className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-4 text-pos-light font-bold outline-none"
                        value={settings.smtp_host || ''}
                        onChange={e => updateSetting('smtp_host', e.target.value)}
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">SMTP Username</label>
                    <input
                        className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-4 text-pos-light font-bold outline-none"
                        value={settings.smtp_user || ''}
                        onChange={e => updateSetting('smtp_user', e.target.value)}
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-black text-pos-secondary uppercase tracking-widest">SMTP Password</label>
                    <input
                        className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-6 py-4 text-pos-light font-bold outline-none"
                        type="password"
                        value={settings.smtp_pass || ''}
                        onChange={e => updateSetting('smtp_pass', e.target.value)}
                    />
                </div>
            </div>

            <div className="bg-pos-dark border border-pos-secondary/10 p-8 rounded-[2rem] flex items-center space-x-6">
                <Mail className="text-pos-secondary" size={24} />
                <input
                    className="flex-1 bg-pos-terminal border border-pos-secondary/10 rounded-2xl px-6 py-4 text-pos-light font-bold outline-none"
                    placeholder="Enter email to test connection"
                    value={testEmail}
                    onChange={e => setTestEmail(e.target.value)}
                />
                <button
                    onClick={handleTest}
                    disabled={isTesting}
                    className="bg-pos-dark border border-pos-primary/40 text-pos-primary px-8 py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-pos-primary hover:text-white transition-all disabled:opacity-50"
                >
                    {isTesting ? 'Sending...' : 'Send Test'}
                </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
                {[
                    { key: 'notify_stock', label: 'Low Stock Alerts' },
                    { key: 'notify_sales', label: 'Daily Sales Summary' },
                    { key: 'notify_receipt', label: 'Send Email Receipts' },
                    { key: 'notify_expiry', label: 'Subscription Alerts' },
                ].map(n => (
                    <div key={n.key} className="flex items-center justify-between p-6 bg-pos-terminal border border-pos-secondary/5 rounded-2xl">
                        <span className="text-sm font-bold text-pos-light uppercase tracking-tighter">{n.label}</span>
                        <input
                            type="checkbox"
                            checked={settings[n.key] || false}
                            onChange={e => updateSetting(n.key, e.target.checked)}
                            className="w-6 h-6 rounded-lg bg-pos-dark border-pos-secondary/20 text-pos-primary"
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

const DataTab = ({ settings }) => {
    const handleBackup = () => {
        window.open('/api/admin/settings/backup?token=' + localStorage.getItem('token'), '_blank');
    };

    return (
        <div className="space-y-8 max-w-4xl">
            <h2 className="text-2xl font-black text-pos-light uppercase tracking-tighter border-b border-pos-secondary/10 pb-4">Data Management</h2>

            <div className="grid grid-cols-2 gap-8">
                <div className="bg-pos-dark/40 border border-pos-secondary/10 p-10 rounded-[3rem] space-y-6">
                    <div className="w-16 h-16 bg-pos-success/10 rounded-3xl flex items-center justify-center text-pos-success">
                        <Download size={32} />
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-pos-light uppercase tracking-tighter">Full System Export</h3>
                        <p className="text-pos-secondary text-sm font-bold opacity-60 mt-1">Download a CSV backup of your products, customers, and sales data.</p>
                    </div>
                    <button
                        onClick={handleBackup}
                        className="w-full bg-pos-success text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-pos-success/90 transition-all shadow-xl shadow-pos-success/20"
                    >
                        Generate Backup
                    </button>
                </div>

                <div className="bg-pos-dark/40 border border-pos-secondary/10 p-10 rounded-[3rem] space-y-6 opacity-50">
                    <div className="w-16 h-16 bg-pos-danger/10 rounded-3xl flex items-center justify-center text-pos-danger">
                        <Trash2 size={32} />
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-pos-danger uppercase tracking-tighter">Factory Reset</h3>
                        <p className="text-pos-secondary text-sm font-bold opacity-60 mt-1">Wipe all sales transaction data. This action is irreversible.</p>
                    </div>
                    <button
                        className="w-full bg-pos-danger text-white py-4 rounded-2xl font-black uppercase tracking-widest cursor-not-allowed"
                        disabled
                    >
                        System Reset
                    </button>
                </div>
            </div>

            <div className="bg-pos-primary/10 border border-pos-primary/20 p-8 rounded-[2rem] flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <ShieldCheck size={28} className="text-pos-primary" />
                    <div>
                        <h4 className="font-black text-pos-light uppercase tracking-tighter">Audit Logs</h4>
                        <p className="text-sm text-pos-secondary font-bold">Track changes to sensitive configuration settings.</p>
                    </div>
                </div>
                <button className="text-pos-primary font-bold uppercase text-xs tracking-[0.2em] border-b border-pos-primary">View History</button>
            </div>
        </div>
    );
};

const LocationsTab = () => {
    const [locations, setLocations] = useState([]);
    const [isAdding, setIsAdding] = useState(false);
    const [newLoc, setNewLoc] = useState({ name: '', location: '' });

    useEffect(() => { fetchLocations(); }, []);

    const fetchLocations = async () => {
        try {
            const res = await authFetch('/api/admin/warehouses');
            if (res.ok) {
                const data = await res.json();
                setLocations(data || []);
            }
        } catch (error) {
            console.error('Error fetching locations:', error);
        }
    };

    const handleAdd = async () => {
        try {
            await authFetch('/api/admin/warehouses', {
                method: 'POST',
                body: JSON.stringify(newLoc)
            });
            setNewLoc({ name: '', location: '' });
            setIsAdding(false);
            fetchLocations();
        } catch (error) {
            console.error('Error adding location:', error);
        }
    };

    return (
        <div className="space-y-8 max-w-4xl">
            <div className="flex items-center justify-between border-b border-pos-secondary/10 pb-4">
                <h2 className="text-2xl font-black text-pos-light uppercase tracking-tighter">Store Locations</h2>
                <button
                    onClick={() => setIsAdding(true)}
                    className="flex items-center space-x-2 bg-pos-primary text-white px-6 py-2 rounded-xl font-bold uppercase text-xs tracking-widest hover:scale-105 transition-all"
                >
                    <Plus size={16} />
                    <span>Add Store</span>
                </button>
            </div>

            {isAdding && (
                <div className="bg-pos-dark border border-pos-primary/30 p-8 rounded-3xl space-y-6 animate-in slide-in-from-top-4">
                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-pos-secondary uppercase tracking-widest">Store Name</label>
                            <input
                                className="w-full bg-pos-terminal border border-pos-secondary/20 rounded-xl px-5 py-3 text-pos-light font-bold outline-none focus:border-pos-primary"
                                placeholder="e.g. Downtown Store"
                                value={newLoc.name}
                                onChange={e => setNewLoc({ ...newLoc, name: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-pos-secondary uppercase tracking-widest">Physical Address</label>
                            <input
                                className="w-full bg-pos-terminal border border-pos-secondary/20 rounded-xl px-5 py-3 text-pos-light font-bold outline-none focus:border-pos-primary"
                                placeholder="e.g. 123 Main St..."
                                value={newLoc.location}
                                onChange={e => setNewLoc({ ...newLoc, location: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="flex justify-end space-x-4">
                        <button onClick={() => setIsAdding(false)} className="text-pos-secondary font-bold uppercase text-xs">Cancel</button>
                        <button onClick={handleAdd} className="bg-pos-primary text-white px-8 py-3 rounded-xl font-black uppercase text-xs tracking-widest shadow-lg shadow-pos-primary/20">Save Store</button>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 gap-4">
                {locations.map(loc => (
                    <div key={loc.id} className="bg-pos-dark/40 border border-pos-secondary/10 p-6 rounded-2xl flex items-center justify-between hover:border-pos-primary/30 transition-all">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-pos-primary/10 rounded-xl flex items-center justify-center text-pos-primary">
                                <MapPin size={24} />
                            </div>
                            <div>
                                <h4 className="font-black text-pos-light uppercase tracking-tighter">{loc.name}</h4>
                                <p className="text-xs text-pos-secondary font-bold">{loc.location}</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            <span className="bg-pos-success/10 text-pos-success px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Active</span>
                            <button className="p-2 text-pos-secondary hover:text-pos-danger"><Trash2 size={18} /></button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const RegistersTab = () => {
    const [registers, setRegisters] = useState([]);
    const [locations, setLocations] = useState([]);
    const [isAdding, setIsAdding] = useState(false);
    const [newReg, setNewReg] = useState({ name: '', warehouse_id: '' });

    useEffect(() => {
        fetchRegisters();
        fetchLocations();
    }, []);

    const fetchRegisters = async () => {
        try {
            const res = await authFetch('/api/admin/registers');
            if (res.ok) {
                const data = await res.json();
                setRegisters(data || []);
            }
        } catch (error) {
            console.error('Error fetching registers:', error);
        }
    };

    const fetchLocations = async () => {
        try {
            const res = await authFetch('/api/admin/warehouses');
            if (res.ok) {
                const data = await res.json();
                setLocations(data || []);
            }
        } catch (error) {
            console.error('Error fetching locations:', error);
        }
    };

    const handleAdd = async () => {
        if (!newReg.warehouse_id) return alert('Select a store location for this register.');
        try {
            await authFetch('/api/admin/registers', {
                method: 'POST',
                body: JSON.stringify(newReg)
            });
            setNewReg({ name: '', warehouse_id: '' });
            setIsAdding(false);
            fetchRegisters();
        } catch (error) {
            console.error('Error adding register:', error);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure? This will remove the register terminal.')) return;
        try {
            await authFetch(`/api/admin/registers/${id}`, { method: 'DELETE' });
            fetchRegisters();
        } catch (error) {
            console.error('Error deleting register:', error);
        }
    };

    return (
        <div className="space-y-8 max-w-4xl">
            <div className="flex items-center justify-between border-b border-pos-secondary/10 pb-4">
                <h2 className="text-2xl font-black text-pos-light uppercase tracking-tighter">POS Registers</h2>
                <button
                    onClick={() => setIsAdding(true)}
                    className="flex items-center space-x-2 bg-pos-primary text-white px-6 py-2 rounded-xl font-bold uppercase text-xs tracking-widest hover:scale-105 transition-all"
                >
                    <Plus size={16} />
                    <span>Add Register</span>
                </button>
            </div>

            {isAdding && (
                <div className="bg-pos-dark border border-pos-primary/30 p-8 rounded-3xl space-y-6 animate-in slide-in-from-top-4">
                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-pos-secondary uppercase tracking-widest">Register Name</label>
                            <input
                                className="w-full bg-pos-terminal border border-pos-secondary/20 rounded-xl px-5 py-3 text-pos-light font-bold outline-none focus:border-pos-primary"
                                placeholder="e.g. Front Cashier 01"
                                value={newReg.name}
                                onChange={e => setNewReg({ ...newReg, name: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-pos-secondary uppercase tracking-widest">Assigned Store</label>
                            <select
                                className="w-full bg-pos-terminal border border-pos-secondary/20 rounded-xl px-5 py-3 text-pos-light font-bold outline-none focus:border-pos-primary appearance-none"
                                value={newReg.warehouse_id}
                                onChange={e => setNewReg({ ...newReg, warehouse_id: e.target.value })}
                            >
                                <option value="">Select Store...</option>
                                {locations.map(loc => (
                                    <option key={loc.id} value={loc.id}>{loc.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="flex justify-end space-x-4">
                        <button onClick={() => setIsAdding(false)} className="text-pos-secondary font-bold uppercase text-xs">Cancel</button>
                        <button onClick={handleAdd} className="bg-pos-primary text-white px-8 py-3 rounded-xl font-black uppercase text-xs tracking-widest shadow-lg shadow-pos-primary/20">Create Register</button>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 gap-4">
                {registers.map(reg => (
                    <div key={reg.id} className="bg-pos-dark/40 border border-pos-secondary/10 p-6 rounded-2xl flex items-center justify-between hover:border-pos-primary/30 transition-all">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-pos-primary/10 rounded-xl flex items-center justify-center text-pos-primary">
                                <Layout size={24} />
                            </div>
                            <div>
                                <h4 className="font-black text-pos-light uppercase tracking-tighter">{reg.name}</h4>
                                <p className="text-xs text-pos-secondary font-bold">Location: {reg.warehouse?.name || 'N/A'}</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            <div className="flex flex-col items-end mr-4">
                                <span className={`text-[10px] font-black uppercase tracking-widest ${reg.status === 'open' ? 'text-pos-success' : 'text-pos-secondary'}`}>
                                    {reg.status === 'open' ? 'Shift Active' : 'Closed'}
                                </span>
                                <span className="text-[8px] text-pos-secondary opacity-50 uppercase font-bold">Terminal ID: {reg.id}</span>
                            </div>
                            <button onClick={() => handleDelete(reg.id)} className="p-2 text-pos-secondary hover:text-pos-danger"><Trash2 size={18} /></button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SettingsPage;
