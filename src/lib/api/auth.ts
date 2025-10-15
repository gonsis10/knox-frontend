import { api } from "./api";

export type AuthenticationRequest = { username: string; password: string };
export type AuthenticationResponse = { message: string };

export async function login(req: AuthenticationRequest) {
    const data = await api<AuthenticationResponse>("/api/v1/auth/authenticate", {
        method: "POST",
        body: JSON.stringify(req),
    });
    return data;
}

export async function register(req: AuthenticationRequest) {
    const data = await api<AuthenticationResponse>("/api/v1/auth/register", {
        method: "POST",
        body: JSON.stringify(req),
    });
    return data;
}

export async function logout() {
    await api("/api/v1/auth/logout", {
        method: "POST",
    });
}
