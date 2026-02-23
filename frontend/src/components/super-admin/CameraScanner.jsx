import React, { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { Camera, X, Loader2, RefreshCw } from 'lucide-react';

/**
 * CameraScanner Component
 * Uses html5-qrcode for universal barcode/QR/DataMatrix detection.
 */
const CameraScanner = ({ isOpen, onClose, onScan }) => {
    const scannerRef = useRef(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!isOpen) return;

        setIsLoading(true);

        const config = {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0,
            formatsToSupport: [
                Html5QrcodeSupportedFormats.CODE_128,
                Html5QrcodeSupportedFormats.EAN_13,
                Html5QrcodeSupportedFormats.EAN_8,
                Html5QrcodeSupportedFormats.CODE_39,
                Html5QrcodeSupportedFormats.QR_CODE,
                Html5QrcodeSupportedFormats.DATA_MATRIX
            ]
        };

        const scanner = new Html5QrcodeScanner("scanner-viewport", config, false);

        const onScanSuccess = (decodedText) => {
            const beep = new Audio('https://assets.mixkit.co/active_storage/sfx/2632/2632-preview.mp3');
            beep.play().catch(() => { });

            onScan(decodedText);
            scanner.clear().then(() => {
                onClose();
            }).catch(error => {
                console.error("Failed to clear scanner", error);
                onClose();
            });
        };

        const onScanFailure = (error) => {
            // Silence noise
        };

        scanner.render(onScanSuccess, onScanFailure);
        setIsLoading(false);

        return () => {
            scanner.clear().catch(err => console.error("Scanner cleanup error:", err));
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-pos-dark/95 backdrop-blur-xl z-[200] flex items-center justify-center p-6">
            <div className="w-full max-w-2xl bg-pos-terminal border border-pos-secondary/10 rounded-3xl overflow-hidden shadow-2xl relative">

                {/* Header */}
                <div className="p-6 border-b border-pos-secondary/10 flex items-center justify-between bg-pos-terminal/40">
                    <div className="flex items-center space-x-3 text-pos-primary">
                        <Camera size={24} />
                        <h3 className="text-xl font-black uppercase tracking-tighter">Universal Vision Scanner</h3>
                    </div>
                    <button onClick={onClose} className="p-2 text-pos-secondary hover:text-pos-danger transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Scanner Viewport */}
                <div className="relative aspect-square bg-black flex items-center justify-center overflow-hidden">
                    {isLoading && (
                        <div className="flex flex-col items-center space-y-4 text-pos-secondary z-10 absolute inset-0 bg-black">
                            <Loader2 className="animate-spin" size={48} />
                            <p className="text-sm font-bold uppercase tracking-widest">Initializing Optics...</p>
                        </div>
                    )}

                    <div id="scanner-viewport" className="w-full h-full [&>div]:!border-none [&>div]:!bg-transparent [&_video]:w-full [&_video]:h-full [&_video]:object-cover" />

                    {/* UI Overlay */}
                    <div className="absolute inset-x-0 bottom-8 px-8 pointer-events-none">
                        <div className="bg-pos-primary/10 backdrop-blur-md border border-pos-primary/20 px-4 py-2 rounded-full text-center">
                            <p className="text-[10px] font-black text-pos-primary uppercase tracking-[0.2em]">
                                Align Barcode or QR Code within the frame
                            </p>
                        </div>
                    </div>
                </div>

                {/* Info Footer */}
                <div className="p-6 text-center bg-pos-terminal/20 border-t border-pos-secondary/10">
                    <div className="flex justify-center space-x-6">
                        {['Code128', 'QR', 'EAN', 'DataMatrix'].map(f => (
                            <span key={f} className="text-[10px] text-pos-secondary font-black uppercase tracking-widest">{f}</span>
                        ))}
                    </div>
                </div>
            </div>

            <style>{`
                #scanner-viewport__dashboard { display: none !important; }
                #scanner-viewport__header_main { display: none !important; }
                #scanner-viewport video { border-radius: 20px; }
            `}</style>
        </div>
    );
};

export default CameraScanner;
