import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/User";
import { getAuthFromRequest, hashPassword } from "@/lib/auth";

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
    console.error("List users error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/users — create user (admin only)
 * Accepts multipart/form-data for photo upload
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

    let photoPath = "";
    if (photoFile && photoFile.size > 0) {
      const bytes = await photoFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const ext = path.extname(photoFile.name) || ".jpg";
      const fileName = `${Date.now()}-${username}${ext}`;
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      await mkdir(uploadDir, { recursive: true });
      await writeFile(path.join(uploadDir, fileName), buffer);
      photoPath = `/uploads/${fileName}`;
    }

    const hashed = await hashPassword(password);
    const user = await User.create({
      fullName,
      username,
      password: hashed,
      phone,
      notes,
      photo: photoPath,
    });

    return NextResponse.json(
      {
        user: {
          id: user._id.toString(),
          fullName: user.fullName,
          username: user.username,
          phone: user.phone,
          photo: user.photo,
          notes: user.notes,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create user error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
