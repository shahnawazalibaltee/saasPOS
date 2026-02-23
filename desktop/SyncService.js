const sqlite = require('./SQLiteService');
const axios = require('axios');

class SyncService {
    constructor() {
        this.isSyncing = false;
        this.baseUrl = 'http://localhost:8000/api/admin'; // TODO: Configurable
    }

    async syncToServer() {
        if (this.isSyncing) return;
        this.isSyncing = true;

        try {
            const pending = sqlite.getPendingSyncs();
            if (pending.length === 0) return;

            console.log(`Syncing ${pending.length} items to server...`);

            const records = pending.map(p => ({
                model: p.model,
                action: p.action,
                data: JSON.parse(p.payload),
                client_id: p.id
            }));

            // In a real app, you'd get the auth token and device ID from storage
            const response = await axios.post(`${this.baseUrl}/sync/push`, { records }, {
                headers: { 'X-Device-ID': 'POS-DEV-01' }
            });

            if (response.data.results) {
                for (const res of response.data.results) {
                    if (res.status === 'synced') {
                        sqlite.markSynced(res.client_id);
                    }
                }
            }
        } catch (error) {
            console.error('Push sync failed:', error.message);
        } finally {
            this.isSyncing = false;
        }
    }

    async syncFromServer() {
        try {
            const lastSync = sqlite.getSetting('last_sync_timestamp') || '2000-01-01 00:00:00';
            const response = await axios.get(`${this.baseUrl}/sync/pull`, {
                params: { last_sync: lastSync },
                headers: { 'X-Device-ID': 'POS-DEV-01' }
            });

            const { products, customers, timestamp } = response.data;

            if (products) {
                products.forEach(p => sqlite.upsertProduct(p));
            }

            if (customers) {
                customers.forEach(c => sqlite.upsertCustomer(c));
            }

            sqlite.saveSetting('last_sync_timestamp', timestamp);
            console.log('Pull sync completed at:', timestamp);

        } catch (error) {
            console.error('Pull sync failed:', error.message);
        }
    }

    async startAutoSync() {
        // Run immediately
        await this.syncFromServer();
        await this.syncToServer();

        // Every 5 minutes
        setInterval(async () => {
            await this.syncToServer();
            await this.syncFromServer();
        }, 5 * 60 * 1000);
    }
}

module.exports = new SyncService();
