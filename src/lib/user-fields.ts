import type { IUser } from "@/lib/models/User";

/** Optional Absher ID card fields — English only */
export const OPTIONAL_USER_FIELDS = [
  "dateOfBirth",
  "gender",
  "nationality",
  "religion",
  "maritalStatus",
  "bloodType",
  "occupation",
  "employerId",
  "employerName",
  "placeOfIssue",
  "placeOfWork",
  "city",
  "address",
  "passportNumber",
  "identityType",
  "issueDate",
  "expiryDate",
  "versionNumber",
] as const;

export type OptionalUserField = (typeof OPTIONAL_USER_FIELDS)[number];

export function readOptionalFields(
  formData: FormData
): Record<OptionalUserField, string> {
  const out = {} as Record<OptionalUserField, string>;
  for (const key of OPTIONAL_USER_FIELDS) {
    out[key] = String(formData.get(key) || "").trim();
  }
  return out;
}

export function applyOptionalFields(
  user: IUser,
  fields: Record<OptionalUserField, string>
) {
  for (const key of OPTIONAL_USER_FIELDS) {
    user[key] = fields[key];
  }
}

/** Safe JSON shape for API responses (no password) */
export function toPublicUser(user: IUser) {
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    username: user.username,
    phone: user.phone,
    photo: user.photo || "",
    photoPublicId: user.photoPublicId || "",
    document: user.document || "",
    documentPublicId: user.documentPublicId || "",
    documentResourceType: user.documentResourceType || "",
    document2: user.document2 || "",
    document2PublicId: user.document2PublicId || "",
    document2ResourceType: user.document2ResourceType || "",
    notes: user.notes || "",
    dateOfBirth: user.dateOfBirth || "",
    gender: user.gender || "",
    nationality: user.nationality || "",
    religion: user.religion || "",
    maritalStatus: user.maritalStatus || "",
    bloodType: user.bloodType || "",
    occupation: user.occupation || "",
    employerId: user.employerId || "",
    employerName: user.employerName || "",
    placeOfIssue: user.placeOfIssue || "",
    placeOfWork: user.placeOfWork || "",
    city: user.city || "",
    address: user.address || "",
    passportNumber: user.passportNumber || "",
    identityType: user.identityType || "",
    issueDate: user.issueDate || "",
    expiryDate: user.expiryDate || "",
    versionNumber: user.versionNumber || "",
  };
}
