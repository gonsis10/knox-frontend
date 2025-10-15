const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
        ...init,
        headers: {
            "Content-Type": "application/json",
            ...(init.headers || {}),
        },
        credentials: "include",
    });

    if (res.status === 204) return undefined as T;

    const text = await res.text();
    let body: any = null;
    try {
        body = text ? JSON.parse(text) : null;
    } catch {
        body = text;
    }

    if (!res.ok) {
        const message = body?.message || body?.error || text || `Request failed: ${res.status}`;
        const err = new Error(message) as Error & { status?: number; data?: unknown };
        err.status = res.status;
        err.data = body;
        throw err;
    }

    return body as T;
}
