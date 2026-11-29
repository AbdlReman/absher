import { NextResponse } from "next/server";
import { existsSync } from "fs";
import path from "path";
import { readFile } from "fs/promises";

/**
 * GET /api/apk
 * Serves the mobile APK from public/apk/app-release.apk
 * Place your built Expo APK at: admin/public/apk/app-release.apk
 */
export async function GET() {
  const apkPath = path.join(
    process.cwd(),
    "public",
    "apk",
    "app-release.apk"
  );

  if (!existsSync(apkPath)) {
    return NextResponse.json(
      {
        error:
          "APK not found. Build the Expo app and place app-release.apk in public/apk/",
        downloadUrl: "/apk/app-release.apk",
      },
      { status: 404 }
    );
  }

  const fileBuffer = await readFile(apkPath);

  return new NextResponse(fileBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.android.package-archive",
      "Content-Disposition": 'attachment; filename="absher-app.apk"',
      "Content-Length": String(fileBuffer.length),
    },
  });
}
