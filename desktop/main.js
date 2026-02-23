const { app, BrowserWindow, ipcMain, net, screen, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

const logFile = path.join(app.getPath('userData'), 'app.log');
function log(msg) {
    const timestamp = new Date().toISOString();
    try {
        fs.appendFileSync(logFile, `${timestamp}: ${msg}\n`);
    } catch (e) { }
    console.log(msg);
}

log('Starting main.js...');

process.on('uncaughtException', (err) => {
    log(`Uncaught Exception: ${err.message}\n${err.stack}`);
});

const isDev = require('electron-is-dev');

// NOTE: Real services (SQLite/Sync/Printer) require native module compilation.
// They are available in the directory but disabled here for immediate bootability.
// To enable: Install Python/C++ build tools, then run electron-rebuild.
const sqlite = { getSetting: () => null, saveSetting: () => { }, getProducts: () => [], searchCustomers: () => [], createSale: () => 'mock-id', getPendingSyncs: () => [] };
const sync = { startAutoSync: () => { }, syncToServer: () => { }, syncFromServer: () => { } };
const printer = { printReceipt: () => Promise.resolve(), openCashDrawer: () => Promise.resolve(), getUSBDevices: () => [], printTestPage: () => Promise.resolve() };

let mainWindow;
let displayWindow;

function createWindows() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        title: "POS System Terminal",
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        }
    });

    const startUrl = isDev
        ? 'http://localhost:5173'
        : `file://${path.join(__dirname, '../frontend/dist/index.html')}`;

    mainWindow.loadURL(startUrl);

    if (isDev) {
        mainWindow.webContents.openDevTools();
    }

    mainWindow.on('closed', () => {
        mainWindow = null;
        if (displayWindow) displayWindow.close();
    });

    createDisplayWindow();
}

function createDisplayWindow() {
    const displays = screen.getAllDisplays();
    const externalDisplay = displays.find((d) => d.bounds.x !== 0 || d.bounds.y !== 0);

    if (externalDisplay) {
        displayWindow = new BrowserWindow({
            x: externalDisplay.bounds.x,
            y: externalDisplay.bounds.y,
            width: externalDisplay.bounds.width,
            height: externalDisplay.bounds.height,
            fullscreen: true,
            frame: false,
            webPreferences: {
                nodeIntegration: false,
                contextIsolation: true,
                preload: path.join(__dirname, 'preload.js')
            }
        });

        const displayUrl = isDev
            ? 'http://localhost:5173#/customer-display'
            : `file://${path.join(__dirname, '../frontend/dist/index.html#/customer-display')}`;

        displayWindow.loadURL(displayUrl);
        displayWindow.on('closed', () => (displayWindow = null));
    }
}

function registerIpcHandlers() {
    ipcMain.handle('printer:print-receipt', async (event, data) => {
        try { await printer.printReceipt(data); return { success: true }; }
        catch (error) { return { success: false, error: error.message }; }
    });
    ipcMain.handle('printer:open-drawer', async () => {
        try { await printer.openCashDrawer(); return { success: true }; }
        catch (error) { return { success: false, error: error.message }; }
    });
    ipcMain.handle('printer:get-devices', async () => {
        try { return printer.getUSBDevices(); } catch { return []; }
    });
    ipcMain.handle('printer:test', async () => {
        try { await printer.printTestPage(); return { success: true }; }
        catch (error) { return { success: false, error: error.message }; }
    });
    ipcMain.handle('display:update-cart', (event, payload) => {
        if (displayWindow) {
            const type = payload.type || 'cart';
            const data = payload.type ? (payload.data || null) : payload;
            displayWindow.webContents.send('display-update', { type, data });
        }
    });
    ipcMain.handle('display:show-idle', () => {
        if (displayWindow) displayWindow.webContents.send('display-update', { type: 'idle' });
    });
    ipcMain.handle('app:get-settings', (event, key) => {
        const val = sqlite.getSetting(key || 'hardware_settings');
        return val ? JSON.parse(val) : null;
    });
    ipcMain.handle('app:save-settings', (event, { key, value }) => {
        sqlite.saveSetting(key, JSON.stringify(value));
        return true;
    });
    ipcMain.handle('local-get-products', () => sqlite.getProducts());
    ipcMain.handle('local-search-customers', (event, query) => sqlite.searchCustomers(query));
    ipcMain.handle('local-create-sale', async (event, saleData) => {
        const saleId = sqlite.createSale(saleData);
        if (saleData.payment_method === 'cash') printer.openCashDrawer();
        return saleId;
    });
    ipcMain.handle('get-sync-status', () => ({
        pending: sqlite.getPendingSyncs().length,
        lastSync: sqlite.getSetting('last_sync_timestamp')
    }));
    ipcMain.handle('trigger-manual-sync', async () => {
        await sync.syncToServer();
        await sync.syncFromServer();
        return true;
    });
    ipcMain.handle('get-connection-status', () => {
        return net.isOnline();
    });
}

function startConnectivityMonitor() {
    setInterval(() => {
        const online = net.isOnline();
        if (mainWindow) mainWindow.webContents.send('connectivity-change', { online });
    }, 5000);
}

app.whenReady().then(() => {
    log('App is ready');
    try {
        registerIpcHandlers();
        log('IPC handlers registered');
        createWindows();
        log('Windows created');
        sync.startAutoSync();
        log('AutoSync started');
        startConnectivityMonitor();
        log('Connectivity monitor started');
    } catch (err) {
        log(`Error in whenReady: ${err.message}\n${err.stack}`);
    }
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
    if (mainWindow === null) createWindows();
});
