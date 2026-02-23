import React from 'react';

const ReceiptTemplate = ({ sale }) => {
    return (
        <div className="w-[80mm] bg-white p-6 text-black font-mono text-[10px] shadow-2xl mx-auto rounded-lg">
            <div className="text-center space-y-1 mb-6">
                <h1 className="text-lg font-black uppercase tracking-tighter">Antigravity POS</h1>
                <p>123 Commerce St, New York, NY</p>
                <p>Tel: +1 (555) 000-1111</p>
                <p>VAT: NY-123456789</p>
            </div>

            <div className="border-y border-dashed border-gray-300 py-3 mb-4 flex justify-between uppercase font-black text-[8px]">
                <div>
                    <p>Invoice: #INV-2026-0001</p>
                    <p>Date: {new Date().toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                    <p>Cashier: Admin</p>
                    <p>Time: {new Date().toLocaleTimeString()}</p>
                </div>
            </div>

            <table className="w-full mb-6">
                <thead>
                    <tr className="border-b border-gray-200">
                        <th className="text-left pb-1">ITEM</th>
                        <th className="text-center pb-1">QTY</th>
                        <th className="text-right pb-1">PRICE</th>
                        <th className="text-right pb-1">TOTAL</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 italic">
                    <tr>
                        <td className="py-2">Nike Air Max 270</td>
                        <td className="text-center py-2">1</td>
                        <td className="text-right py-2">150.00</td>
                        <td className="text-right py-2">150.00</td>
                    </tr>
                    <tr>
                        <td className="py-2">Coffee Mug</td>
                        <td className="text-center py-2">2</td>
                        <td className="text-right py-2">15.00</td>
                        <td className="text-right py-2">30.00</td>
                    </tr>
                </tbody>
            </table>

            <div className="space-y-1 border-t border-gray-200 pt-4 font-black">
                <div className="flex justify-between">
                    <span>SUBTOTAL</span>
                    <span>180.00</span>
                </div>
                <div className="flex justify-between">
                    <span>TAX (10%)</span>
                    <span>18.00</span>
                </div>
                <div className="flex justify-between text-lg pt-2 border-t-2 border-black">
                    <span>TOTAL</span>
                    <span>$198.00</span>
                </div>
            </div>

            <div className="mt-8 pt-4 border-t border-dashed border-gray-300 text-center space-y-4">
                <div className="flex flex-col items-center">
                    <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center text-[6px] text-gray-500 uppercase">QR Code</div>
                    <p className="mt-2 text-[8px]">Scan to view digital receipt</p>
                </div>
                <div className="italic">
                    <p>Thank you for shopping with us!</p>
                    <p className="mt-1">Returns accepted within 14 days with receipt.</p>
                </div>
            </div>
        </div>
    );
};

export default ReceiptTemplate;
