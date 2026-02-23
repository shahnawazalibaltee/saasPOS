import { useState, useCallback } from 'react';
import { useConnectivity } from '../context/ConnectivityContext';
import { authFetch } from '../utils/api';

export const useOfflinePOS = () => {
    const { isOnline, refreshSyncStatus } = useConnectivity();
    const [isLoading, setIsLoading] = useState(false);

    const getProducts = useCallback(async () => {
        setIsLoading(true);
        try {
            if (window.electron) {
                // Production/Electron mode: Always prefer local SQLite for speed, 
                // but main process pings server in background.
                return await window.electron.getProducts();
            } else {
                // Web/Dev mode
                const res = await authFetch('/api/admin/products');
                if (res.ok) {
                    const data = await res.json();
                    return data.data;
                }
                return [];
            }
        } finally {
            setIsLoading(false);
        }
    }, []);

    const createSale = useCallback(async (saleData) => {
        setIsLoading(true);
        try {
            if (window.electron) {
                // If offline or online, we save to local first to ensure 
                // the sale isn't lost, and queue for server sync.
                const localId = await window.electron.createSale(saleData);
                await refreshSyncStatus();
                return { success: true, id: localId, offline: true };
            } else {
                // Web/Dev mode: Direct API
                const res = await authFetch('/api/pos/sale', {
                    method: 'POST',
                    body: JSON.stringify(saleData)
                });
                return await res.json();
            }
        } finally {
            setIsLoading(false);
        }
    }, [refreshSyncStatus]);

    const searchCustomers = useCallback(async (query) => {
        if (!query) return [];
        if (window.electron) {
            return await window.electron.searchCustomers(query);
        } else {
            const res = await authFetch(`/api/admin/customers/search?q=${query}`);
            if (res.ok) {
                const data = await res.json();
                return data;
            }
            return [];
        }
    }, []);

    return {
        isOnline,
        isLoading,
        getProducts,
        createSale,
        searchCustomers
    };
};
