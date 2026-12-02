import mongoose, { Schema, Document, Model } from "mongoose";

/** Mobile app user document */
export interface IUser extends Document {
  fullName: string;
  username: string; // also used as ID Number
  password: string;
  phone: string;
  photo?: string; // Cloudinary secure_url
  photoPublicId?: string;
  document?: string; // Cloudinary secure_url (image or PDF)
  documentPublicId?: string;
  documentResourceType?: string;
  notes?: string;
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
  },
  { timestamps: true }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
