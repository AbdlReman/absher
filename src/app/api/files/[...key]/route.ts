import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { toErrorResponse } from "@/lib/server-error";
import { objectKeyFromParts } from "@/lib/file-url";

type RouteContext = { params: Promise<{ key: string[] }> };

/**
 * GET /api/files/[...key]
 * Serves a photo or document stored in the UPLOADS R2 bucket.
 * Keys are random, and the dashboard loads these URLs from <img> tags,
 * so the response is not behind the admin bearer token.
 */
export async function GET(_req: Request, context: RouteContext) {
  try {
    const { key } = await context.params;
    const objectKey = objectKeyFromParts(key);
    if (!objectKey) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const { env } = getCloudflareContext();
    if (!env.UPLOADS) {
      throw new Error("R2 binding UPLOADS is not configured");
    }

    const object = await env.UPLOADS.get(objectKey);
    if (!object) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("etag", object.httpEtag);
    headers.set("cache-control", "private, max-age=3600");
    headers.set("x-content-type-options", "nosniff");

    return new NextResponse(object.body, { status: 200, headers });
  } catch (err) {
    return toErrorResponse("Get file error:", err);
  }
}
