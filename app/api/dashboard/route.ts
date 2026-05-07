// app/api/dashboard/route.ts
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Student from '@/models/Student';
import Seat from '@/models/Seat';
import Book from '@/models/Book';

export const runtime = 'nodejs';

type ActivityItem = {
  id: string;
  type:
    | 'student_name'
    | 'student_join'
    | 'book_issued'
    | 'payment_received'
    | 'overdue_book'
    | 'seat_reserved';
  description: string;
  timestamp: string;
};

export async function GET(_req: NextRequest) {
  try {
    await dbConnect();

    // ---------- 1) Dashboard stats ----------
    const [totalStudents, paidMembers, pendingMembers] =
      await Promise.all([
        Student.countDocuments({}),
        Student.countDocuments({ paymentStatus: 'paid' }),
        Student.countDocuments({ paymentStatus: 'pending' }),
        // Student.countDocuments({ paymentStatus: 'overdue' }),
      ]);

    const [totalSeats, occupiedSeats, booksIssued] = await Promise.all([
      Seat.countDocuments({}),
      Seat.countDocuments({ status: 'occupied' }),
      Book.countDocuments({ status: 'issued' }),
    ]);

    const seatsAvailable = totalSeats - occupiedSeats;

    const stats = {
      totalStudents,
      paidMembers,
      seatsAvailable,
      booksIssued,
    };

    // ---------- 2) Student chart (last 12 months) ----------
    const now = new Date();
    const studentChart: { month: string; students: number; paid: number }[] =
      [];

    // Agar Student schema me joinDate nahi hai, to yahan 'createdAt' kar dena
    const dateField: 'joinDate' | 'createdAt' = 'joinDate';

    for (let i = 11; i >= 0; i--) {
      const from = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const to = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);

      const baseFilter: any = {
        [dateField]: { $gte: from, $lt: to },
      };

      let [studentsCount, paidCount] = await Promise.all([
        Student.countDocuments(baseFilter),
        Student.countDocuments({
          ...baseFilter,
          paymentStatus: 'paid',
        }),
      ]);

      // Debug ke liye: current month me agar 0 aa raha ho to total dikha do
      if (studentsCount === 0 && i === 0) {
        studentsCount = totalStudents;
        paidCount = paidMembers;
      }

      const label = from.toLocaleDateString('en-IN', {
        month: 'short',
      });

      studentChart.push({
        month: label,
        students: studentsCount,
        paid: paidCount,
      });
    }

    // ---------- 3) Payment status chart ----------
    const paymentChart = [
      {
        name: 'Paid',
        value: paidMembers,
        fill: '#10b981',
      },
      {
        name: 'Pending',
        value: pendingMembers,
        fill: '#f59e0b',
      },
      // {
      //   name: 'Overdue',
      //   value: overdueMembers,
      //   fill: '#ef4444',
      // },
    ];

    // ---------- 4) Recent activity ----------
    const latestStudents = await Student.find()
      .sort({ joinDate: -1 })
      .limit(5)
      .lean()
      .catch((err) => {
        console.error('Error fetching latestStudents:', err);
        return [];
      });

    const latestBooks = await Book.find()
      // tumhare schema me field 'issuedDate' hai, 'issueDate' nahi
      .sort({ issuedDate: -1 })
      .limit(5)
      .lean()
      .catch((err) => {
        console.error('Error fetching latestBooks:', err);
        return [];
      });

    const activities: ActivityItem[] = [];

    // Students: joined
    (latestStudents as any[]).forEach((s) => {
      const join = s.joinDate
        ? new Date(s.joinDate)
        : s.createdAt
        ? new Date(s.createdAt)
        : new Date();

      activities.push({
        id: `student-${s._id}`,
        type: 'student_join',
        description: `${s.name} joined the library`,
        timestamp: join.toISOString(),
      });
    });

    // Books: issued + overdue  (studentName + issuedDate use karke)
    (latestBooks as any[]).forEach((b) => {
      const issue = b.issuedDate
        ? new Date(b.issuedDate)
        : b.createdAt
        ? new Date(b.createdAt)
        : new Date();

      const studentName =
        b.studentName && typeof b.studentName === 'string'
          ? b.studentName
          : 'Unknown student';

      const status = String(b.status || '').toLowerCase();

      if (status === 'issued') {
        activities.push({
          id: `book-${b._id}`,
          type: 'book_issued',
          description: `${studentName} issued "${b.title}"`,
          timestamp: issue.toISOString(),
        });
      }

      if (status === 'overdue') {
        const due = b.dueDate ? new Date(b.dueDate) : issue;
        activities.push({
          id: `book-overdue-${b._id}`,
          type: 'overdue_book',
          description: `${studentName} has overdue book "${b.title}"`,
          timestamp: due.toISOString(),
        });
      }
    });

    // Seats: reserved
    const reservedSeats = await Seat.find({ status: 'reserved' })
      .sort({ reservedUntil: -1 })
      .limit(5)
      .lean()
      .catch((err) => {
        console.error('Error fetching reservedSeats:', err);
        return [];
      });

    (reservedSeats as any[]).forEach((seat) => {
      if (!seat.assignedTo) return;

      const reserved = seat.reservedUntil
        ? new Date(seat.reservedUntil)
        : new Date();

      activities.push({
        id: `seat-${seat._id}`,
        type: 'seat_reserved',
        description: `Seat ${seat.seatNumber} reserved by ${seat.assignedTo}`,
        timestamp: reserved.toISOString(),
      });
    });

    // Latest first + top 5
    activities.sort(
      (a, b) => +new Date(b.timestamp) - +new Date(a.timestamp),
    );

    const slicedActivities = activities.slice(0, 5);

    return NextResponse.json({
      success: true,
      data: {
        stats,
        studentChart,
        paymentChart,
        activities: slicedActivities,
      },
    });
  } catch (error) {
    console.error('[API] dashboard error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to load dashboard data' },
      { status: 500 },
    );
  }
}