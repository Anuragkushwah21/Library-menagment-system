import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Student from '@/models/Student';
import { Types } from 'mongoose';

export const runtime = 'nodejs';

// GET /api/students/[id] - single student
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> } // 👈 params is Promise
) {
  try {
    await dbConnect();

    const { id } = await context.params; // 👈 await

    if (!id || !Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid student ID' },
        { status: 400 }
      );
    }

    const student = await Student.findById(id);

    if (!student) {
      return NextResponse.json(
        { success: false, error: 'Student not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: student });
  } catch (error) {
    console.error('[API] Error fetching student:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch student' },
      { status: 500 }
    );
  }
}

// PUT /api/students/[id] - Update student
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> } // 👈 Promise
) {
  try {
    await dbConnect();

    const { id } = await context.params; // 👈 await

    if (!id || !Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid student ID' },
        { status: 400 }
      );
    }

    const body = await request.json();

    const {
      paymentStatus,
      membershipEndDate,
      membershipStartDate,
      membershipStatus,
      name,
      phone,
      address,
      seatNumber,
    } = body;

    const updateData: any = {};

    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    if (membershipEndDate)
      updateData.membershipEndDate = new Date(membershipEndDate);
    if (membershipStartDate)
      updateData.membershipStartDate = new Date(membershipStartDate);
    if (membershipStatus) updateData.membershipStatus = membershipStatus;
    if (name) updateData.name = name;
    if (phone) updateData.phone = phone;
    if (address) updateData.address = address;
    if (seatNumber !== undefined) updateData.seatNumber = seatNumber;

    const student = await Student.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!student) {
      return NextResponse.json(
        { success: false, error: 'Student not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Student updated successfully',
      data: student,
    });
  } catch (error) {
    console.error('[API] Error updating student:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update student' },
      { status: 500 }
    );
  }
}

// DELETE /api/students/[id] - delete student
export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> } // 👈 Promise
) {
  try {
    await dbConnect();

    const { id } = await context.params; // 👈 await

    if (!id || !Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid student ID' },
        { status: 400 }
      );
    }

    const student = await Student.findByIdAndDelete(id);

    if (!student) {
      return NextResponse.json(
        { success: false, error: 'Student not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Student deleted successfully',
      data: student,
    });
  } catch (error) {
    console.error('[API] Error deleting student:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete student' },
      { status: 500 }
    );
  }
}