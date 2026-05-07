import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Admin from '@/models/Admin';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  try {
    await dbConnect();

    const { email, otp } = await req.json();

    if (!email || !otp) {
      return NextResponse.json(
        { success: false, error: 'Email and OTP are required' },
        { status: 400 }
      );
    }

    const admin = await Admin.findOne({ email });
    if (!admin) {
      return NextResponse.json(
        { success: false, error: 'Admin not found' },
        { status: 400 }
      );
    }

    if (admin.isVerified) {
      return NextResponse.json(
        { success: true, message: 'Already verified' },
        { status: 200 }
      );
    }

    if (
      !admin.otpCode ||
      !admin.otpExpiresAt ||
      admin.otpCode !== otp ||
      admin.otpExpiresAt.getTime() < Date.now()
    ) {
      return NextResponse.json(
        { success: false, error: 'Invalid or expired OTP' },
        { status: 400 }
      );
    }

    admin.isVerified = true;
    admin.otpCode = null;
    admin.otpExpiresAt = null;
    await admin.save();

    return NextResponse.json(
      { success: true, message: 'Email verified successfully' },
      { status: 200 }
    );
  } catch (err) {
    console.error('[Admin Verify] error:', err);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}