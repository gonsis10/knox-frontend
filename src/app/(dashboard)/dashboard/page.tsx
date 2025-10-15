"use client";

import { QrCode, Activity, Power, PowerOff, LogOut, Plus } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { logout } from "@/lib/api";
import { useRouter } from "next/navigation";
import { DevicesTable } from "@/components/DevicesTable";
import { useDevices } from "@/contexts/DevicesContext";

export default function DashboardPage() {
    const router = useRouter();
    const { stats, createDevice } = useDevices();

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [deviceId, setDeviceId] = useState("");
    const [deviceModel, setDeviceModel] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const username = "Admin";
    const qrCodeUrl = "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=http://localhost:3000/register-device";

    const handleLogout = async () => {
        try {
            await logout();
            router.push("/login");
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    const handleCreateDevice = async () => {
        if (!deviceId.trim() || !deviceModel.trim()) {
            alert("Please fill in all fields");
            return;
        }

        setIsLoading(true);
        try {
            await createDevice(deviceId.trim(), deviceModel.trim());
            setIsDialogOpen(false);
            setDeviceId("");
            setDeviceModel("");
        } catch (error: any) {
            alert(error.message || "Failed to create device");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-1 flex-col gap-4 p-4">
            {/* Header with Logout and Add Device buttons */}
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Dashboard</h1>
                <div className="flex gap-2">
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button className="gap-2">
                                <Plus className="w-4 h-4" />
                                Add Device
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Register New Device</DialogTitle>
                                <DialogDescription>Add a new device to your dashboard. Fill in the details below.</DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="deviceId">Device ID</Label>
                                    <Input id="deviceId" placeholder="e.g., DEVICE-001" value={deviceId} onChange={(e) => setDeviceId(e.target.value)} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="model">Device Model</Label>
                                    <Input id="model" placeholder="e.g., Samsung Galaxy S23" value={deviceModel} onChange={(e) => setDeviceModel(e.target.value)} />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setIsDialogOpen(false)} disabled={isLoading}>
                                    Cancel
                                </Button>
                                <Button onClick={handleCreateDevice} disabled={isLoading}>
                                    {isLoading ? "Creating..." : "Create Device"}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>

                    <Button variant="outline" className="gap-2" onClick={handleLogout}>
                        <LogOut className="w-4 h-4" />
                        Logout
                    </Button>
                </div>
            </div>

            {/* Top Section: QR Code + Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Left Column: QR Code */}
                <div className="rounded-lg border bg-white p-4 flex flex-col items-center justify-center">
                    <div className="mb-4">
                        <QrCode className="w-8 h-8 text-gray-600 mb-2 mx-auto" />
                        <h2 className="text-lg font-semibold text-center">Register Device</h2>
                        <p className="text-sm text-gray-500 text-center mt-1">Scan to add a new device</p>
                    </div>

                    <div className="bg-white p-4 rounded-lg border-2 border-gray-200">
                        <img src={qrCodeUrl} alt="QR Code for device registration" className="w-48 h-48" />
                    </div>

                    <p className="text-xs text-gray-400 mt-4 text-center">Users can scan this code to register their device</p>
                </div>

                {/* Right Column: Admin Stats */}
                <div className="rounded-lg border bg-white p-4">
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-gray-800">Hi, {username}!</h2>
                        <p className="text-sm text-gray-500 mt-1">Here's your device overview</p>
                    </div>

                    <div className="space-y-4">
                        {/* Active Devices Card */}
                        <div className="flex items-center gap-4 p-4 bg-green-50 rounded-lg border border-green-200">
                            <div className="p-3 bg-green-100 rounded-full">
                                <Power className="w-6 h-6 text-green-600" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-600">Active Devices</p>
                                <p className="text-3xl font-bold text-green-600">{stats.retail + stats.scanner}</p>
                            </div>
                        </div>

                        {/* Inactive Devices Card */}
                        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                            <div className="p-3 bg-gray-100 rounded-full">
                                <PowerOff className="w-6 h-6 text-gray-600" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-600">Inactive Devices</p>
                                <p className="text-3xl font-bold text-gray-600">{stats.inactive}</p>
                            </div>
                        </div>

                        {/* Total Devices Card */}
                        <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <div className="p-3 bg-blue-100 rounded-full">
                                <Activity className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-600">Total Devices</p>
                                <p className="text-3xl font-bold text-blue-600">{stats.total}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Devices Table Section */}
            <div className="bg-white rounded-lg border p-4">
                <DevicesTable />
            </div>
        </div>
    );
}
