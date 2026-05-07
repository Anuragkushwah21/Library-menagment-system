// lib/email.ts
import nodemailer from 'nodemailer';

const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
const smtpPort = parseInt(process.env.SMTP_PORT || '587', 10);
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASSWORD;
const smtpFrom =
  process.env.SMTP_FROM || 'Library Management <noreply@library.com>';

if (!smtpUser || !smtpPass) {
  console.warn(
    '[Email] SMTP_USER or SMTP_PASSWORD is not set. Emails will fail with EAUTH.'
  );
}

const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpPort === 465, // 465 = SSL, 587 = STARTTLS
  auth: smtpUser && smtpPass ? { user: smtpUser, pass: smtpPass } : undefined,
});

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions) {
  try {
    const result = await transporter.sendMail({
      from: smtpFrom,
      to,
      subject,
      html,
    });
    console.log('[Email] Sent successfully:', result.messageId);
    return result;
  } catch (error) {
    console.error('[Email] Error sending email:', error);
    throw error;
  }
}

// ✅ OTP verification email
export function generateOtpEmail(otpCode: string, userName: string) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Verify your email - Library Management System</h2>
      <p>Hi ${userName},</p>
      <p>Your verification code is:</p>
      <p style="font-size: 24px; font-weight: bold; letter-spacing: 4px;">${otpCode}</p>
      <p>This code will expire in 15 minutes.</p>
      <p>If you didn't create this account, please ignore this email.</p>
    </div>
  `;
}

export function generateSubscriptionEndingEmail(
  studentName: string,
  endDate: string,
  renewalLink: string
) {
  const daysLeft = Math.ceil(
    (new Date(endDate).getTime() - new Date().getTime()) /
      (1000 * 60 * 60 * 24)
  );

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Your Subscription is Ending Soon</h2>
      <p>Hi ${studentName},</p>
      <p>Your library membership is expiring in <strong>${daysLeft} days</strong> on <strong>${new Date(
        endDate
      ).toLocaleDateString()}</strong>.</p>
      <p>To continue accessing library services, please renew your subscription:</p>
      <a href="${renewalLink}" style="display: inline-block; padding: 10px 20px; background-color: #28a745; color: white; text-decoration: none; border-radius: 5px;">Renew Subscription</a>
      <p>If you have any questions, please contact our support team.</p>
    </div>
  `;
}

export function generateSubscriptionExpiredEmail(
  studentName: string,
  renewalLink: string
) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Your Subscription Has Expired</h2>
      <p>Hi ${studentName},</p>
      <p>Your library membership has expired. Please renew to continue accessing our services.</p>
      <a href="${renewalLink}" style="display: inline-block; padding: 10px 20px; background-color: #dc3545; color: white; text-decoration: none; border-radius: 5px;">Renew Now</a>
      <p>If you have any questions, please contact our support team.</p>
    </div>
  `;
}