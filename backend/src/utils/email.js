const nodemailer = require('nodemailer');
const logger = require('../config/logger');

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD
  }
});

/**
 * Send email verification
 */
exports.sendVerificationEmail = async (email, name, token) => {
  try {
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${token}`;
    
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: `Verify your ${process.env.UNIVERSITY_NAME} UniClub account`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Welcome to UniClub, ${name}!</h2>
          <p>Thank you for registering. Please verify your email address to complete your registration.</p>
          <p>Click the button below to verify your email:</p>
          <a href="${verificationUrl}" 
             style="display: inline-block; background-color: #4CAF50; color: white; 
                    padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0;">
            Verify Email
          </a>
          <p>Or copy and paste this link in your browser:</p>
          <p style="word-break: break-all; color: #666;">${verificationUrl}</p>
          <p>This link will expire in 24 hours.</p>
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
          <p style="color: #999; font-size: 12px;">
            If you didn't create this account, please ignore this email.
          </p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    logger.info(`Verification email sent to ${email}`);
  } catch (error) {
    logger.error('Failed to send verification email:', error);
    throw error;
  }
};

/**
 * Send password reset email
 */
exports.sendPasswordResetEmail = async (email, name, token) => {
  try {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${token}`;
    
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: 'Reset your UniClub password',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Password Reset Request</h2>
          <p>Hi ${name},</p>
          <p>We received a request to reset your password. Click the button below to create a new password:</p>
          <a href="${resetUrl}" 
             style="display: inline-block; background-color: #2196F3; color: white; 
                    padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0;">
            Reset Password
          </a>
          <p>Or copy and paste this link in your browser:</p>
          <p style="word-break: break-all; color: #666;">${resetUrl}</p>
          <p>This link will expire in 1 hour.</p>
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
          <p style="color: #999; font-size: 12px;">
            If you didn't request a password reset, please ignore this email or contact support if you have concerns.
          </p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    logger.info(`Password reset email sent to ${email}`);
  } catch (error) {
    logger.error('Failed to send password reset email:', error);
    throw error;
  }
};

/**
 * Send event notification
 */
exports.sendEventNotification = async (email, name, eventDetails) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: `New Event: ${eventDetails.event_name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>${eventDetails.event_name}</h2>
          <p>Hi ${name},</p>
          <p>A new event has been announced by ${eventDetails.club_name}!</p>
          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Event:</strong> ${eventDetails.event_name}</p>
            <p><strong>Type:</strong> ${eventDetails.event_type}</p>
            <p><strong>Date:</strong> ${new Date(eventDetails.start_time).toLocaleString()}</p>
            <p><strong>Venue:</strong> ${eventDetails.venue}</p>
            ${eventDetails.description ? `<p><strong>Description:</strong> ${eventDetails.description}</p>` : ''}
          </div>
          <p>Don't miss out! Register now through the UniClub app.</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    logger.error('Failed to send event notification:', error);
  }
};

/**
 * Send announcement notification
 */
exports.sendAnnouncementNotification = async (email, name, announcement) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: announcement.is_urgent ? `URGENT: ${announcement.title}` : announcement.title,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          ${announcement.is_urgent ? '<div style="background-color: #ff5252; color: white; padding: 10px; text-align: center; border-radius: 4px; margin-bottom: 20px;"><strong>URGENT ANNOUNCEMENT</strong></div>' : ''}
          <h2>${announcement.title}</h2>
          <p>Hi ${name},</p>
          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            ${announcement.content}
          </div>
          <p style="color: #666; font-size: 12px;">
            Posted by ${announcement.club_name} on ${new Date(announcement.posted_at).toLocaleString()}
          </p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    logger.error('Failed to send announcement notification:', error);
  }
};
