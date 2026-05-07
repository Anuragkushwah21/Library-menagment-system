import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Seat from '@/models/Seat';
import Student from '@/models/Student';

export const runtime = 'nodejs';

// PATCH /api/seats/reserve
export async function PATCH(request: NextRequest) {
  try {
    await dbConnect();

    const { seatNumber, studentId, reservedUntil } = await request.json();

    if (!seatNumber || !studentId) {
      return NextResponse.json(
        { success: false, error: 'seatNumber and studentId are required' },
        { status: 400 }
      );
    }

    const seat = await Seat.findOne({ seatNumber });

    if (!seat) {
      return NextResponse.json(
        { success: false, error: 'Seat not found' },
        { status: 404 }
      );
    }

    if (seat.status !== 'available') {
      return NextResponse.json(
        { success: false, error: 'Seat is not available' },
        { status: 400 }
      );
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return NextResponse.json(
        { success: false, error: 'Student not found' },
        { status: 404 }
      );
    }

    seat.status = 'reserved';
    seat.studentId = student._id;
    seat.studentName = student.name;
    seat.studentEmail = student.email;
    seat.reservedDate = new Date();
    seat.reservedUntil = reservedUntil
      ? new Date(reservedUntil)
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    await seat.save();

    student.seatNumber = seatNumber;
    await student.save();

    return NextResponse.json({
      success: true,
      message: 'Seat reserved successfully',
      data: { seat, student },
    });
  } catch (error) {
    console.error('[API] Error reserving seat:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to reserve seat' },
      { status: 500 }
    );
  }
}