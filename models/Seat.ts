import mongoose from 'mongoose';

const seatSchema = new mongoose.Schema(
  {
    seatNumber: {
      type: Number,
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: ['available', 'reserved', 'occupied'],
      default: 'available',
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      default: null,
    },
    studentName: String,
    studentEmail: String,
    reservedDate: {
      type: Date,
      default: null,
    },
    reservedUntil: {
      type: Date,
      default: null,
    },
    notes: String,
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Auto-release seats when reservation expires
seatSchema.pre('save', async function () {
  if (this.status === 'reserved' && this.reservedUntil && this.reservedUntil < new Date()) {
    this.status = 'available';
    this.studentId = null;
    this.studentName = undefined;
    this.studentEmail = undefined;
    this.reservedDate = null;
    this.reservedUntil = null;
  }
});

export default mongoose.models.Seat || mongoose.model('Seat', seatSchema);
