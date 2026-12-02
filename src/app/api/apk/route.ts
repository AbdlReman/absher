import { NextResponse } from "next/server";
import { getApkUrl } from "@/lib/urls";

/**
 * GET /api/apk
 * Redirects to the APK download URL.
 * Works on Cloudflare Workers (no filesystem read).
 *
 * Set NEXT_PUBLIC_APK_URL for an external APK (e.g. Cloudinary raw upload),
 * otherwise uses /apk/app-release.apk on this site.
 */
export async function GET() {
  const apkUrl = getApkUrl();

  return NextResponse.redirect(apkUrl, {
    status: 302,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
