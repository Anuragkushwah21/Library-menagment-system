import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Seat from '@/models/Seat';

export const runtime = 'nodejs';

// GET /api/seats
export async function GET(_request: NextRequest) {
  try {
    await dbConnect();

    const seats = await Seat.find().sort({ seatNumber: 1 });

    return NextResponse.json({ success: true, data: seats });
  } catch (error) {
    console.error('[API] Error fetching seats:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch seats' },
      { status: 500 }
    );
  }
}

// POST /api/seats
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const body = await request.json();
    const { seatNumber, status, notes } = body;

    if (!seatNumber || typeof seatNumber !== 'number') {
      return NextResponse.json(
        { success: false, error: 'Seat number is required' },
        { status: 400 }
      );
    }

    const existing = await Seat.findOne({ seatNumber });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Seat with this number already exists' },
        { status: 400 }
      );
    }

    const seat = new Seat({
      seatNumber,
      status: status || 'available',
      notes,
    });

    await seat.save();

    return NextResponse.json(
      { success: true, message: 'Seat created successfully', data: seat },
      { status: 201 }
    );
  } catch (error) {
    console.error('[API] Error creating seat:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create seat' },
      { status: 500 }
    );
  }
}