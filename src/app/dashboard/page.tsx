"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

export default function DashboardPage() {
  const [userCount, setUserCount] = useState<number | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await apiFetch("/api/users");
        if (res.ok) {
          const data = await res.json();
          setUserCount(data.users?.length ?? 0);
        }
      } catch {
        setUserCount(0);
      }
    }
    load();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-gray-900">Dashboard</h1>
      <p className="mt-1 text-gray-500">Overview of your Absher panel</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="admin-card relative overflow-hidden p-6">
          <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-absher-muted" />
          <p className="relative text-sm font-medium text-gray-500">
            Total Users
          </p>
          <p className="relative mt-2 text-4xl font-extrabold text-absher">
            {userCount === null ? "—" : userCount}
          </p>
          <p className="relative mt-2 text-xs text-gray-400">
            Mobile app accounts
          </p>
        </div>

        <Link
          href="/dashboard/users"
          className="admin-card p-6 transition hover:border-absher/40 hover:shadow-md"
        >
          <p className="text-sm font-medium text-gray-500">Manage</p>
          <p className="mt-2 text-lg font-bold text-gray-900">Users list →</p>
          <p className="mt-2 text-xs text-gray-400">
            Edit profiles & Resident ID fields
          </p>
        </Link>

        <Link
          href="/dashboard/users/new"
          className="admin-card border-absher/20 bg-absher p-6 text-white transition hover:bg-absher-dark"
        >
          <p className="text-sm font-medium text-white/80">Quick action</p>
          <p className="mt-2 text-lg font-bold">Add User →</p>
          <p className="mt-2 text-xs text-white/70">
            Create a new mobile login
          </p>
        </Link>
      </div>

      <div className="admin-card mt-6 p-5">
        <h2 className="text-sm font-bold text-gray-900">Absher branding</h2>
        <p className="mt-1 text-sm text-gray-500">
          Mobile app uses the same green theme (#006C35). Optional Resident ID
          fields appear on the digital ID card after login + OTP.
        </p>
      </div>
    </div>
  );
}
