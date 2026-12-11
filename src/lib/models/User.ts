import mongoose, { Schema, Document, Model } from "mongoose";

/** Mobile app user document — optional English fields for Absher ID / home UI */
export interface IUser extends Document {
  fullName: string;
  username: string; // also used as ID Number
  password: string;
  phone: string;
  photo?: string;
  photoPublicId?: string;
  document?: string;
  documentPublicId?: string;
  documentResourceType?: string;
  document2?: string;
  document2PublicId?: string;
  document2ResourceType?: string;
  notes?: string;
  // Optional Resident ID / profile fields (English only)
  dateOfBirth?: string;
  gender?: string;
  nationality?: string;
  religion?: string;
  maritalStatus?: string;
  bloodType?: string;
  occupation?: string;
  employerId?: string;
  employerName?: string;
  placeOfIssue?: string;
  placeOfWork?: string;
  city?: string;
  address?: string;
  passportNumber?: string;
  identityType?: string;
  issueDate?: string;
  expiryDate?: string;
  versionNumber?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true },
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: { type: String, required: true },
    phone: { type: String, required: true, trim: true },
    photo: { type: String, default: "" },
    photoPublicId: { type: String, default: "" },
    document: { type: String, default: "" },
    documentPublicId: { type: String, default: "" },
    documentResourceType: { type: String, default: "" },
    document2: { type: String, default: "" },
    document2PublicId: { type: String, default: "" },
    document2ResourceType: { type: String, default: "" },
    notes: { type: String, default: "" },
    dateOfBirth: { type: String, default: "" },
    gender: { type: String, default: "" },
    nationality: { type: String, default: "" },
    religion: { type: String, default: "" },
    maritalStatus: { type: String, default: "" },
    bloodType: { type: String, default: "" },
    occupation: { type: String, default: "" },
    employerId: { type: String, default: "" },
    employerName: { type: String, default: "" },
    placeOfIssue: { type: String, default: "" },
    placeOfWork: { type: String, default: "" },
    city: { type: String, default: "" },
    address: { type: String, default: "" },
    passportNumber: { type: String, default: "" },
    identityType: { type: String, default: "" },
    issueDate: { type: String, default: "" },
    expiryDate: { type: String, default: "" },
    versionNumber: { type: String, default: "" },
  },
  { timestamps: true }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
