"use client";

import { useParams } from "next/navigation";
import { useDevices } from "@/contexts/DevicesContext";

export default function DevicePage() {
    const { id } = useParams();
    const { devices, loading, error } = useDevices();

    const deviceId = Number(id);
    const device = devices.find((d) => d.id === deviceId);

    if (loading) {
        return (
            <div className="flex min-h-svh w-full flex-col items-center justify-center p-6 md:p-10">
                <p className="text-lg text-gray-500">Loading device...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex min-h-svh w-full flex-col items-center justify-center p-6 md:p-10">
                <p className="text-lg text-rose-600">Error: {error}</p>
            </div>
        );
    }

    if (!device) {
        return (
            <div className="flex min-h-svh w-full flex-col items-center justify-center p-6 md:p-10">
                <h1 className="text-xl font-semibold mb-2">Device not found</h1>
                <p className="text-gray-500">No device with ID {id} exists.</p>
            </div>
        );
    }

    return (
        <div className="flex min-h-svh w-full flex-col items-center justify-center p-6 md:p-10 text-center">
            <h1 className="mb-2 text-2xl font-bold">Device #{device.id}</h1>
            <p className="text-gray-500 mb-6">
                Model: <span className="font-medium">{device.deviceModel}</span>
            </p>

            {device.status === "RETAIL" && (
                <div className="flex flex-col items-center">
                    <h2 className="text-3xl font-bold text-blue-700 mb-2">Welcome to Save-On-Foods</h2>
                    <p className="text-gray-600">This device is currently in retail display mode.</p>
                </div>
            )}

            {device.status === "SCANNER" && (
                <div className="flex flex-col items-center">
                    <h2 className="text-2xl font-semibold text-green-700 mb-4">QR Scanner Mode</h2>
                    <div className="w-72 h-72 border-4 border-green-400 rounded-lg flex items-center justify-center">
                        <p className="text-gray-500">[ Scanner UI goes here ]</p>
                    </div>
                </div>
            )}

            {device.status === "INACTIVE" && (
                <div className="flex flex-col items-center">
                    <h2 className="text-2xl font-semibold text-gray-600 mb-2">Device Inactive</h2>
                    <p className="text-gray-500">This device is currently deactivated by an admin.</p>
                </div>
            )}
        </div>
    );
}
