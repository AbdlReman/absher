import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/User";
import { getAuthFromRequest, hashPassword } from "@/lib/auth";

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
    console.error("Get user error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/users/[id] — update user (admin only)
 * Accepts multipart/form-data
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
    const photoFile = formData.get("photo") as File | null;

    if (fullName) user.fullName = fullName;
    if (phone) user.phone = phone;
    user.notes = notes;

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
      const bytes = await photoFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const ext = path.extname(photoFile.name) || ".jpg";
      const fileName = `${Date.now()}-${user.username}${ext}`;
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      await mkdir(uploadDir, { recursive: true });
      await writeFile(path.join(uploadDir, fileName), buffer);
      user.photo = `/uploads/${fileName}`;
    }

    await user.save();

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        fullName: user.fullName,
        username: user.username,
        phone: user.phone,
        photo: user.photo,
        notes: user.notes,
      },
    });
  } catch (err) {
    console.error("Update user error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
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
    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "User deleted" });
  } catch (err) {
    console.error("Delete user error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
