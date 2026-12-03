"use client";

export type OptionalIdValues = {
  nameArabic: string;
  dateOfBirth: string;
  nationality: string;
  nationalityArabic: string;
  religion: string;
  religionArabic: string;
  occupation: string;
  employerId: string;
  placeOfIssue: string;
  placeOfWork: string;
  employerName: string;
  expiryDate: string;
  versionNumber: string;
};

export const EMPTY_OPTIONAL_ID: OptionalIdValues = {
  nameArabic: "",
  dateOfBirth: "",
  nationality: "",
  nationalityArabic: "",
  religion: "",
  religionArabic: "",
  occupation: "",
  employerId: "",
  placeOfIssue: "",
  placeOfWork: "",
  employerName: "",
  expiryDate: "",
  versionNumber: "",
};

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600";

type FieldDef = {
  key: keyof OptionalIdValues;
  label: string;
  placeholder?: string;
};

const FIELDS: FieldDef[] = [
  { key: "nameArabic", label: "Name (Arabic)", placeholder: "علي زمان غازي" },
  { key: "dateOfBirth", label: "Date of Birth", placeholder: "1993/01/01" },
  { key: "nationality", label: "Nationality", placeholder: "Pakistan" },
  {
    key: "nationalityArabic",
    label: "Nationality (Arabic)",
    placeholder: "باكستان",
  },
  { key: "religion", label: "Religion", placeholder: "Islam" },
  { key: "religionArabic", label: "Religion (Arabic)", placeholder: "الإسلام" },
  {
    key: "occupation",
    label: "Occupation / Profession",
    placeholder: "General Laborer",
  },
  { key: "employerId", label: "Employer ID Number", placeholder: "700xxxxxxx" },
  {
    key: "placeOfIssue",
    label: "Place of Issue",
    placeholder: "Jazeerat Al-Sulayyil",
  },
  { key: "placeOfWork", label: "Place of Work", placeholder: "Riyadh Region" },
  {
    key: "employerName",
    label: "Employer Name",
    placeholder: "Company name",
  },
  { key: "expiryDate", label: "Expiry Date", placeholder: "2027/05/17" },
  { key: "versionNumber", label: "Version Number", placeholder: "Version 1" },
];

type Props = {
  values: OptionalIdValues;
  onChange: (next: OptionalIdValues) => void;
};

export default function OptionalIdFields({ values, onChange }: Props) {
  function setField(key: keyof OptionalIdValues, value: string) {
    onChange({ ...values, [key]: value });
  }

  return (
    <div className="space-y-4 rounded-xl border border-dashed border-emerald-200 bg-emerald-50/40 p-4">
      <div>
        <h2 className="text-sm font-semibold text-emerald-900">
          Resident ID details
        </h2>
        <p className="mt-0.5 text-xs text-emerald-700/80">
          All fields below are optional — shown on the Absher digital ID card
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map((field) => (
          <div key={field.key}>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              {field.label}{" "}
              <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              value={values[field.key]}
              onChange={(e) => setField(field.key, e.target.value)}
              className={inputClass}
              placeholder={field.placeholder}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function appendOptionalFields(
  formData: FormData,
  values: OptionalIdValues
) {
  (Object.keys(values) as (keyof OptionalIdValues)[]).forEach((key) => {
    formData.append(key, values[key]);
  });
}
