import { getCloudflareContext } from "@opennextjs/cloudflare";
import { signCloudinaryParams } from "./cloudinary-sign";
import { ClientSafeError } from "./server-error";

/** Resource type used by the Upload API path and the destroy endpoint. */
export type CloudinaryResourceType = "image" | "raw" | "auto";

export type CloudinaryUpload = {
  secureUrl: string;
  publicId: string;
  resourceType: CloudinaryResourceType;
};

type CloudinaryCredentials = {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
};

declare global {
  interface CloudflareEnv {
    CLOUDINARY_CLOUD_NAME?: string;
    CLOUDINARY_API_KEY?: string;
    CLOUDINARY_API_SECRET?: string;
  }
}

/**
 * Read credentials when the request runs.
 * Worker bindings win; `process.env` covers local Next.js.
 */
function readCloudinaryCredentials(): CloudinaryCredentials {
  let bound: CloudflareEnv = {};
  try {
    bound = getCloudflareContext().env;
  } catch {
    bound = {};
  }

  const cloudName =
    bound.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = bound.CLOUDINARY_API_KEY || process.env.CLOUDINARY_API_KEY;
  const apiSecret =
    bound.CLOUDINARY_API_SECRET || process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }

  return { cloudName, apiKey, apiSecret };
}

function uploadEndpoint(file: File): CloudinaryResourceType {
  if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
    return "raw";
  }
  if (!file.type || file.type.startsWith("image/")) {
    return "image";
  }
  return "auto";
}

/**
 * Upload a photo or document with the Cloudinary REST API.
 * The Node SDK is not used; Workers cannot load its `fs` and `https` code.
 */
export async function uploadToCloudinary(
  file: File,
  folder: string,
  kind: "photo" | "document" = "photo"
): Promise<CloudinaryUpload> {
  const requestedType = uploadEndpoint(file);
  if (kind === "photo" && requestedType !== "image") {
    throw new ClientSafeError("Photo must be an image");
  }
  if (requestedType === "auto") {
    throw new ClientSafeError("Only images and PDF documents are supported");
  }

  const { cloudName, apiKey, apiSecret } = readCloudinaryCredentials();
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature = await signCloudinaryParams({ folder, timestamp }, apiSecret);

  const body = new FormData();
  body.append("file", file);
  body.append("api_key", apiKey);
  body.append("timestamp", timestamp);
  body.append("signature", signature);
  body.append("folder", folder);

  let response: Response;
  try {
    response = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${requestedType}/upload`,
      { method: "POST", body }
    );
  } catch (err) {
    console.error("Cloudinary upload failed: network error");
    throw new ClientSafeError("Upload failed", 502, { cause: err });
  }

  const payload = (await response.json().catch(() => null)) as {
    secure_url?: string;
    public_id?: string;
    resource_type?: string;
    error?: { message?: string };
  } | null;

  if (!response.ok || !payload?.secure_url || !payload.public_id) {
    const detail =
      payload?.error?.message || `Cloudinary upload failed (${response.status})`;
    console.error(`Cloudinary upload failed: ${detail}`);
    throw new ClientSafeError("Upload failed", response.status >= 500 ? 502 : 400, {
      cause: new Error(detail),
    });
  }

  const returnedType = payload.resource_type;
  const resourceType: CloudinaryResourceType =
    returnedType === "raw" || returnedType === "image" || returnedType === "auto"
      ? returnedType
      : requestedType;

  return {
    secureUrl: payload.secure_url,
    publicId: payload.public_id,
    resourceType,
  };
}

/**
 * Delete a Cloudinary asset. The error log is Cloudinary's message only.
 * Returns false when the request fails so the caller can still finish its own work.
 */
export async function destroyCloudinaryAsset(
  publicId: string,
  resourceType: string
): Promise<boolean> {
  if (!publicId) return true;

  const endpoint: CloudinaryResourceType =
    resourceType === "raw" || resourceType === "auto" ? resourceType : "image";

  try {
    const { cloudName, apiKey, apiSecret } = readCloudinaryCredentials();
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const signature = await signCloudinaryParams(
      { public_id: publicId, timestamp },
      apiSecret
    );

    const body = new FormData();
    body.append("public_id", publicId);
    body.append("api_key", apiKey);
    body.append("timestamp", timestamp);
    body.append("signature", signature);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${endpoint}/destroy`,
      { method: "POST", body }
    );
    const payload = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;

    if (!response.ok) {
      const detail =
        payload?.error?.message || `Cloudinary destroy failed (${response.status})`;
      console.error(`Cloudinary destroy failed: ${detail}`);
      return false;
    }

    return true;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`Cloudinary destroy failed: ${message}`);
    return false;
  }
}
