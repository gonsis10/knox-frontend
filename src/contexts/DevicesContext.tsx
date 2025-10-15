"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { Device, DevicesApi } from "@/lib/api";

interface DevicesContextType {
    devices: Device[];
    loading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
    setRetail: (id: number) => Promise<void>;
    setScanner: (id: number) => Promise<void>;
    setInactive: (id: number) => Promise<void>;
    deleteDevice: (id: number) => Promise<void>;
    createDevice: (deviceId: string, model: string) => Promise<void>;
    stats: {
        retail: number;
        scanner: number;
        inactive: number;
        total: number;
    };
}

const DevicesContext = createContext<DevicesContextType | undefined>(undefined);

export function DevicesProvider({ children }: { children: React.ReactNode }) {
    const [devices, setDevices] = useState<Device[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refresh = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await DevicesApi.list();
            setDevices(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
            console.error("Error fetching devices:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    const setRetail = useCallback(
        async (id: number) => {
            try {
                await DevicesApi.setRetail(id);
                await refresh();
            } catch (error) {
                console.error("Failed to set device to RETAIL:", error);
                throw error;
            }
        },
        [refresh]
    );

    const setScanner = useCallback(
        async (id: number) => {
            try {
                await DevicesApi.setScanner(id);
                await refresh();
            } catch (error) {
                console.error("Failed to set device to SCANNER:", error);
                throw error;
            }
        },
        [refresh]
    );

    const setInactive = useCallback(
        async (id: number) => {
            try {
                await DevicesApi.setInactive(id);
                await refresh();
            } catch (error) {
                console.error("Failed to set device to INACTIVE:", error);
                throw error;
            }
        },
        [refresh]
    );

    const deleteDevice = useCallback(
        async (id: number) => {
            try {
                await DevicesApi.remove(id);
                await refresh();
            } catch (error) {
                console.error("Failed to delete device:", error);
                throw error;
            }
        },
        [refresh]
    );

    const createDevice = useCallback(
        async (deviceId: string, deviceModel: string) => {
            try {
                await DevicesApi.create({ deviceId, deviceModel });
                await refresh();
            } catch (error) {
                console.error("Failed to create device:", error);
                throw error;
            }
        },
        [refresh]
    );

    const stats = React.useMemo(() => {
        const retail = devices.filter((d) => d.status === "RETAIL").length;
        const scanner = devices.filter((d) => d.status === "SCANNER").length;
        const inactive = devices.filter((d) => d.status === "INACTIVE").length;
        return { retail, scanner, inactive, total: devices.length };
    }, [devices]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    const value: DevicesContextType = {
        devices,
        loading,
        error,
        refresh,
        setRetail,
        setScanner,
        setInactive,
        deleteDevice,
        createDevice,
        stats,
    };

    return <DevicesContext.Provider value={value}>{children}</DevicesContext.Provider>;
}

export function useDevices() {
    const context = useContext(DevicesContext);
    if (context === undefined) {
        throw new Error("useDevices must be used within a DevicesProvider");
    }
    return context;
}
