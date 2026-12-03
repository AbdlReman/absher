import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/User";
import {
  comparePassword,
  isAdminCredentials,
  signToken,
} from "@/lib/auth";
import { toErrorResponse } from "@/lib/server-error";

/**
 * POST /api/auth/login
 * Supports:
 * - Admin: { email, password } matched against env ADMIN_EMAIL / ADMIN_PASSWORD
 * - Mobile user: { username, password } matched against MongoDB users
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = (body.email || "").trim();
    const username = (body.username || "").trim().toLowerCase();
    const password = body.password || "";

    if (!password) {
      return NextResponse.json(
        { error: "Password is required" },
        { status: 400 }
      );
    }

    // --- Admin login (credentials from environment) ---
    if (email && isAdminCredentials(email, password)) {
      const token = signToken({
        id: "admin",
        role: "admin",
        email: email.toLowerCase(),
      });

      return NextResponse.json({
        token,
        role: "admin",
        user: { email: email.toLowerCase(), role: "admin" },
      });
    }

    // --- Mobile / regular user login ---
    if (!username && !email) {
      return NextResponse.json(
        { error: "Email or username is required" },
        { status: 400 }
      );
    }

    await connectDB();

    // Allow login with username / ID Number (case-insensitive)
    const lookup = username || email.toLowerCase();
    const user = await User.findOne({
      username: { $regex: `^${lookup.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i" },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid username or password" },
        { status: 401 }
      );
    }

    const valid = await comparePassword(password, user.password);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid username or password" },
        { status: 401 }
      );
    }

    const token = signToken({
      id: user._id.toString(),
      role: "user",
      username: user.username,
    });

    return NextResponse.json({
      token,
      role: "user",
      user: {
        id: user._id.toString(),
        fullName: user.fullName,
        username: user.username,
        phone: user.phone,
        photo: user.photo,
        photoPublicId: user.photoPublicId,
        document: user.document,
        documentPublicId: user.documentPublicId,
        documentResourceType: user.documentResourceType,
        notes: user.notes,
        role: "user",
      },
    });
  } catch (err) {
    return toErrorResponse("Login error:", err);
  }
}
