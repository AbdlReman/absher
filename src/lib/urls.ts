/** Public site URL (no trailing slash) */
export function getAppUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL || "https://absher.absher-oficial.workers.dev";
  const withProtocol = raw.startsWith("http") ? raw : `https://${raw}`;
  return withProtocol.replace(/\/$/, "");
}

/**
 * APK download URL.
 * Prefer NEXT_PUBLIC_APK_URL (Cloudinary / external), else site /apk/app-release.apk
 */
export function getApkUrl(): string {
  const custom = process.env.NEXT_PUBLIC_APK_URL?.trim();
  if (custom) return custom;
  return `${getAppUrl()}/apk/app-release.apk`;
}
