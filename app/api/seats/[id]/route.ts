import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Seat from '@/models/Seat';
import Student from '@/models/Student';
import { Types } from 'mongoose';

export const runtime = 'nodejs';

// GET /api/seats/[id]
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> } // 👈 params is Promise
) {
  try {
    await dbConnect();

    const { id } = await context.params; // 👈 await here

    if (!id || !Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid seat ID' },
        { status: 400 }
      );
    }

    const seat = await Seat.findById(id);

    if (!seat) {
      return NextResponse.json(
        { success: false, error: 'Seat not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: seat });
  } catch (error) {
    console.error('[API] Error fetching seat:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch seat' },
      { status: 500 }
    );
  }
}

// PUT /api/seats/[id]
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> } // 👈 Promise
) {
  try {
    await dbConnect();

    const { status, studentId, reservedUntil, notes } = await request.json();
    const { id } = await context.params; // 👈 await

    if (!id || !Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid seat ID' },
        { status: 400 }
      );
    }

    const updateData: any = {};

    let currentSeat = await Seat.findById(id);

    if (!currentSeat) {
      return NextResponse.json(
        { success: false, error: 'Seat not found' },
        { status: 404 }
      );
    }

    if (status) {
      updateData.status = status;

      if (status === 'available') {
        if (currentSeat.studentId) {
          await Student.findByIdAndUpdate(currentSeat.studentId, {
            $unset: { seatNumber: 1 },
          });
        }

        updateData.studentId = null;
        updateData.studentName = undefined;
        updateData.studentEmail = undefined;
        updateData.reservedDate = null;
        updateData.reservedUntil = null;
      }
    }

    if (studentId) {
      const student = await Student.findById(studentId);
      if (!student) {
        return NextResponse.json(
          { success: false, error: 'Student not found' },
          { status: 404 }
        );
      }

      updateData.studentId = studentId;
      updateData.studentName = student.name;
      updateData.studentEmail = student.email;
      updateData.status = 'reserved';
      updateData.reservedDate = new Date();
      updateData.reservedUntil = reservedUntil
        ? new Date(reservedUntil)
        : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

      student.seatNumber = currentSeat.seatNumber;
      await student.save();
    }

    if (reservedUntil) {
      updateData.reservedUntil = new Date(reservedUntil);
    }

    if (notes !== undefined) {
      updateData.notes = notes;
    }

    const seat = await Seat.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!seat) {
      return NextResponse.json(
        { success: false, error: 'Seat not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Seat updated successfully',
      data: seat,
    });
  } catch (error) {
    console.error('[API] Error updating seat:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update seat' },
      { status: 500 }
    );
  }
}

// DELETE /api/seats/[id]
export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> } // 👈 Promise
) {
  try {
    await dbConnect();

    const { id } = await context.params; // 👈 await

    if (!id || !Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid seat ID' },
        { status: 400 }
      );
    }

    const seat = await Seat.findById(id);

    if (!seat) {
      return NextResponse.json(
        { success: false, error: 'Seat not found' },
        { status: 404 }
      );
    }

    if (seat.studentId) {
      await Student.findByIdAndUpdate(seat.studentId, {
        $unset: { seatNumber: 1 },
      });
    }

    await Seat.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: 'Seat deleted successfully',
      data: seat,
    });
  } catch (error) {
    console.error('[API] Error deleting seat:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete seat' },
      { status: 500 }
    );
  }
}