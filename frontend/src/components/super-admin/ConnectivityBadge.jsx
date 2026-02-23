import React, { useState } from 'react';
import { Wifi, WifiOff, RefreshCw, Clock, Database, ChevronUp, ChevronDown } from 'lucide-react';
import { useConnectivity } from '../../context/ConnectivityContext';

const ConnectivityBadge = () => {
    const { isOnline, syncStatus, refreshSyncStatus } = useConnectivity();
    const [showPanel, setShowPanel] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);

    const handleManualSync = async () => {
        if (!isOnline || isSyncing) return;
        setIsSyncing(true);
        await window.electron.triggerManualSync();
        await refreshSyncStatus();
        setIsSyncing(false);
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end space-y-3">
            {/* Sync Panel */}
            {showPanel && (
                <div className="bg-pos-terminal w-72 rounded-3xl border border-pos-secondary/10 shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4">
                    <div className="bg-pos-dark p-4 border-b border-pos-secondary/10 flex justify-between items-center">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-pos-light">Sync Status</h3>
                        <button onClick={() => setShowPanel(false)} className="text-pos-secondary hover:text-pos-light"><ChevronDown size={16} /></button>
                    </div>
                    <div className="p-5 space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <Database size={16} className="text-pos-primary" />
                                <span className="text-xs font-bold text-pos-secondary">Pending Items</span>
                            </div>
                            <span className={`text-sm font-black ${syncStatus.pending > 0 ? 'text-pos-warning' : 'text-pos-success'}`}>
                                {syncStatus.pending}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <Clock size={16} className="text-pos-primary" />
                                <span className="text-xs font-bold text-pos-secondary">Last Synced</span>
                            </div>
                            <span className="text-[10px] font-bold text-pos-light">
                                {syncStatus.lastSync ? new Date(syncStatus.lastSync).toLocaleTimeString() : 'Never'}
                            </span>
                        </div>
                        <button
                            onClick={handleManualSync}
                            disabled={!isOnline || isSyncing}
                            className={`w-full flex items-center justify-center space-x-2 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${isOnline
                                    ? 'bg-pos-primary text-pos-dark hover:scale-[1.02] active:scale-[0.98]'
                                    : 'bg-pos-dark text-pos-secondary cursor-not-allowed opacity-50'
                                }`}
                        >
                            <RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} />
                            <span>{isSyncing ? 'Syncing...' : 'Force Sync'}</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Main Badge */}
            <div
                className={`flex items-center space-x-3 px-4 py-2.5 rounded-2xl border backdrop-blur-md shadow-lg transition-all cursor-pointer hover:scale-105 active:scale-95 ${isOnline
                        ? 'bg-pos-success/10 border-pos-success/20 text-pos-success'
                        : 'bg-pos-danger/10 border-pos-danger/20 text-pos-danger'
                    }`}
                onClick={() => setShowPanel(!showPanel)}
            >
                {isOnline ? <Wifi size={16} strokeWidth={3} /> : <WifiOff size={16} strokeWidth={3} />}
                <span className="text-[10px] font-black uppercase tracking-widest">
                    {isOnline ? 'System Online' : 'System Offline'}
                </span>
                {syncStatus.pending > 0 && (
                    <div className="w-5 h-5 rounded-full bg-pos-warning text-pos-dark flex items-center justify-center text-[8px] font-black">
                        {syncStatus.pending}
                    </div>
                )}
                <div className="pl-2 border-l border-current/20">
                    {showPanel ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                </div>
            </div>
        </div>
    );
};

export default ConnectivityBadge;
