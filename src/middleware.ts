import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
    const token = req.cookies.get("jwt")?.value;
    const { pathname } = req.nextUrl;

    console.log("Middleware running on:", pathname);
    console.log("JWT token exists:", !!token);
    console.log("All cookies:", req.cookies.getAll());

    const isAuthRoute = pathname === "/login" || pathname === "/register";
    const isProtectedRoute = pathname.startsWith("/dashboard");

    if (!token && isProtectedRoute) {
        console.log("Redirecting to login - no token");
        return NextResponse.redirect(new URL("/login", req.url));
    }

    if (token && (isAuthRoute || pathname === "/")) {
        console.log("Redirecting to dashboard - has token");
        return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/dashboard/:path*", "/login", "/register", "/"],
};
