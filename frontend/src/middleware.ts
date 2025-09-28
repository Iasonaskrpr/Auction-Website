import { jwtDecode } from "jwt-decode";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

type JwtPayload = {
    sub: string;
    email: string;
    isVerified?: boolean;
    role?: string;
};

export function middleware(request: NextRequest) {
    const refresh_token = request.cookies.get("refresh_token")?.value;
    const access_token = request.cookies.get("access_token")?.value;
    const { pathname } = request.nextUrl;

    /** Not logged in → redirect to login */
    if (!refresh_token && pathname !== "/" && pathname !== "/home/buyerView" && !pathname.startsWith("/home/buyerView/auction")) {
        return NextResponse.redirect(new URL("/", request.url));
    }

    /** Logged in and trying to access login page → go to home */
    if (refresh_token && pathname === "/") {
        return NextResponse.redirect(new URL("/home", request.url));
    }

    /** Logged in → decode JWT */
    if (refresh_token && access_token) {
        try {
            const payload = jwtDecode<JwtPayload>(access_token);

            if (!payload.isVerified && pathname !== "/pending-user") {
                return NextResponse.redirect(
                    new URL("/pending-user", request.url)
                );
            }

            if (payload.isVerified && pathname === "/pending-user") {
                return NextResponse.redirect(new URL("/home", request.url));
            }

            if (payload.role !== "ADMIN" && pathname.startsWith("/admin")) {
                return NextResponse.redirect(new URL("/home", request.url));
            }

            if (payload.role === "ADMIN" && !pathname.startsWith("/admin")) {
                return NextResponse.redirect(new URL("/admin", request.url));
            }
        } catch {
            /** Bad token → let it fall through */
            return NextResponse.redirect(new URL("/", request.url));
        }
    }

    return NextResponse.next();
}
export const config = {
    matcher: [
        "/",
        "/home",
        "/home/:path*",
        "/pending-user",
        "/admin/:path*",
        "/admin",
    ],
};
