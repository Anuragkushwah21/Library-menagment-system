import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Student from '@/models/Student';

export const runtime = 'nodejs';

// GET /api/students
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search');
    const status = searchParams.get('status'); // paymentStatus filter

    const query: any = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    if (status) {
      query.paymentStatus = status;
    }

    const students = await Student.find(query).sort({ createdAt: -1 });

    return NextResponse.json({ success: true, data: students });
  } catch (error) {
    console.error('[API] Error fetching students:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch students' },
      { status: 500 }
    );
  }
}

// POST /api/students - Add new student
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const body = await request.json();

    const {
      name,
      email,
      phone,
      address,
      membershipStartDate,
      membershipEndDate,
      paymentStatus,
    } = body;

    if (
      !name ||
      !email ||
      !phone ||
      !membershipStartDate ||
      !membershipEndDate
    ) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const existingStudent = await Student.findOne({ email });
    if (existingStudent) {
      return NextResponse.json(
        {
          success: false,
          error: 'Student with this email already exists',
        },
        { status: 400 }
      );
    }

    const startDate = new Date(membershipStartDate);
    const endDate = new Date(membershipEndDate);

    const student = new Student({
      name,
      email,
      phone,
      address,
      membershipStartDate: startDate,
      membershipEndDate: endDate,
      paymentStatus: paymentStatus || 'unpaid',
    });

    await student.save();

    return NextResponse.json(
      {
        success: true,
        message: 'Student added successfully.',
        data: student,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[API] Error adding student:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to add student' },
      { status: 500 }
    );
  }
}