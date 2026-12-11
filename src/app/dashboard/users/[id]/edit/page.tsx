"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { isPdfUrl } from "@/lib/media-url";
import OptionalIdFields, {
  EMPTY_OPTIONAL_ID,
  OptionalIdValues,
  appendOptionalFields,
} from "@/components/OptionalIdFields";

const inputClass = "admin-input";

export default function EditUserPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [optional, setOptional] = useState<OptionalIdValues>(EMPTY_OPTIONAL_ID);
  const [currentPhoto, setCurrentPhoto] = useState("");
  const [currentDocument, setCurrentDocument] = useState("");
  const [currentDocument2, setCurrentDocument2] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [document, setDocument] = useState<File | null>(null);
  const [document2, setDocument2] = useState<File | null>(null);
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
        const u = data.user;
        setFullName(u.fullName || "");
        setUsername(u.username || "");
        setPhone(u.phone || "");
        setNotes(u.notes || "");
        setCurrentPhoto(u.photo || "");
        setCurrentDocument(u.document || "");
        setCurrentDocument2(u.document2 || "");
        setOptional({
          dateOfBirth: u.dateOfBirth || "",
          gender: u.gender || "",
          nationality: u.nationality || "",
          religion: u.religion || "",
          maritalStatus: u.maritalStatus || "",
          bloodType: u.bloodType || "",
          occupation: u.occupation || "",
          employerId: u.employerId || "",
          employerName: u.employerName || "",
          placeOfIssue: u.placeOfIssue || "",
          placeOfWork: u.placeOfWork || "",
          city: u.city || "",
          address: u.address || "",
          passportNumber: u.passportNumber || "",
          identityType: u.identityType || "",
          issueDate: u.issueDate || "",
          expiryDate: u.expiryDate || "",
          versionNumber: u.versionNumber || "",
        });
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
      appendOptionalFields(formData, optional);
      if (password) formData.append("password", password);
      if (photo) formData.append("photo", photo);
      if (document) formData.append("document", document);
      if (document2) formData.append("document2", document2);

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
    return <p className="text-gray-500">Loading user...</p>;
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-extrabold text-gray-900">Edit User</h1>
      <p className="mt-1 text-gray-500">Update user details</p>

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
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Password{" "}
            <span className="font-normal text-gray-400">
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
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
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
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Photo
          </label>
          {currentPhoto && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={currentPhoto}
              alt="Current photo"
              className="mb-2 h-16 w-16 rounded-xl object-cover ring-2 ring-absher-muted"
            />
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setPhoto(e.target.files?.[0] || null)}
            className="block w-full text-sm text-gray-600"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Document 1 (image or PDF)
          </label>
          {currentDocument &&
            (isPdfUrl(currentDocument) ? (
              <a
                href={currentDocument}
                target="_blank"
                rel="noreferrer"
                className="mb-2 inline-block text-sm font-medium text-absher underline"
              >
                View current PDF
              </a>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={currentDocument}
                alt="Current document"
                className="mb-2 h-24 w-auto max-w-full rounded-xl border border-gray-200 object-contain"
              />
            ))}
          <input
            type="file"
            accept="image/*,.pdf,application/pdf"
            onChange={(e) => setDocument(e.target.files?.[0] || null)}
            className="block w-full text-sm text-gray-600"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Document 2 (image or PDF)
          </label>
          {currentDocument2 &&
            (isPdfUrl(currentDocument2) ? (
              <a
                href={currentDocument2}
                target="_blank"
                rel="noreferrer"
                className="mb-2 inline-block text-sm font-medium text-absher underline"
              >
                View current PDF
              </a>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={currentDocument2}
                alt="Current document 2"
                className="mb-2 h-24 w-auto max-w-full rounded-xl border border-gray-200 object-contain"
              />
            ))}
          <input
            type="file"
            accept="image/*,.pdf,application/pdf"
            onChange={(e) => setDocument2(e.target.files?.[0] || null)}
            className="block w-full text-sm text-gray-600"
          />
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
            {loading ? "Saving..." : "Save Changes"}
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
