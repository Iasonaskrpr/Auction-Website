import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("refresh_token")?.value;
  const { pathname } = request.nextUrl;

  // If the user is logged in, redirect from / (auth page) → /home
  if (token && pathname === "/") {
    return NextResponse.redirect(new URL("/home", request.url));
  }

  // If the user is NOT logged in, block access to /home
  if (!token && (pathname === "/home" || pathname.startsWith("/home/"))) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

// Only run middleware on / and /home
export const config = {
  matcher: ["/", "/home", "/home/:path*"],
};
