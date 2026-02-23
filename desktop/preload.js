const { contextBridge, ipcRenderer } = require('electron');

/**
 * Preload Script
 * Securely exposes Electron APIs to the frontend via contextBridge.
 */
contextBridge.exposeInMainWorld('electron', {
    // Hardware API (Printers, Drawer, etc)
    printer: {
        printReceipt: (data) => ipcRenderer.invoke('printer:print-receipt', data),
        openDrawer: () => ipcRenderer.invoke('printer:open-drawer'),
        getDevices: () => ipcRenderer.invoke('printer:get-devices'),
        test: () => ipcRenderer.invoke('printer:test')
    },

    // Customer Display (Secondary Monitor)
    display: {
        updateCart: (data) => ipcRenderer.invoke('display:update-cart', data),
        showIdle: () => ipcRenderer.invoke('display:show-idle'),
        onUpdate: (callback) => ipcRenderer.on('display-update', (event, data) => callback(data))
    },

    // Common Hardware/App Settings
    getSettings: (key) => ipcRenderer.invoke('app:get-settings', key),
    saveSettings: (key, value) => ipcRenderer.invoke('app:save-settings', { key, value }),

    // Local Data (SQLite)
    local: {
        getProducts: () => ipcRenderer.invoke('local-get-products'),
        searchCustomers: (query) => ipcRenderer.invoke('local-search-customers', query),
        createSale: (saleData) => ipcRenderer.invoke('local-create-sale', saleData)
    },

    // Sync & Connectivity
    sync: {
        getStatus: () => ipcRenderer.invoke('get-sync-status'),
        triggerManual: () => ipcRenderer.invoke('trigger-manual-sync'),
        onConnectivityChange: (callback) => ipcRenderer.on('connectivity-change', (event, data) => callback(data))
    },

    getConnectionStatus: () => ipcRenderer.invoke('get-connection-status')
});
