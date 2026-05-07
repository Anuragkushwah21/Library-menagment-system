import mongoose, { Schema, model, models, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IAdmin extends Document {
  name: string;
  email: string;
  password: string;
  isVerified: boolean;
  otpCode?: string | null;
  otpExpiresAt?: Date | null;
  comparePassword(candidate: string): Promise<boolean>;
}

const AdminSchema = new Schema<IAdmin>(
  {
    name: { type: String, required: true },
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    isVerified: { type: Boolean, default: false },
    otpCode: { type: String, default: null },
    otpExpiresAt: { type: Date, default: null },
  },
  { timestamps: true }
);

AdminSchema.methods.comparePassword = async function (candidate: string) {
  const admin = this as IAdmin;
  return bcrypt.compare(candidate, admin.password);
};

const Admin =
  (models.Admin as mongoose.Model<IAdmin>) ||
  model<IAdmin>('Admin', AdminSchema);

export default Admin;