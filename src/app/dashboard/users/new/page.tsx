"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import OptionalIdFields, {
  EMPTY_OPTIONAL_ID,
  OptionalIdValues,
  appendOptionalFields,
} from "@/components/OptionalIdFields";

const inputClass = "admin-input";

export default function NewUserPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [optional, setOptional] = useState<OptionalIdValues>(EMPTY_OPTIONAL_ID);
  const [photo, setPhoto] = useState<File | null>(null);
  const [document, setDocument] = useState<File | null>(null);
  const [document2, setDocument2] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("fullName", fullName);
      formData.append("username", username);
      formData.append("password", password);
      formData.append("phone", phone);
      formData.append("notes", notes);
      appendOptionalFields(formData, optional);
      if (photo) formData.append("photo", photo);
      if (document) formData.append("document", document);
      if (document2) formData.append("document2", document2);

      const res = await apiFetch("/api/users", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create user");
        return;
      }

      router.push("/dashboard/users");
    } catch {
      setError("Unable to reach server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-extrabold text-gray-900">Add User</h1>
      <p className="mt-1 text-gray-500">
        Create a new mobile app user account
      </p>

      <form
        onSubmit={handleSubmit}
        className="admin-card mt-6 space-y-4 p-6 md:p-7"
      >
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Full Name
          </label>
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={inputClass}
            placeholder="ALI ZAMAN GHAZI"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Username / ID Number
          </label>
          <input
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={inputClass}
            placeholder="2559071838"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Password
          </label>
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
            placeholder="••••••••"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Phone
          </label>
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClass}
            placeholder="+9665xxxxxxx"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Photo
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setPhoto(e.target.files?.[0] || null)}
            className="block w-full text-sm text-gray-600"
          />
          <p className="mt-1 text-xs text-gray-400">Uploaded to Cloudinary</p>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Document 1 (image or PDF)
          </label>
          <input
            type="file"
            accept="image/*,.pdf,application/pdf"
            onChange={(e) => setDocument(e.target.files?.[0] || null)}
            className="block w-full text-sm text-gray-600"
          />
          <p className="mt-1 text-xs text-gray-400">
            ID image or PDF — uploaded to Cloudinary
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Document 2 (image or PDF)
          </label>
          <input
            type="file"
            accept="image/*,.pdf,application/pdf"
            onChange={(e) => setDocument2(e.target.files?.[0] || null)}
            className="block w-full text-sm text-gray-600"
          />
          <p className="mt-1 text-xs text-gray-400">
            Second document — shown beside Document 1 in the app
          </p>
        </div>

        <OptionalIdFields values={optional} onChange={setOptional} />

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Basic Notes{" "}
            <span className="font-normal text-gray-400">(optional)</span>
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className={inputClass}
            placeholder="Optional notes about this user"
          />
        </div>

        {error && (
          <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="admin-btn-primary"
          >
            {loading ? "Saving..." : "Create User"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="admin-btn-ghost"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
