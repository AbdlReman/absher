import assert from "node:assert/strict";
import { test } from "node:test";
import { buildFileUrl, objectKeyFromParts } from "./file-url.ts";

test("builds a public file URL from NEXT_PUBLIC_APP_URL", () => {
  assert.equal(
    buildFileUrl(
      "https://absher.absher-oficial.workers.dev/",
      "photos/11111111-1111-1111-1111-111111111111.jpg"
    ),
    "https://absher.absher-oficial.workers.dev/api/files/photos/11111111-1111-1111-1111-111111111111.jpg"
  );
});

test("rejects path traversal in file keys", () => {
  assert.equal(objectKeyFromParts(["photos", "..", "secret"]), null);
  assert.equal(objectKeyFromParts(["photos", "ok.jpg"]), "photos/ok.jpg");
  assert.equal(objectKeyFromParts([]), null);
});
