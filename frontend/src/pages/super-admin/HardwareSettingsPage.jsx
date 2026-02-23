import React, { useState, useEffect } from 'react';
import {
    Printer,
    Monitor,
    Smartphone,
    RefreshCw,
    CheckCircle2,
    XCircle,
    Info,
    Save,
    Trash2,
    Cast,
    Settings,
    Usb,
    Camera
} from 'lucide-react';

const HardwareSettingsPage = () => {
    const [settings, setSettings] = useState({
        printer_type: 'usb',
        paper_width: '80mm',
        usb_vid: null,
        usb_pid: null,
        network_ip: '',
        network_port: 9100,
        print_logo: true,
        cut_paper: true,
        open_drawer: true,
        footer_message: 'Thank you for shopping with us!'
    });

    const [usbDevices, setUsbDevices] = useState([]);
    const [isScanning, setIsScanning] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [lastTestResult, setLastTestResult] = useState(null);

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        if (window.electron) {
            const saved = await window.electron.getSettings('hardware_settings');
            if (saved) setSettings(prev => ({ ...prev, ...saved }));
        }
    };

    const scanUSB = async () => {
        if (!window.electron) return;
        setIsScanning(true);
        const devices = await window.electron.printer.getDevices();
        setUsbDevices(devices || []);
        setIsScanning(false);
    };

    const handleSave = async () => {
        if (!window.electron) return;
        setIsSaving(true);
        await window.electron.saveSettings('hardware_settings', settings);
        setIsSaving(false);
    };

    const handleTestPrint = async () => {
        if (!window.electron) return;
        setLastTestResult('testing');
        const res = await window.electron.printer.test();
        setLastTestResult(res.success ? 'success' : 'error');
        setTimeout(() => setLastTestResult(null), 3000);
    };

    const handleOpenDrawer = async () => {
        if (!window.electron) return;
        await window.electron.printer.openDrawer();
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-black text-pos-light uppercase tracking-tighter">Hardware Integration</h1>
                    <p className="text-pos-secondary mt-1">Configure and test peripherals for this terminal.</p>
                </div>
                <div className="flex space-x-3">
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="flex items-center space-x-2 px-6 py-3 bg-pos-primary text-white rounded-2xl font-bold uppercase tracking-widest shadow-lg shadow-pos-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
                    >
                        {isSaving ? <RefreshCw className="animate-spin" size={20} /> : <Save size={20} />}
                        <span>Save Config</span>
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Left: Printer Config */}
                <div className="md:col-span-2 space-y-8">
                    <section className="bg-pos-terminal border border-pos-secondary/10 rounded-3xl overflow-hidden shadow-2xl">
                        <div className="p-6 border-b border-pos-secondary/10 bg-pos-terminal/40 flex items-center justify-between">
                            <div className="flex items-center space-x-3 text-pos-primary">
                                <Printer size={24} />
                                <h3 className="text-xl font-black uppercase tracking-tighter">Receipt Printer</h3>
                            </div>
                            <div className="flex items-center space-x-2">
                                <button
                                    onClick={handleTestPrint}
                                    className={`px-4 py-2 rounded-xl text-xs font-bold uppercase border transition-all ${lastTestResult === 'success' ? 'bg-pos-success/10 border-pos-success text-pos-success' :
                                        lastTestResult === 'error' ? 'bg-pos-danger/10 border-pos-danger text-pos-danger' :
                                            'bg-pos-dark border-pos-secondary/20 text-pos-secondary hover:border-pos-primary hover:text-pos-primary'
                                        }`}
                                >
                                    {lastTestResult === 'testing' ? 'Printing...' : 'Test Print'}
                                </button>
                                <button
                                    onClick={handleOpenDrawer}
                                    className="px-4 py-2 bg-pos-dark border border-pos-secondary/20 rounded-xl text-xs font-bold uppercase text-pos-secondary hover:border-pos-success hover:text-pos-success transition-all"
                                >
                                    Kick Drawer
                                </button>
                            </div>
                        </div>

                        <div className="p-8 grid grid-cols-1 sm:grid-cols-2 gap-8">
                            <div className="space-y-6">
                                <div>
                                    <label className="text-xs font-bold text-pos-secondary uppercase tracking-widest block mb-3">Connection Type</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        {['usb', 'network'].map(type => (
                                            <button
                                                key={type}
                                                onClick={() => setSettings({ ...settings, printer_type: type })}
                                                className={`py-3 rounded-2xl border-2 font-black uppercase tracking-tighter transition-all ${settings.printer_type === type
                                                    ? 'bg-pos-primary/10 border-pos-primary text-pos-primary'
                                                    : 'bg-pos-dark border-pos-secondary/10 text-pos-secondary hover:border-pos-secondary/30'
                                                    }`}
                                            >
                                                {type}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {settings.printer_type === 'usb' ? (
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <label className="text-xs font-bold text-pos-secondary uppercase tracking-widest">Select Device</label>
                                            <button onClick={scanUSB} disabled={isScanning} className="text-[10px] font-black text-pos-primary hover:underline flex items-center space-x-1 uppercase">
                                                <RefreshCw size={10} className={isScanning ? 'animate-spin' : ''} />
                                                <span>{isScanning ? 'Searching...' : 'Scan for Printers'}</span>
                                            </button>
                                        </div>
                                        {usbDevices.length > 0 ? (
                                            <div className="space-y-2 max-h-40 overflow-y-auto no-scrollbar pr-2">
                                                {usbDevices.map((device, idx) => (
                                                    <button
                                                        key={idx}
                                                        onClick={() => setSettings({ ...settings, usb_vid: device.vendorId, usb_pid: device.productId })}
                                                        className={`w-full p-3 rounded-xl border flex items-center justify-between transition-all ${settings.usb_vid === device.vendorId && settings.usb_pid === device.productId
                                                            ? 'bg-pos-primary/5 border-pos-primary/40 text-pos-light'
                                                            : 'bg-pos-dark border-pos-secondary/10 text-pos-secondary'
                                                            }`}
                                                    >
                                                        <div className="flex items-center space-x-3">
                                                            <Usb size={16} />
                                                            <span className="text-xs font-bold">USB Printer (VID: {device.vendorId})</span>
                                                        </div>
                                                        {settings.usb_vid === device.vendorId && settings.usb_pid === device.productId && <CheckCircle2 size={16} className="text-pos-primary" />}
                                                    </button>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="p-4 bg-pos-dark/50 border border-pos-secondary/10 rounded-2xl text-center">
                                                <p className="text-[10px] text-pos-secondary font-bold uppercase tracking-widest">No USB printers found. Click Scan.</p>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-xs font-bold text-pos-secondary uppercase tracking-widest block mb-2">Printer IP Address</label>
                                            <input
                                                value={settings.network_ip}
                                                onChange={(e) => setSettings({ ...settings, network_ip: e.target.value })}
                                                placeholder="e.g. 192.168.1.100"
                                                className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-5 py-3 text-pos-light focus:border-pos-primary outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-pos-secondary uppercase tracking-widest block mb-2">Port</label>
                                            <input
                                                type="number"
                                                value={settings.network_port}
                                                onChange={(e) => setSettings({ ...settings, network_port: parseInt(e.target.value) })}
                                                className="w-full bg-pos-dark border border-pos-secondary/20 rounded-2xl px-5 py-3 text-pos-light focus:border-pos-primary outline-none"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <label className="text-xs font-bold text-pos-secondary uppercase tracking-widest block mb-3">Paper Width</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        {['58mm', '80mm'].map(w => (
                                            <button
                                                key={w}
                                                onClick={() => setSettings({ ...settings, paper_width: w })}
                                                className={`py-3 rounded-2xl border-2 font-black uppercase tracking-tighter transition-all ${settings.paper_width === w
                                                    ? 'bg-pos-primary/10 border-pos-primary text-pos-primary'
                                                    : 'bg-pos-dark border-pos-secondary/10 text-pos-secondary hover:border-pos-secondary/30'
                                                    }`}
                                            >
                                                {w}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-xs font-bold text-pos-secondary uppercase tracking-widest block mb-1">Receipt Options</label>
                                    {[
                                        { key: 'print_logo', label: 'Print Business Logo' },
                                        { key: 'cut_paper', label: 'Auto-cut Paper' },
                                        { key: 'open_drawer', label: 'Auto-open Cash Drawer' }
                                    ].map(opt => (
                                        <div key={opt.key} className="flex items-center justify-between p-3 bg-pos-dark border border-pos-secondary/10 rounded-xl">
                                            <span className="text-xs font-bold text-pos-light">{opt.label}</span>
                                            <button
                                                onClick={() => setSettings({ ...settings, [opt.key]: !settings[opt.key] })}
                                                className={`w-10 h-6 rounded-full relative transition-all ${settings[opt.key] ? 'bg-pos-primary' : 'bg-pos-secondary/30'}`}
                                            >
                                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings[opt.key] ? 'right-1' : 'left-1'}`} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="bg-pos-terminal border border-pos-secondary/10 rounded-3xl p-8 shadow-2xl space-y-4">
                        <div className="flex items-center space-x-3 text-pos-primary">
                            <Monitor size={24} />
                            <h3 className="text-xl font-black uppercase tracking-tighter">Customer Secondary Display</h3>
                        </div>
                        <div className="flex items-start justify-between p-6 bg-pos-dark/60 rounded-2xl border border-pos-secondary/10">
                            <div className="space-y-1">
                                <p className="text-pos-light font-bold">Auto-detect External Monitor</p>
                                <p className="text-xs text-pos-secondary">If a second screen is detected, a customer view will open automatically.</p>
                            </div>
                            <div className="flex items-center space-x-2 bg-pos-terminal px-3 py-1.5 rounded-lg border border-pos-secondary/10 text-pos-primary">
                                <Cast size={16} />
                                <span className="text-[10px] font-black uppercase tracking-widest italic">Live IPC-Sync</span>
                            </div>
                        </div>
                    </section>
                </div>

                {/* Right: Sidebar Info */}
                <div className="space-y-8">
                    <div className="bg-pos-primary rounded-[2.5rem] p-10 text-white shadow-2xl shadow-pos-primary/30 relative overflow-hidden group">
                        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000"></div>
                        <Settings className="mb-6 opacity-30" size={48} />
                        <h4 className="text-2xl font-black uppercase tracking-tighter leading-none mb-4">Hardware Persistence</h4>
                        <p className="text-sm opacity-80 leading-relaxed">Hardware configurations are stored locally on this machine. They will persist even across different user logouts or app restarts.</p>
                    </div>

                    <div className="bg-pos-terminal border border-pos-secondary/10 rounded-3xl p-8 space-y-6">
                        <h4 className="text-xs font-black text-pos-secondary uppercase tracking-widest border-b border-pos-secondary/10 pb-4">Scanner Integration</h4>
                        <div className="space-y-4">
                            <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 rounded-2xl bg-pos-success/10 flex items-center justify-center text-pos-success">
                                    <RefreshCw size={20} />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-pos-light">USB Scanner (HID)</p>
                                    <p className="text-[10px] text-pos-secondary italic uppercase tracking-tighter">Always Listening (Keyboard Wedge)</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 rounded-2xl bg-pos-primary/10 flex items-center justify-center text-pos-primary">
                                    <Camera size={20} />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-pos-light">Camera Scanner</p>
                                    <p className="text-[10px] text-pos-secondary italic uppercase tracking-tighter">WebRTC / QuaggaJS Active</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HardwareSettingsPage;
