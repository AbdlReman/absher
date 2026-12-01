import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/User";
import { getAuthFromRequest, hashPassword } from "@/lib/auth";
import { uploadImage } from "@/lib/uploads";
import { isDuplicateKeyError, toErrorResponse } from "@/lib/server-error";

/** Require admin JWT for user management */
function requireAdmin(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth || auth.role !== "admin") {
    return null;
  }
  return auth;
}

/**
 * GET /api/users — list all users (admin only)
 */
export async function GET(req: NextRequest) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    return NextResponse.json({ users });
  } catch (err) {
    return toErrorResponse("List users error:", err);
  }
}

/**
 * POST /api/users — create user (admin only)
 * Photo + document images are stored in R2
 */
export async function POST(req: NextRequest) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();

    const formData = await req.formData();
    const fullName = String(formData.get("fullName") || "").trim();
    const username = String(formData.get("username") || "")
      .trim()
      .toLowerCase();
    const password = String(formData.get("password") || "");
    const phone = String(formData.get("phone") || "").trim();
    const notes = String(formData.get("notes") || "").trim();
    const photoFile = formData.get("photo") as File | null;
    const documentFile = formData.get("document") as File | null;

    if (!fullName || !username || !password || !phone) {
      return NextResponse.json(
        { error: "fullName, username, password, and phone are required" },
        { status: 400 }
      );
    }

    const existing = await User.findOne({ username });
    if (existing) {
      return NextResponse.json(
        { error: "Username / ID Number already exists" },
        { status: 409 }
      );
    }

    let photoUrl = "";
    if (photoFile && photoFile.size > 0) {
      photoUrl = await uploadImage(photoFile, "photos");
    }

    let documentUrl = "";
    if (documentFile && documentFile.size > 0) {
      documentUrl = await uploadImage(documentFile, "documents");
    }

    const hashed = await hashPassword(password);
    const user = await User.create({
      fullName,
      username,
      password: hashed,
      phone,
      notes,
      photo: photoUrl,
      document: documentUrl,
    });

    return NextResponse.json(
      {
        user: {
          id: user._id.toString(),
          fullName: user.fullName,
          username: user.username,
          phone: user.phone,
          photo: user.photo,
          document: user.document,
          notes: user.notes,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      return NextResponse.json(
        { error: "Username / ID Number already exists" },
        { status: 409 }
      );
    }
    return toErrorResponse("Create user error:", err);
  }
}
