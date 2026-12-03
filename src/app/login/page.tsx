"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { getToken, setToken } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (getToken()) {
      router.replace("/dashboard");
    }
  }, [router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }

      if (data.role !== "admin") {
        setError("This portal is for admins only");
        return;
      }

      setToken(data.token);
      router.push("/dashboard");
    } catch {
      setError("Unable to reach server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-absher-bg px-4">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-absher-muted to-transparent" />

      <div className="relative w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white p-2 shadow-sm ring-1 ring-absher/15">
              <Image
                src="/absher-logo.jpg"
                alt="Absher"
                width={56}
                height={56}
                className="h-12 w-12 object-contain"
                priority
              />
            </div>
            <div className="flex h-16 w-16 items-center justify-center rounded-full border-[3px] border-absher bg-white text-2xl shadow-sm">
              🌴
            </div>
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            Absher Admin
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            E-Services management portal
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="admin-card space-y-4 p-7"
        >
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-gray-700">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="admin-input"
              placeholder="admin@absher.local"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-gray-700">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="admin-input"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="admin-btn-primary w-full py-3 text-base tracking-wide"
          >
            {loading ? "Signing in..." : "LOG IN"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-gray-400">
          All rights are reserved by the Ministry of Interior
        </p>
      </div>
    </div>
  );
}
