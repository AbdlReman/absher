/**
 * Cloudinary authentication signature.
 * Sorted `key=value` pairs joined by `&`, then the API secret appended with no
 * separator, then SHA-1 hex. `file`, `api_key`, `cloud_name`, and `resource_type`
 * are never part of the string.
 * https://cloudinary.com/documentation/authentication_signatures
 */
export async function signCloudinaryParams(
  params: Record<string, string>,
  apiSecret: string
): Promise<string> {
  const serialized = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  const digest = await crypto.subtle.digest(
    "SHA-1",
    new TextEncoder().encode(serialized + apiSecret)
  );

  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}
