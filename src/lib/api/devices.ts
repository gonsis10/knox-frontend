import { api } from "./api";

export type DeviceStatus = "RETAIL" | "SCANNER" | "INACTIVE";

export type Device = {
    id: number;
    deviceId: string;
    deviceModel: string;
    status: DeviceStatus;
};

export type RegisterDeviceRequest = {
    deviceId: string;
    deviceModel: string;
};

export const DevicesApi = {
    list: () => api<Device[]>("/api/v1/devices"),
    get: (id: number) => api<Device>(`/api/v1/devices/${id}`),
    create: (req: RegisterDeviceRequest) => api<Device>("/api/v1/devices", { method: "POST", body: JSON.stringify(req) }),

    setRetail: (id: number) => api<Device>(`/api/v1/devices/${id}/retail`, { method: "PATCH" }),
    setScanner: (id: number) => api<Device>(`/api/v1/devices/${id}/scanner`, { method: "PATCH" }),
    setInactive: (id: number) => api<Device>(`/api/v1/devices/${id}/inactive`, { method: "PATCH" }),

    remove: (id: number) => api<void>(`/api/v1/devices/${id}`, { method: "DELETE" }),
};
