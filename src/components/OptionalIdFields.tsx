"use client";

export type OptionalIdValues = {
  dateOfBirth: string;
  gender: string;
  nationality: string;
  religion: string;
  maritalStatus: string;
  bloodType: string;
  occupation: string;
  employerId: string;
  employerName: string;
  placeOfIssue: string;
  placeOfWork: string;
  city: string;
  address: string;
  passportNumber: string;
  identityType: string;
  issueDate: string;
  expiryDate: string;
  versionNumber: string;
};

export const EMPTY_OPTIONAL_ID: OptionalIdValues = {
  dateOfBirth: "",
  gender: "",
  nationality: "",
  religion: "",
  maritalStatus: "",
  bloodType: "",
  occupation: "",
  employerId: "",
  employerName: "",
  placeOfIssue: "",
  placeOfWork: "",
  city: "",
  address: "",
  passportNumber: "",
  identityType: "",
  issueDate: "",
  expiryDate: "",
  versionNumber: "",
};

const inputClass = "admin-input";

type FieldDef = {
  key: keyof OptionalIdValues;
  label: string;
  placeholder?: string;
};

const FIELDS: FieldDef[] = [
  { key: "dateOfBirth", label: "Date of Birth", placeholder: "1993/01/01" },
  { key: "gender", label: "Gender", placeholder: "Male / Female" },
  { key: "nationality", label: "Nationality", placeholder: "Pakistan" },
  { key: "religion", label: "Religion", placeholder: "Islam" },
  {
    key: "maritalStatus",
    label: "Marital Status",
    placeholder: "Single / Married",
  },
  { key: "bloodType", label: "Blood Type", placeholder: "O+" },
  {
    key: "occupation",
    label: "Occupation / Profession",
    placeholder: "General Laborer",
  },
  { key: "employerId", label: "Employer ID Number", placeholder: "700xxxxxxx" },
  {
    key: "employerName",
    label: "Employer Name",
    placeholder: "Company name",
  },
  {
    key: "placeOfIssue",
    label: "Place of Issue",
    placeholder: "Jazeerat Al-Sulayyil",
  },
  { key: "placeOfWork", label: "Place of Work", placeholder: "Riyadh Region" },
  { key: "city", label: "City", placeholder: "Riyadh" },
  { key: "address", label: "Address", placeholder: "Street, district..." },
  {
    key: "passportNumber",
    label: "Passport Number",
    placeholder: "PAxxxxxxx",
  },
  {
    key: "identityType",
    label: "Identity Type",
    placeholder: "Resident ID / Iqama",
  },
  { key: "issueDate", label: "Issue Date", placeholder: "2022/05/17" },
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
    <div className="space-y-4 rounded-2xl border border-dashed border-absher/30 bg-absher-muted/50 p-5">
      <div>
        <h2 className="text-sm font-bold text-absher">Resident ID details</h2>
        <p className="mt-0.5 text-xs text-absher/80">
          English fields only — all optional, shown on the digital ID card
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map((field) => (
          <div
            key={field.key}
            className={field.key === "address" ? "sm:col-span-2" : undefined}
          >
            <label className="mb-1.5 block text-sm font-semibold text-gray-700">
              {field.label}{" "}
              <span className="font-normal text-gray-400">(optional)</span>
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
