// lib/dashboard-data.ts
import dbConnect from '@/lib/mongodb';
import Student from '@/models/Student';
import Seat from '@/models/Seat';
import Book from '@/models/Book';

export interface DashboardStats {
  totalStudents: number;
  paidMembers: number;
  seatsAvailable: number;
  booksIssued: number;
}

export interface StudentChartPoint {
  label: string;
  value: number;
}

export interface PaymentStatusPoint {
  label: string;
  value: number;
}

export interface ActivityItem {
  id: string;
  type: 'student' | 'book' | 'payment' | 'seat';
  description: string;
  createdAt: string;
}

// Top stats
export async function fetchDashboardStats(): Promise<DashboardStats> {
  await dbConnect();

  const [totalStudents, paidMembers, seatsAvailable, booksIssued] =
    await Promise.all([
      Student.countDocuments({}),
      Student.countDocuments({ paymentStatus: 'paid' }),
      Seat.countDocuments({ status: 'available' }),
      Book.countDocuments({ status: 'issued' }), // ya issued+overdue as per logic
    ]);

  return {
    totalStudents,
    paidMembers,
    seatsAvailable,
    booksIssued,
  };
}

// Student chart – last 6 months new students
export async function fetchStudentChartData(): Promise<StudentChartPoint[]> {
  await dbConnect();

  const now = new Date();
  const months: StudentChartPoint[] = [];

  for (let i = 5; i >= 0; i--) {
    const from = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const to = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);

    const count = await Student.countDocuments({
      createdAt: { $gte: from, $lt: to },
    });

    const label = from.toLocaleDateString('en-IN', {
      month: 'short',
      year: '2-digit',
    });

    months.push({ label, value: count });
  }

  return months;
}

// Payment status chart
export async function fetchPaymentStatusData(): Promise<PaymentStatusPoint[]> {
  await dbConnect();

  const [paid, unpaid, pending] = await Promise.all([
    Student.countDocuments({ paymentStatus: 'paid' }),
    Student.countDocuments({ paymentStatus: 'unpaid' }),
    Student.countDocuments({ paymentStatus: 'pending' }),
  ]);

  return [
    { label: 'Paid', value: paid },
    { label: 'Unpaid', value: unpaid },
    { label: 'Pending', value: pending },
  ];
}

// Recent activity
export async function fetchRecentActivity(): Promise<ActivityItem[]> {
  await dbConnect();

  const [students, books] = await Promise.all([
    Student.find().sort({ createdAt: -1 }).limit(5),
    Book.find().sort({ createdAt: -1 }).limit(5),
  ]);

  const activities: ActivityItem[] = [
    ...students.map((s) => ({
      id: `student-${s._id.toString()}`,
      type: 'student' as const,
      description: `New student added: ${s.name}`,
      createdAt: s.createdAt.toISOString(),
    })),
    ...books.map((b) => ({
      id: `book-${b._id.toString()}`,
      type: 'book' as const,
      description: `Book "${b.title}" issued/created`,
      createdAt: b.createdAt.toISOString(),
    })),
  ];

  activities.sort(
    (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)
  );

  return activities.slice(0, 10);
}