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
      <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
      <p className="mt-1 text-slate-500">Overview of your Absher panel</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Users</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">
            {userCount === null ? "—" : userCount}
          </p>
        </div>

        <Link
          href="/dashboard/users/new"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-400"
        >
          <p className="text-sm text-slate-500">Quick action</p>
          <p className="mt-2 text-lg font-medium text-slate-900">Add User →</p>
        </Link>

        <Link
          href="/dashboard/download"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-400"
        >
          <p className="text-sm text-slate-500">Mobile app</p>
          <p className="mt-2 text-lg font-medium text-slate-900">
            Download APK →
          </p>
        </Link>
      </div>
    </div>
  );
}
