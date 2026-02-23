const { Printer, Image } = require('@node-escpos/core');
const USB = require('@node-escpos/usb-adapter');
const Network = require('@node-escpos/network-adapter');
const path = require('path');
const fs = require('fs');
const { app } = require('electron');
const sqliteService = require('./SQLiteService');

class PrinterService {
    constructor() {
        this.printer = null;
        this.adapter = null;
    }

    async getHardwareSettings() {
        const settings = sqliteService.getSetting('hardware_settings');
        return settings ? JSON.parse(settings) : {
            printer_type: 'usb',
            paper_width: '80mm',
            usb_vid: null,
            usb_pid: null,
            network_ip: '',
            network_port: 9100,
            print_logo: true,
            logo_path: path.join(app.getAppPath(), 'assets', 'logo_thermal.png'),
            cut_paper: true,
            open_drawer: true,
            footer_message: 'Thank you for shopping with us!'
        };
    }

    async connect() {
        const settings = await this.getHardwareSettings();

        try {
            if (settings.printer_type === 'usb') {
                if (!settings.usb_vid || !settings.usb_pid) {
                    throw new Error('USB Printer VID/PID not configured');
                }
                this.adapter = new USB(parseInt(settings.usb_vid), parseInt(settings.usb_pid));
            } else {
                if (!settings.network_ip) {
                    throw new Error('Network Printer IP not configured');
                }
                this.adapter = new Network(settings.network_ip, settings.network_port);
            }

            this.printer = new Printer(this.adapter, { encoding: 'GB18030', width: settings.paper_width === '80mm' ? 42 : 32 });

            return new Promise((resolve, reject) => {
                this.adapter.open((err) => {
                    if (err) reject(err);
                    else resolve(true);
                });
            });
        } catch (error) {
            console.error('Printer connection error:', error);
            throw error;
        }
    }

    async disconnect() {
        if (this.adapter) {
            return new Promise((resolve) => {
                this.adapter.close(() => {
                    this.printer = null;
                    this.adapter = null;
                    resolve();
                });
            });
        }
    }

    async printReceipt(receiptData) {
        const settings = await this.getHardwareSettings();
        await this.connect();

        try {
            this.printer.align('ct');

            // 1. Logo (Rasterize PNG to bitmap)
            if (settings.print_logo && fs.existsSync(settings.logo_path)) {
                try {
                    const logo = await Image.load(settings.logo_path);
                    await this.printer.raster(logo);
                } catch (e) {
                    console.warn("Failed to print logo:", e);
                }
            }

            // 2. Business name (Center, Bold, Large)
            this.printer.style('b').size(1, 1).text(receiptData.business_name || 'POS SYSTEM').style('n').size(0, 0);

            // 3. Address and phone (Center)
            if (receiptData.business_address) this.printer.text(receiptData.business_address);
            if (receiptData.business_phone) this.printer.text('Tel: ' + receiptData.business_phone);

            // 4. Tax number (Center)
            if (receiptData.tax_number) this.printer.text('TRN: ' + receiptData.tax_number);

            // 5. Divider line
            this.printer.text('--------------------------------');

            // 6. Invoice #, Date, Time, Cashier (Two-column layout via manual spacing)
            this.printer.align('lt');
            this.printer.text(`Inv #: ${receiptData.invoice_no}`);
            this.printer.text(`Date: ${receiptData.date}  Time: ${receiptData.time}`);
            this.printer.text(`Cashier: ${receiptData.cashier_name}`);

            // 7. Customer name (If selected)
            if (receiptData.customer_name) {
                this.printer.text(`Customer: ${receiptData.customer_name}`);
            }

            // 8. Divider line
            this.printer.text('--------------------------------');

            // 9. ITEMS: Name | Qty | Price | Total (Left-aligned table)
            this.printer.tableCustom([
                { text: "Item", align: "LEFT", width: 0.5 },
                { text: "Qty", align: "CENTER", width: 0.1 },
                { text: "Price", align: "RIGHT", width: 0.2 },
                { text: "Total", align: "RIGHT", width: 0.2 }
            ]);

            receiptData.items.forEach(item => {
                this.printer.tableCustom([
                    { text: item.name.substring(0, 18), align: "LEFT", width: 0.5 },
                    { text: item.quantity.toString(), align: "CENTER", width: 0.1 },
                    { text: item.price.toFixed(2), align: "RIGHT", width: 0.2 },
                    { text: (item.price * item.quantity).toFixed(2), align: "RIGHT", width: 0.2 }
                ]);
            });

            // 10. Divider line
            this.printer.text('--------------------------------');

            // 11-14. Totals (Right-aligned, bold final total)
            this.printer.align('rt');
            this.printer.text(`Subtotal: ${receiptData.subtotal.toFixed(2)}`);
            if (receiptData.discount > 0) {
                this.printer.text(`Discount: -${receiptData.discount.toFixed(2)}`);
            }
            this.printer.text(`Tax (${receiptData.tax_rate}%): ${receiptData.tax_amount.toFixed(2)}`);
            this.printer.style('b').size(1, 1).text(`TOTAL: ${receiptData.total.toFixed(2)}`).style('n').size(0, 0);

            // 15. Divider line
            this.printer.text('--------------------------------');

            // 16. Payments: Cash Paid | Card | Change Due
            this.printer.align('lt');
            if (receiptData.payment_method === 'Cash' || receiptData.payment_method === 'cash') {
                this.printer.text(`Cash Paid: ${receiptData.cash_paid.toFixed(2)}`);
                this.printer.text(`Change Due: ${receiptData.change_due.toFixed(2)}`);
            } else {
                this.printer.text(`Paid via: ${receiptData.payment_method}`);
            }

            // 17. Loyalty points earned
            if (receiptData.loyalty_points > 0) {
                this.printer.text(`Points Earned: ${receiptData.loyalty_points}`);
            }

            // 18. Divider line
            this.printer.text('--------------------------------');

            // 19. Footer message (Configurable)
            this.printer.align('ct').text(settings.footer_message);

            // 20. QR code (URL to digital receipt)
            if (receiptData.receipt_url) {
                this.printer.qrCode(receiptData.receipt_url);
            }

            this.printer.feed(3);

            // 21. Cut paper
            if (settings.cut_paper) {
                this.printer.cut();
            }

            // 22. Open cash drawer (If cash payment)
            if (settings.open_drawer && (receiptData.payment_method === 'Cash' || receiptData.payment_method === 'cash')) {
                this.printer.cashdraw();
            }

            return await new Promise((resolve) => {
                this.printer.flush(() => {
                    this.disconnect();
                    resolve(true);
                });
            });
        } catch (error) {
            await this.disconnect();
            throw error;
        }
    }

    async printTestPage() {
        const settings = await this.getHardwareSettings();
        await this.connect();
        try {
            this.printer
                .align('ct')
                .style('b')
                .text('TEST PAGE')
                .text('POS Hardware Integration')
                .style('n')
                .text('Connection Type: ' + settings.printer_type)
                .text('Paper Width: ' + settings.paper_width)
                .text('Date: ' + new Date().toLocaleString())
                .feed(3);

            if (settings.cut_paper) this.printer.cut();

            return await new Promise((resolve) => {
                this.printer.flush(() => {
                    this.disconnect();
                    resolve(true);
                });
            });
        } catch (error) {
            await this.disconnect();
            throw error;
        }
    }

    async openCashDrawer() {
        await this.connect();
        try {
            this.printer.cashdraw();
            return await new Promise((resolve) => {
                this.printer.flush(() => {
                    this.disconnect();
                    resolve(true);
                });
            });
        } catch (error) {
            await this.disconnect();
            throw error;
        }
    }

    getUSBDevices() {
        return USB.findPrinter();
    }
}

module.exports = new PrinterService();
