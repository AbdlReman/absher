import { v2 as cloudinary } from "cloudinary";

/**
 * Configure Cloudinary from environment variables.
 * Used for user photo + document image uploads.
 */
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload a File (from FormData) to Cloudinary and return the secure URL.
 */
export async function uploadToCloudinary(
  file: File,
  folder: string = "absher"
): Promise<string> {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const base64 = `data:${file.type || "image/jpeg"};base64,${buffer.toString("base64")}`;

  const result = await cloudinary.uploader.upload(base64, {
    folder,
    resource_type: "image",
  });

  return result.secure_url;
}
