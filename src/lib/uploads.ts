import { getCloudflareContext } from "@opennextjs/cloudflare";
import { buildFileUrl } from "./file-url";
import { ClientSafeError } from "./server-error";

const MAX_BYTES = 10 * 1024 * 1024;

type UploadBucket = {
  put(
    key: string,
    value: ArrayBuffer,
    options?: { httpMetadata?: { contentType?: string } }
  ): Promise<unknown>;
  get(key: string): Promise<StoredObject | null>;
};

type StoredObject = {
  body: ReadableStream;
  httpEtag: string;
  writeHttpMetadata(headers: Headers): void;
};

declare global {
  interface CloudflareEnv {
    UPLOADS?: UploadBucket;
    NEXT_PUBLIC_APP_URL?: string;
  }
}

const EXTENSION_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/heic": "heic",
  "image/heif": "heif",
  "image/bmp": "bmp",
};

/**
 * Store an image in the UPLOADS R2 bucket and return its app URL.
 * Credentials are the Worker binding, read when the request runs.
 */
export async function uploadImage(file: File, folder: string): Promise<string> {
  if (!/^[a-z0-9_-]+$/.test(folder)) {
    throw new Error("Invalid upload folder");
  }
  if (file.type && !file.type.startsWith("image/")) {
    throw new ClientSafeError("Only image uploads are supported");
  }
  if (file.size > MAX_BYTES) {
    throw new ClientSafeError("Image must be 10 MB or smaller");
  }

  const { env } = getCloudflareContext();
  const bucket = env.UPLOADS;
  if (!bucket) {
    throw new Error("R2 binding UPLOADS is not configured");
  }

  const extension = EXTENSION_BY_TYPE[file.type] || "img";
  const key = `${folder}/${crypto.randomUUID()}.${extension}`;

  try {
    await bucket.put(key, await file.arrayBuffer(), {
      httpMetadata: { contentType: file.type || "application/octet-stream" },
    });
  } catch (err) {
    throw new ClientSafeError("Image upload failed", 502, { cause: err });
  }

  const appUrl = env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_APP_URL || "";
  return buildFileUrl(appUrl, key);
}

export type { StoredObject, UploadBucket };
