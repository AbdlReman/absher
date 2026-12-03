"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { isPdfUrl } from "@/lib/media-url";

type UserRow = {
  _id: string;
  fullName: string;
  username: string;
  phone: string;
  photo?: string;
  document?: string;
  notes?: string;
  nationality?: string;
};

export default function UsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch("/api/users");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to load users");
        return;
      }
      setUsers(data.users || []);
    } catch {
      setError("Unable to reach server");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete user "${name}"?`)) return;

    const res = await apiFetch(`/api/users/${id}`, { method: "DELETE" });
    if (res.ok) {
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } else {
      const data = await res.json();
      alert(data.error || "Delete failed");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Users</h1>
          <p className="mt-1 text-gray-500">Manage mobile app users</p>
        </div>
        <Link href="/dashboard/users/new" className="admin-btn-primary">
          Add User
        </Link>
      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="admin-card mt-6 overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-gray-100 bg-absher-muted/60 text-absher">
            <tr>
              <th className="px-4 py-3.5 font-semibold">Photo</th>
              <th className="px-4 py-3.5 font-semibold">Document</th>
              <th className="px-4 py-3.5 font-semibold">Full Name</th>
              <th className="px-4 py-3.5 font-semibold">ID Number</th>
              <th className="px-4 py-3.5 font-semibold">Phone</th>
              <th className="px-4 py-3.5 font-semibold">Nationality</th>
              <th className="px-4 py-3.5 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-gray-400">
                  Loading...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-gray-400">
                  No users yet. Add your first user.
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr
                  key={user._id}
                  className="border-b border-gray-50 last:border-0 hover:bg-absher-muted/30"
                >
                  <td className="px-4 py-3">
                    {user.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.photo}
                        alt={user.fullName}
                        className="h-10 w-10 rounded-xl object-cover ring-2 ring-absher-muted"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-absher-muted text-xs font-semibold text-absher">
                        N/A
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {user.document ? (
                      isPdfUrl(user.document) ? (
                        <a
                          href={user.document}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm font-medium text-absher underline"
                        >
                          PDF
                        </a>
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.document}
                          alt="Document"
                          className="h-10 w-14 rounded-lg object-cover"
                        />
                      )
                    ) : (
                      <span className="text-xs text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-semibold text-gray-900">
                    {user.fullName}
                  </td>
                  <td className="px-4 py-3 font-medium text-absher">
                    {user.username}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{user.phone}</td>
                  <td className="px-4 py-3 text-gray-500">
                    {user.nationality || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Link
                        href={`/dashboard/users/${user._id}/edit`}
                        className="rounded-lg border border-absher/25 bg-absher-muted px-2.5 py-1 text-xs font-semibold text-absher hover:bg-absher hover:text-white"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(user._id, user.fullName)}
                        className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
