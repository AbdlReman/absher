/** True when a stored Cloudinary URL should be opened as a file, not an image. */
export function isPdfUrl(url: string): boolean {
  const path = url.split("?")[0]?.split("#")[0]?.toLowerCase() ?? "";
  return path.endsWith(".pdf") || path.includes("/raw/upload/");
}
