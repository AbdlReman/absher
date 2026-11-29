import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { NextRequest } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret";

export type TokenPayload = {
  id: string;
  role: "admin" | "user";
  username?: string;
  email?: string;
};

/** Sign a JWT for admin or mobile user */
export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

/** Verify and decode a JWT */
export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch {
    return null;
  }
}

/** Hash a plain-text password with bcrypt */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

/** Compare plain-text password with a bcrypt hash */
export async function comparePassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Extract Bearer token from Authorization header and verify it.
 * Returns payload or null if missing/invalid.
 */
export function getAuthFromRequest(req: NextRequest): TokenPayload | null {
  const header = req.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) return null;
  return verifyToken(header.slice(7));
}

/** Check credentials against ADMIN_EMAIL / ADMIN_PASSWORD from env */
export function isAdminCredentials(email: string, password: string): boolean {
  const adminEmail = process.env.ADMIN_EMAIL || "";
  const adminPassword = process.env.ADMIN_PASSWORD || "";
  return (
    email.toLowerCase() === adminEmail.toLowerCase() &&
    password === adminPassword
  );
}
