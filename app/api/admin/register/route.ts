import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Admin from '@/models/Admin';
import bcrypt from 'bcryptjs';
import { sendEmail, generateOtpEmail } from '@/lib/email';

export const runtime = 'nodejs';

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString(); // 6 digit
}

export async function POST(req: Request) {
  try {
    await dbConnect();

    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, error: 'All fields are required' },
        { status: 400 }
      );
    }

    const existing = await Admin.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Admin already exists' },
        { status: 400 }
      );
    }

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const otpCode = generateOtp();
    const otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    const admin = new Admin({
      name,
      email,
      password: hashed,
      isVerified: false,
      otpCode,
      otpExpiresAt,
    });

    await admin.save();

    const html = generateOtpEmail(otpCode, name);

    try {
      await sendEmail({
        to: email,
        subject: 'Your verification code - Library Management System',
        html,
      });
    } catch (err) {
      console.error('[Register] Email send error:', err);
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Admin created. OTP sent to your email.',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[Admin Register] error:', err);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}