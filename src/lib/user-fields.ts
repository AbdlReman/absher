import type { IUser } from "@/lib/models/User";

/** Optional Absher ID card fields (all optional in admin forms) */
export const OPTIONAL_USER_FIELDS = [
  "nameArabic",
  "dateOfBirth",
  "nationality",
  "nationalityArabic",
  "religion",
  "religionArabic",
  "occupation",
  "employerId",
  "placeOfIssue",
  "placeOfWork",
  "employerName",
  "expiryDate",
  "versionNumber",
] as const;

export type OptionalUserField = (typeof OPTIONAL_USER_FIELDS)[number];

export function readOptionalFields(formData: FormData): Record<OptionalUserField, string> {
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
    notes: user.notes || "",
    nameArabic: user.nameArabic || "",
    dateOfBirth: user.dateOfBirth || "",
    nationality: user.nationality || "",
    nationalityArabic: user.nationalityArabic || "",
    religion: user.religion || "",
    religionArabic: user.religionArabic || "",
    occupation: user.occupation || "",
    employerId: user.employerId || "",
    placeOfIssue: user.placeOfIssue || "",
    placeOfWork: user.placeOfWork || "",
    employerName: user.employerName || "",
    expiryDate: user.expiryDate || "",
    versionNumber: user.versionNumber || "",
  };
}
