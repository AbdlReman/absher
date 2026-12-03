import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/User";
import { getAuthFromRequest } from "@/lib/auth";
import { toErrorResponse } from "@/lib/server-error";
import { toPublicUser } from "@/lib/user-fields";

/**
 * GET /api/users/me
 * Returns the logged-in mobile user's profile (requires user JWT).
 */
export async function GET(req: NextRequest) {
  const auth = getAuthFromRequest(req);

  if (!auth || auth.role !== "user") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const user = await User.findById(auth.id).select("-password");

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ user: toPublicUser(user) });
  } catch (err) {
    return toErrorResponse("Get me error:", err);
  }
}
