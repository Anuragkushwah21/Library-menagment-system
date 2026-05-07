// app/api/cron/reminders/route.ts
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Student from '@/models/Student';
import { sendEmail } from '@/lib/email';

export const runtime = 'nodejs';

export async function POST(_request: NextRequest) {
  try {
    // Auth check removed – ab koi bhi (jaise admin UI) is route ko call kar sakta hai

    await dbConnect();

    const now = new Date();
    const oneDayLater = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const oneWeekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    // Students whose membership is ending between 1 and 7 days from now
    const expiringStudents = await Student.find({
      membershipEndDate: {
        $gte: oneDayLater,
        $lte: oneWeekLater,
      },
      subscriptionReminderSent: false,
    });

    let sentCount = 0;

    for (const student of expiringStudents) {
      try {
        const libraryName =
          process.env.LIBRARY_NAME || 'Library Management System';

        const html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>${libraryName}</h2>
            <p>Dear ${student.name},</p>
            <p>Your subscription will end soon.</p>
            <p>Please renew your subscription to continue using our services.</p>
          </div>
        `;

        await sendEmail({
          to: student.email,
          subject: 'Subscription Reminder',
          html,
        });

        student.subscriptionReminderSent = true;
        await student.save();
        sentCount++;

        console.log(
          `[Reminders] Sent simple reminder to ${student.email}`
        );
      } catch (error) {
        console.error(
          `[Reminders] Failed to send reminder to ${student.email}:`,
          error
        );
      }
    }

    return NextResponse.json({
      success: true,
      message: `Sent ${sentCount} subscription reminders`,
      details: {
        expiringCount: expiringStudents.length,
        sentCount,
      },
    });
  } catch (error) {
    console.error('[API] Error sending reminders:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to send reminders' },
      { status: 500 }
    );
  }
}