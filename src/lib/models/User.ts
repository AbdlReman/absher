import mongoose, { Schema, Document, Model } from "mongoose";

/** Mobile app user document — optional fields power Absher ID / home UI */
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
  notes?: string;
  // Optional Resident ID / profile fields
  nameArabic?: string;
  dateOfBirth?: string;
  nationality?: string;
  nationalityArabic?: string;
  religion?: string;
  religionArabic?: string;
  occupation?: string;
  employerId?: string;
  placeOfIssue?: string;
  placeOfWork?: string;
  employerName?: string;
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
    notes: { type: String, default: "" },
    nameArabic: { type: String, default: "" },
    dateOfBirth: { type: String, default: "" },
    nationality: { type: String, default: "" },
    nationalityArabic: { type: String, default: "" },
    religion: { type: String, default: "" },
    religionArabic: { type: String, default: "" },
    occupation: { type: String, default: "" },
    employerId: { type: String, default: "" },
    placeOfIssue: { type: String, default: "" },
    placeOfWork: { type: String, default: "" },
    employerName: { type: String, default: "" },
    expiryDate: { type: String, default: "" },
    versionNumber: { type: String, default: "" },
  },
  { timestamps: true }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
