import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Seat from '@/models/Seat';

export const runtime = 'nodejs';

// GET /api/seats/available
export async function GET() {
  try {
    await dbConnect();
    const seats = await Seat.find({ status: 'available' }).sort({
      seatNumber: 1,
    });

    return NextResponse.json({ success: true, data: seats });
  } catch (error) {
    console.error('[API] Error fetching available seats:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch available seats' },
      { status: 500 }
    );
  }
}