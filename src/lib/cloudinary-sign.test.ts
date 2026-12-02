import assert from "node:assert/strict";
import { test } from "node:test";
import { signCloudinaryParams } from "./cloudinary-sign.ts";

// Vectors from https://cloudinary.com/documentation/authentication_signatures
const SECRET = "abcd";

test("signs a timestamp-only upload with SHA-1", async () => {
  const signature = await signCloudinaryParams(
    { timestamp: "1315060510" },
    SECRET
  );
  assert.equal(signature, "a21ad0f63beb4de2e5575204b79ab90bffb02c10");
});

test("sorts extra parameters before hashing", async () => {
  const signature = await signCloudinaryParams(
    {
      timestamp: "1315060510",
      public_id: "sample_image",
      eager: "w_400,h_300,c_pad|w_260,h_200,c_crop",
    },
    SECRET
  );
  assert.equal(signature, "bfd09f95f331f558cbd1320e67aa8d488770583e");
});
