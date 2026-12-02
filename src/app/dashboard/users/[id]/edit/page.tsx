"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { isPdfUrl } from "@/lib/media-url";

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-500";

export default function EditUserPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [currentPhoto, setCurrentPhoto] = useState("");
  const [currentDocument, setCurrentDocument] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [document, setDocument] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await apiFetch(`/api/users/${id}`);
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Failed to load user");
          return;
        }
        setFullName(data.user.fullName || "");
        setUsername(data.user.username || "");
        setPhone(data.user.phone || "");
        setNotes(data.user.notes || "");
        setCurrentPhoto(data.user.photo || "");
        setCurrentDocument(data.user.document || "");
      } catch {
        setError("Unable to reach server");
      } finally {
        setFetching(false);
      }
    }
    load();
  }, [id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("fullName", fullName);
      formData.append("username", username);
      formData.append("phone", phone);
      formData.append("notes", notes);
      if (password) formData.append("password", password);
      if (photo) formData.append("photo", photo);
      if (document) formData.append("document", document);

      const res = await apiFetch(`/api/users/${id}`, {
        method: "PUT",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update user");
        return;
      }

      router.push("/dashboard/users");
    } catch {
      setError("Unable to reach server");
    } finally {
      setLoading(false);
    }
  }

  if (fetching) {
    return <p className="text-slate-500">Loading user...</p>;
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-semibold text-slate-900">Edit User</h1>
      <p className="mt-1 text-slate-500">Update user details</p>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Full Name
          </label>
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Username / ID Number
          </label>
          <input
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Password{" "}
            <span className="font-normal text-slate-400">
              (leave blank to keep current)
            </span>
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
            placeholder="••••••••"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Phone
          </label>
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Photo
          </label>
          {currentPhoto && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={currentPhoto}
              alt="Current photo"
              className="mb-2 h-16 w-16 rounded-full object-cover"
            />
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setPhoto(e.target.files?.[0] || null)}
            className="block w-full text-sm text-slate-600"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Document (image or PDF)
          </label>
          {currentDocument &&
            (isPdfUrl(currentDocument) ? (
              <a
                href={currentDocument}
                target="_blank"
                rel="noreferrer"
                className="mb-2 inline-block text-sm text-slate-700 underline"
              >
                View current PDF
              </a>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={currentDocument}
                alt="Current document"
                className="mb-2 h-24 w-auto max-w-full rounded-lg border border-slate-200 object-contain"
              />
            ))}
          <input
            type="file"
            accept="image/*,.pdf,application/pdf"
            onChange={(e) => setDocument(e.target.files?.[0] || null)}
            className="block w-full text-sm text-slate-600"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Basic Notes
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className={inputClass}
          />
        </div>

        {error && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
