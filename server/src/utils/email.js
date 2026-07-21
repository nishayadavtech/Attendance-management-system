const nodemailer = require('nodemailer');
const winston = require('winston');

// Create mail transport
const createMailTransporter = async () => {
  // If custom SMTP credentials are provided in env, use them
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true', // true for 465, false for 587
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  // Fallback: Auto-generate Ethereal mail test account for testing
  try {
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
  } catch (err) {
    winston.error('Failed to create fallback Ethereal mail account:', err);
    return null;
  }
};

/**
 * Send welcome email to newly registered employee/manager/admin
 */
const sendWelcomeEmail = async (toEmail, userName, role, department) => {
  try {
    const transporter = await createMailTransporter();
    if (!transporter) {
      winston.warn(`No mail transporter available. Simulated email sending skipped for: ${toEmail}`);
      return;
    }

    const fromAddress = process.env.SMTP_FROM || '"VerifyAttend Admin" <noreply@verifyattend.com>';
    const mailOptions = {
      from: fromAddress,
      to: toEmail,
      subject: 'Welcome to VerifyAttend - Account Created Successfully!',
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff; color: #1e293b;">
          <div style="text-align: center; margin-bottom: 25px;">
            <span style="font-size: 24px; font-weight: 800; color: #4f46e5;">VerifyAttend Portal</span>
          </div>
          <h2 style="color: #0f172a; margin-top: 0; font-weight: 700; font-size: 20px;">Welcome to the Team, ${userName}!</h2>
          <p style="font-size: 14px; line-height: 1.6; color: #475569;">Your profile has been created successfully in the corporate attendance registry. Please review your account details below:</p>
          
          <div style="background-color: #f8fafc; border: 1px solid #f1f5f9; padding: 20px; border-radius: 8px; margin: 25px 0;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 6px 0; font-size: 14px; font-weight: 600; color: #64748b; width: 35%;">FULL NAME</td>
                <td style="padding: 6px 0; font-size: 14px; font-weight: 700; color: #0f172a;">${userName}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; font-size: 14px; font-weight: 600; color: #64748b;">EMAIL ADDRESS</td>
                <td style="padding: 6px 0; font-size: 14px; font-weight: 700; color: #0f172a;">${toEmail}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; font-size: 14px; font-weight: 600; color: #64748b;">USER ROLE</td>
                <td style="padding: 6px 0; font-size: 14px; font-weight: 700; color: #4f46e5; text-transform: uppercase;">${role}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; font-size: 14px; font-weight: 600; color: #64748b;">DEPARTMENT</td>
                <td style="padding: 6px 0; font-size: 14px; font-weight: 700; color: #0f172a;">${department}</td>
              </tr>
            </table>
          </div>
          
          <p style="font-size: 14px; line-height: 1.6; color: #475569;">You can now log in to the portal using your email and password to track shift hours, record punch actions, and submit overtime requests.</p>
          <div style="text-align: center; margin: 30px 0 10px 0;">
            <a href="https://attendance-management-system-three.vercel.app/" style="background: #4f46e5; color: #ffffff; text-decoration: none; padding: 12px 30px; font-size: 14px; font-weight: 700; border-radius: 8px; box-shadow: 0 4px 10px rgba(79, 70, 229, 0.2);">Access Portal</a>
          </div>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0 20px 0;" />
          <p style="font-size: 11px; color: #94a3b8; text-align: center; margin: 0;">This is an automated notification from the VerifyAttend system. Please do not reply directly to this email.</p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    winston.info(`Welcome email sent to ${toEmail}. Message ID: ${info.messageId}`);
    
    // Log Ethereal preview link to logs if generated
    if (transporter.options.host === 'smtp.ethereal.email') {
      winston.info(`Fallback Mail Preview Link: ${nodemailer.getTestMessageUrl(info)}`);
    }
  } catch (error) {
    winston.error(`Error sending welcome email to ${toEmail}:`, error);
  }
};

module.exports = {
  sendWelcomeEmail,
};
