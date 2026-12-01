/** Join catch-all route params into an R2 key, rejecting path traversal. */
export function objectKeyFromParts(parts: string[] | undefined): string | null {
  if (!parts?.length) return null;
  if (
    parts.some(
      (part) =>
        !part ||
        part === "." ||
        part === ".." ||
        part.includes("/") ||
        part.includes("\\")
    )
  ) {
    return null;
  }
  return parts.join("/");
}

/** Absolute URL stored on the user, served by this app. */
export function buildFileUrl(appUrl: string, key: string): string {
  const base = appUrl.trim().replace(/\/$/, "");
  if (!base) {
    throw new Error("NEXT_PUBLIC_APP_URL is not set");
  }
  const encoded = key.split("/").map(encodeURIComponent).join("/");
  return `${base}/api/files/${encoded}`;
}
