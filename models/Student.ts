import mongoose, { Schema, Document, models, model } from 'mongoose';

export type PaymentStatus = 'paid' | 'unpaid' | 'pending';
export type MembershipStatus = 'active' | 'inactive' | 'expired';

export interface IStudent extends Document {
  name: string;
  email: string;
  phone: string;
  address?: string;
  seatNumber?: number; // ✅ seat number as number
  paymentStatus: PaymentStatus;
  membershipStartDate: Date;
  membershipEndDate: Date;
  membershipStatus: MembershipStatus;
  subscriptionReminderSent: boolean;
  subscriptionExpiredReminderSent: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const studentSchema = new Schema<IStudent>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
    },

    // address (optional)
    address: {
      type: String,
      trim: true,
    },

    // seat number (jis seat par ye student hai)
    seatNumber: {
      type: Number,
    },

    paymentStatus: {
      type: String,
      enum: ['paid', 'unpaid', 'pending'],
      default: 'unpaid',
    },

    // membership start date
    membershipStartDate: {
      type: Date,
      required: true,
    },

    membershipEndDate: {
      type: Date,
      required: true,
    },

    membershipStatus: {
      type: String,
      enum: ['active', 'inactive', 'expired'],
      default: 'active',
    },

    subscriptionReminderSent: {
      type: Boolean,
      default: false,
    },
    subscriptionExpiredReminderSent: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// membershipStatus ko end date se update karo
studentSchema.pre('save', function () {
  if (this.membershipEndDate) {
    const now = new Date();
    this.membershipStatus =
      this.membershipEndDate < now ? 'expired' : 'active';
  }
});

const Student =
  (models.Student as mongoose.Model<IStudent>) ||
  model<IStudent>('Student', studentSchema);

export default Student;