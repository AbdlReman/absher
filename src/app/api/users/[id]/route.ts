import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/User";
import { getAuthFromRequest, hashPassword } from "@/lib/auth";
import {
  destroyCloudinaryAsset,
  uploadToCloudinary,
} from "@/lib/cloudinary";
import { isDuplicateKeyError, toErrorResponse } from "@/lib/server-error";
import {
  applyOptionalFields,
  readOptionalFields,
  toPublicUser,
} from "@/lib/user-fields";

function requireAdmin(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth || auth.role !== "admin") return null;
  return auth;
}

type RouteContext = { params: Promise<{ id: string }> };

/**
 * GET /api/users/[id] — get one user (admin only)
 */
export async function GET(req: NextRequest, context: RouteContext) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    await connectDB();
    const user = await User.findById(id).select("-password");
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    return NextResponse.json({ user });
  } catch (err) {
    return toErrorResponse("Get user error:", err);
  }
}

/**
 * PUT /api/users/[id] — update user (admin only)
 * Photo and document files upload to Cloudinary. The stored value is secure_url.
 */
export async function PUT(req: NextRequest, context: RouteContext) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    await connectDB();

    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const formData = await req.formData();
    const fullName = String(formData.get("fullName") || "").trim();
    const username = String(formData.get("username") || "")
      .trim()
      .toLowerCase();
    const password = String(formData.get("password") || "");
    const phone = String(formData.get("phone") || "").trim();
    const notes = String(formData.get("notes") || "").trim();
    const optional = readOptionalFields(formData);
    const photoFile = formData.get("photo") as File | null;
    const documentFile = formData.get("document") as File | null;
    const document2File = formData.get("document2") as File | null;

    if (fullName) user.fullName = fullName;
    if (phone) user.phone = phone;
    user.notes = notes;
    applyOptionalFields(user, optional);

    if (username && username !== user.username) {
      const taken = await User.findOne({ username });
      if (taken) {
        return NextResponse.json(
          { error: "Username / ID Number already exists" },
          { status: 409 }
        );
      }
      user.username = username;
    }

    if (password) {
      user.password = await hashPassword(password);
    }

    if (photoFile && photoFile.size > 0) {
      const uploaded = await uploadToCloudinary(photoFile, "absher/photos", "photo");
      const previousId = user.photoPublicId;
      user.photo = uploaded.secureUrl;
      user.photoPublicId = uploaded.publicId;
      if (previousId && previousId !== uploaded.publicId) {
        await destroyCloudinaryAsset(previousId, "image");
      }
    }

    if (documentFile && documentFile.size > 0) {
      const uploaded = await uploadToCloudinary(
        documentFile,
        "absher/documents",
        "document"
      );
      const previousId = user.documentPublicId;
      const previousType = user.documentResourceType || "image";
      user.document = uploaded.secureUrl;
      user.documentPublicId = uploaded.publicId;
      user.documentResourceType = uploaded.resourceType;
      if (previousId && previousId !== uploaded.publicId) {
        await destroyCloudinaryAsset(previousId, previousType);
      }
    }

    if (document2File && document2File.size > 0) {
      const uploaded = await uploadToCloudinary(
        document2File,
        "absher/documents",
        "document"
      );
      const previousId = user.document2PublicId;
      const previousType = user.document2ResourceType || "image";
      user.document2 = uploaded.secureUrl;
      user.document2PublicId = uploaded.publicId;
      user.document2ResourceType = uploaded.resourceType;
      if (previousId && previousId !== uploaded.publicId) {
        await destroyCloudinaryAsset(previousId, previousType);
      }
    }

    await user.save();

    return NextResponse.json({ user: toPublicUser(user) });
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      return NextResponse.json(
        { error: "Username / ID Number already exists" },
        { status: 409 }
      );
    }
    return toErrorResponse("Update user error:", err);
  }
}

/**
 * DELETE /api/users/[id] — delete user (admin only)
 */
export async function DELETE(req: NextRequest, context: RouteContext) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    await connectDB();
    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.photoPublicId) {
      await destroyCloudinaryAsset(user.photoPublicId, "image");
    }
    if (user.document2PublicId) {
      await destroyCloudinaryAsset(
        user.document2PublicId,
        user.document2ResourceType || "image"
      );
    }
    if (user.documentPublicId) {
      await destroyCloudinaryAsset(
        user.documentPublicId,
        user.documentResourceType || "image"
      );
    }

    await user.deleteOne();
    return NextResponse.json({ message: "User deleted" });
  } catch (err) {
    return toErrorResponse("Delete user error:", err);
  }
}
