import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Book from '@/models/Book';
import { Types } from 'mongoose';

export const runtime = 'nodejs';

// GET /api/books/[id] - single book
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> } // ✅ params as Promise
) {
  try {
    await dbConnect();

    const { id } = await context.params; // ✅ unwrap

    if (!id || !Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid book ID' },
        { status: 400 }
      );
    }

    const book = await Book.findById(id).populate('studentId');

    if (!book) {
      return NextResponse.json(
        { success: false, error: 'Book not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: book });
  } catch (error) {
    console.error('[API] Error fetching book:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch book' },
      { status: 500 }
    );
  }
}

// PUT /api/books/[id] - update book (status, dueDate, notes)
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> } // ✅ params as Promise
) {
  try {
    await dbConnect();

    const { id } = await context.params; // ✅ unwrap

    const { status, dueDate, notes } = await request.json();

    if (!id || !Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid book ID' },
        { status: 400 }
      );
    }

    const updateData: any = {};

    if (status) {
      updateData.status = status;
      if (status === 'returned') {
        updateData.returnedDate = new Date();
      }
    }

    if (dueDate) {
      updateData.dueDate = new Date(dueDate);
    }

    if (notes !== undefined) {
      updateData.notes = notes;
    }

    const book = await Book.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!book) {
      return NextResponse.json(
        { success: false, error: 'Book not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Book updated successfully',
      data: book,
    });
  } catch (error) {
    console.error('[API] Error updating book:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update book' },
      { status: 500 }
    );
  }
}

// DELETE /api/books/[id]
export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> } // ✅ params as Promise
) {
  try {
    await dbConnect();

    const { id } = await context.params; // ✅ unwrap

    if (!id || !Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid book ID' },
        { status: 400 }
      );
    }

    const book = await Book.findByIdAndDelete(id);

    if (!book) {
      return NextResponse.json(
        { success: false, error: 'Book not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Book deleted successfully',
      data: book,
    });
  } catch (error) {
    console.error('[API] Error deleting book:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete book' },
      { status: 500 }
    );
  }
}