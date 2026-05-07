import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Book from '@/models/Book';
import Student from '@/models/Student';
import { Types } from 'mongoose';

export const runtime = 'nodejs';

// GET all books with filters
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    let query: any = {};

    if (status) {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { studentName: { $regex: search, $options: 'i' } },
      ];
    }

    const books = await Book.find(query).populate('studentId').sort({ createdAt: -1 });

    return NextResponse.json({ success: true, data: books });
  } catch (error) {
    console.error('[API] Error fetching books:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch books' },
      { status: 500 }
    );
  }
}

// POST - Add/Issue book to student
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const { title, author, isbn, studentId, dueDate, notes } = await request.json();

    if (!title || !author || !studentId) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Verify student exists
    const student = await Student.findById(studentId);
    if (!student) {
      return NextResponse.json(
        { success: false, error: 'Student not found' },
        { status: 404 }
      );
    }

    const book = new Book({
      title,
      author,
      isbn,
      studentId,
      studentName: student.name,
      studentEmail: student.email,
      issuedDate: new Date(),
      dueDate: dueDate ? new Date(dueDate) : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days default
      status: 'issued',
      notes,
    });

    await book.save();

    return NextResponse.json(
      {
        success: true,
        message: 'Book issued successfully',
        data: book,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[API] Error issuing book:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to issue book' },
      { status: 500 }
    );
  }
}
