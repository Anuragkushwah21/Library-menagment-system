import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    author: {
      type: String,
      required: true,
      trim: true,
    },
    isbn: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['available', 'issued', 'returned', 'overdue'],
      default: 'available',
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      default: null,
    },
    studentName: String,
    studentEmail: String,
    issuedDate: {
      type: Date,
      default: null,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    returnedDate: {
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

// Check for overdue books
bookSchema.pre('save', async function () {
  if (this.status === 'issued' && this.dueDate && this.dueDate < new Date()) {
    this.status = 'overdue';
  }
});

export default mongoose.models.Book || mongoose.model('Book', bookSchema);
