// server/services/emailService.js
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const { SMTP_USER, SMTP_PASS } = process.env;

let transporter = null;

if (SMTP_USER && SMTP_PASS) {
  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
  console.log('[EmailService] SMTP Transporter configured successfully with Gmail.');
} else {
  console.warn('[EmailService] SMTP credentials missing in env. OTPs will only be logged to the server console.');
}

/**
 * Sends a 6-digit verification OTP code via email.
 * @param {string} toEmail 
 * @param {string} otpCode 
 * @param {boolean} isAdmin 
 * @returns {Promise<boolean>}
 */
export const sendOTPEmail = async (toEmail, otpCode, isAdmin = false) => {
  const roleName = isAdmin ? 'Administrator' : 'Customer';
  const mailOptions = {
    from: `"TrendHive" <${SMTP_USER || 'noreply@trendhive.com'}>`,
    to: toEmail,
    subject: isAdmin 
      ? 'TrendHive - Admin Portal Verification Code' 
      : 'TrendHive - Verify Your Account',
    html: `
      <div style="font-family: 'Inter', system-ui, -apple-system, sans-serif; max-width: 500px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; padding: 32px; background-color: #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
        <div style="text-align: center; margin-bottom: 24px;">
          <span style="font-size: 26px; font-weight: 800; letter-spacing: -0.03em; color: #be185d;">TrendHive</span>
          <div style="font-size: 10px; font-weight: 700; color: #9ca3af; letter-spacing: 0.15em; text-transform: uppercase; margin-top: 4px;">E-Commerce Portal</div>
        </div>
        <hr style="border: 0; border-top: 1px solid #f1f5f9; margin-bottom: 24px;">
        <p style="font-size: 15px; color: #374151; line-height: 1.5; margin: 0 0 16px 0;">Hello,</p>
        <p style="font-size: 15px; color: #374151; line-height: 1.5; margin: 0 0 24px 0;">
          You requested a verification code for your TrendHive ${roleName} session. Use the 6-digit code below to verify your identity:
        </p>
        <div style="text-align: center; margin: 32px 0;">
          <span style="display: inline-block; font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #0f172a; background-color: #f8fafc; padding: 16px 32px; border: 1px solid #e2e8f0; border-radius: 12px; font-family: monospace;">${otpCode}</span>
        </div>
        <p style="font-size: 13px; color: #9ca3af; line-height: 1.5; margin: 24px 0 0 0; text-align: center;">
          This code will expire in 10 minutes. If you did not make this request, please ignore this email.
        </p>
      </div>
    `,
  };

  try {
    if (transporter) {
      await transporter.sendMail(mailOptions);
      console.log(`[EmailService] OTP email successfully sent to ${toEmail}`);
      return true;
    } else {
      console.log(`\n==================================================\n[SIMULATED EMAIL DISPATCH TO ${toEmail}]\nVerification Code: ${otpCode}\n==================================================\n`);
      return true;
    }
  } catch (err) {
    console.error(`[EmailService] Failed to send OTP email to ${toEmail}:`, err);
    return false;
  }
};
