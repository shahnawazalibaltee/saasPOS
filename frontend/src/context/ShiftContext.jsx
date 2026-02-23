import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authFetch } from '../utils/api';

const ShiftContext = createContext();

const SHIFT_KEY = 'pos_current_shift';

export const ShiftProvider = ({ children }) => {
    // Restore shift from localStorage immediately so the modal doesn't flash on reload
    const [currentShift, setCurrentShiftState] = useState(() => {
        try { return JSON.parse(localStorage.getItem(SHIFT_KEY)); } catch { return null; }
    });
    const [shiftStats, setShiftStats] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const setCurrentShift = (shift) => {
        setCurrentShiftState(shift);
        if (shift) {
            localStorage.setItem(SHIFT_KEY, JSON.stringify(shift));
        } else {
            localStorage.removeItem(SHIFT_KEY);
        }
    };

    const refreshShiftStatus = useCallback(async () => {
        try {
            const res = await authFetch('/api/pos/shifts/current');
            if (res.ok) {
                const data = await res.json();
                setCurrentShift(data.shift);
                setShiftStats(data.stats);
            } else {
                // Only clear if 404 (genuinely no shift) — keep cached shift on auth/other errors
                if (res.status === 404) {
                    setCurrentShift(null);
                    setShiftStats(null);
                }
            }
        } catch (error) {
            console.error('Failed to fetch shift:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        refreshShiftStatus();
    }, [refreshShiftStatus]);

    const openShift = async (registerId, openingCash, notes) => {
        const res = await authFetch('/api/pos/shifts/open', {
            method: 'POST',
            body: JSON.stringify({ register_id: registerId, opening_cash: openingCash, notes })
        });
        if (res.ok) {
            const shiftData = await res.json();
            // Immediately set currentShift so the modal closes right away
            setCurrentShift(shiftData);
            // Refresh in background to get full stats (don't block on it)
            refreshShiftStatus().catch(() => { });
            return { success: true };
        }
        const error = await res.json();
        return { success: false, message: error.message };
    };

    const closeShift = async (closingData) => {
        const res = await authFetch('/api/pos/shifts/close', {
            method: 'POST',
            body: JSON.stringify(closingData)
        });
        if (res.ok) {
            setCurrentShift(null);
            setShiftStats(null);
            return { success: true };
        }
        return { success: false };
    };

    const recordCashTransaction = async (data) => {
        const res = await authFetch('/api/pos/cash-transactions', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        if (res.ok) {
            await refreshShiftStatus();
            return { success: true };
        }
        const error = await res.json();
        return { success: false, message: error.message };
    };

    return (
        <ShiftContext.Provider value={{
            currentShift,
            shiftStats,
            isLoading,
            openShift,
            closeShift,
            recordCashTransaction,
            refreshShiftStatus
        }}>
            {children}
        </ShiftContext.Provider>
    );
};

export const useShift = () => useContext(ShiftContext);
