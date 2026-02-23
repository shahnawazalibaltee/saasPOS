import { useState, useEffect, useRef } from 'react';

/**
 * useBarcodeScanner Hook
 * Detects input from a USB barcode scanner in keyboard wedge mode.
 * Scanners typically type very fast (< 50ms per character).
 */
export const useBarcodeScanner = (onScan) => {
    const buffer = useRef('');
    const lastKeyTime = useRef(Date.now());
    const [lastScan, setLastScan] = useState('');

    useEffect(() => {
        const handleKeyDown = (event) => {
            const currentTime = Date.now();
            const timeDiff = currentTime - lastKeyTime.current;
            lastKeyTime.current = currentTime;

            // If time between keys is too long, it's likely manual typing. Clear buffer.
            if (timeDiff > 50) {
                buffer.current = '';
            }

            // Detect Enter as end of scan
            if (event.key === 'Enter') {
                if (buffer.current.length > 2) {
                    const scannedCode = buffer.current;
                    setLastScan(scannedCode);
                    if (onScan) onScan(scannedCode);
                    buffer.current = '';
                }
                return;
            }

            // Filter out non-character keys (Shift, Ctrl, etc)
            if (event.key.length === 1) {
                buffer.current += event.key;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onScan]);

    return { lastScan };
};
