import { NextRequest, NextResponse } from "next/server";

/**
 * Add CORS headers so the Expo mobile app can call the API.
 */
export function middleware(req: NextRequest) {
  // Handle preflight
  if (req.method === "OPTIONS") {
    return new NextResponse(null, {
      status: 204,
      headers: corsHeaders(),
    });
  }

  const res = NextResponse.next();
  const headers = corsHeaders();
  headers.forEach((value, key) => res.headers.set(key, value));
  return res;
}

function corsHeaders() {
  return new Headers({
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  });
}

export const config = {
  matcher: "/api/:path*",
};
