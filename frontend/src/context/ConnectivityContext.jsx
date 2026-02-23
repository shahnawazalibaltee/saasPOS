import React, { createContext, useContext, useState, useEffect } from 'react';

const ConnectivityContext = createContext();

export const ConnectivityProvider = ({ children }) => {
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [syncStatus, setSyncStatus] = useState({ pending: 0, lastSync: null });

    useEffect(() => {
        // Initial check
        if (window.electron) {
            window.electron.getConnectionStatus().then(online => setIsOnline(online));
            window.electron.sync.getStatus().then(status => setSyncStatus(status));

            // Listen for changes from main process
            const unsubscribe = window.electron.sync.onConnectivityChange(({ online }) => {
                setIsOnline(online);
            });

            return () => unsubscribe();
        }
    }, []);

    const refreshSyncStatus = async () => {
        if (window.electron) {
            const status = await window.electron.sync.getStatus();
            setSyncStatus(status);
        }
    };

    return (
        <ConnectivityContext.Provider value={{ isOnline, syncStatus, refreshSyncStatus }}>
            {children}
        </ConnectivityContext.Provider>
    );
};

export const useConnectivity = () => useContext(ConnectivityContext);
