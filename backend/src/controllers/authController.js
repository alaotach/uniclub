const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { supabaseAdmin } = require('../config/database');
const logger = require('../config/logger');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../utils/email');

/**
 * Generate JWT token
 */
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

/**
 * Register new user
 */
exports.register = async (req, res) => {
  try {
    const {
      email,
      password,
      full_name,
      roll_number,
      batch_year,
      department,
      cgpa,
      phone,
      linkedin_url
    } = req.body;

    // Check if user already exists
    const { data: existingUser } = await supabaseAdmin
      .from('users')
      .select('id')
      .or(`email.eq.${email},roll_number.eq.${roll_number}`)
      .single();

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'User with this email or roll number already exists'
      });
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS) || 10);

    // Create user
    const { data: newUser, error: createError } = await supabaseAdmin
      .from('users')
      .insert([{
        email,
        password_hash,
        full_name,
        roll_number,
        batch_year,
        department,
        cgpa,
        phone,
        linkedin_url
      }])
      .select()
      .single();

    if (createError) {
      logger.error('User creation error:', createError);
      return res.status(500).json({
        success: false,
        message: 'Failed to create user'
      });
    }

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + parseInt(process.env.EMAIL_VERIFICATION_EXPIRES));

    await supabaseAdmin
      .from('email_verification_tokens')
      .insert([{
        user_id: newUser.id,
        token: verificationToken,
        expires_at: expiresAt.toISOString()
      }]);

    // Send verification email
    await sendVerificationEmail(email, full_name, verificationToken);

    // Generate JWT token
    const token = generateToken(newUser.id);

    // Log audit
    await supabaseAdmin.from('audit_logs').insert([{
      user_id: newUser.id,
      action: 'USER_REGISTERED',
      entity_type: 'user',
      entity_id: newUser.id,
      new_values: { email, full_name, roll_number }
    }]);

    res.status(201).json({
      success: true,
      message: 'Registration successful. Please verify your email.',
      data: {
        user: {
          id: newUser.id,
          email: newUser.email,
          full_name: newUser.full_name,
          roll_number: newUser.roll_number,
          is_email_verified: newUser.is_email_verified
        },
        token
      }
    });
  } catch (error) {
    logger.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Login user
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Get user by email
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('email', email)
      .eq('is_active', true)
      .single();

    if (error || !user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Update last login
    await supabaseAdmin
      .from('users')
      .update({ last_login: new Date().toISOString() })
      .eq('id', user.id);

    // Generate token
    const token = generateToken(user.id);

    // Get user roles
    const { data: roles } = await supabaseAdmin
      .from('club_members')
      .select('roles(role_name, role_level), clubs(club_name)')
      .eq('user_id', user.id)
      .is('left_at', null);

    // Log audit
    await supabaseAdmin.from('audit_logs').insert([{
      user_id: user.id,
      action: 'USER_LOGIN',
      entity_type: 'user',
      entity_id: user.id
    }]);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          roll_number: user.roll_number,
          department: user.department,
          batch_year: user.batch_year,
          cgpa: user.cgpa,
          profile_photo_url: user.profile_photo_url,
          is_email_verified: user.is_email_verified
        },
        roles,
        token
      }
    });
  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Verify email
 */
exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    // Find valid token
    const { data: verificationToken, error } = await supabaseAdmin
      .from('email_verification_tokens')
      .select('*')
      .eq('token', token)
      .gt('expires_at', new Date().toISOString())
      .single();

    if (error || !verificationToken) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification token'
      });
    }

    // Update user
    await supabaseAdmin
      .from('users')
      .update({ is_email_verified: true })
      .eq('id', verificationToken.user_id);

    // Delete used token
    await supabaseAdmin
      .from('email_verification_tokens')
      .delete()
      .eq('id', verificationToken.id);

    res.json({
      success: true,
      message: 'Email verified successfully'
    });
  } catch (error) {
    logger.error('Email verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Email verification failed'
    });
  }
};

/**
 * Request password reset
 */
exports.requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;

    // Find user
    const { data: user } = await supabaseAdmin
      .from('users')
      .select('id, email, full_name')
      .eq('email', email)
      .single();

    // Always return success to prevent email enumeration
    if (!user) {
      return res.json({
        success: true,
        message: 'If the email exists, a password reset link has been sent'
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + parseInt(process.env.PASSWORD_RESET_EXPIRES));

    await supabaseAdmin
      .from('password_reset_tokens')
      .insert([{
        user_id: user.id,
        token: resetToken,
        expires_at: expiresAt.toISOString()
      }]);

    // Send reset email
    await sendPasswordResetEmail(user.email, user.full_name, resetToken);

    res.json({
      success: true,
      message: 'If the email exists, a password reset link has been sent'
    });
  } catch (error) {
    logger.error('Password reset request error:', error);
    res.status(500).json({
      success: false,
      message: 'Password reset request failed'
    });
  }
};

/**
 * Reset password
 */
exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    // Find valid token
    const { data: resetToken, error } = await supabaseAdmin
      .from('password_reset_tokens')
      .select('*')
      .eq('token', token)
      .eq('is_used', false)
      .gt('expires_at', new Date().toISOString())
      .single();

    if (error || !resetToken) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }

    // Hash new password
    const password_hash = await bcrypt.hash(newPassword, parseInt(process.env.BCRYPT_ROUNDS) || 10);

    // Update password
    await supabaseAdmin
      .from('users')
      .update({ password_hash })
      .eq('id', resetToken.user_id);

    // Mark token as used
    await supabaseAdmin
      .from('password_reset_tokens')
      .update({ is_used: true })
      .eq('id', resetToken.id);

    res.json({
      success: true,
      message: 'Password reset successful'
    });
  } catch (error) {
    logger.error('Password reset error:', error);
    res.status(500).json({
      success: false,
      message: 'Password reset failed'
    });
  }
};

/**
 * Get current user profile
 */
exports.getProfile = async (req, res) => {
  try {
    const { data: user } = await supabaseAdmin
      .from('users')
      .select(`
        *,
        club_members (
          club_id,
          is_core_team,
          clubs (club_name, logo_url),
          roles (role_name, role_level)
        )
      `)
      .eq('id', req.user.id)
      .single();

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    logger.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile'
    });
  }
};

/**
 * Update user profile
 */
exports.updateProfile = async (req, res) => {
  try {
    const {
      full_name,
      phone,
      linkedin_url,
      profile_photo_url
    } = req.body;

    const { data: updatedUser, error } = await supabaseAdmin
      .from('users')
      .update({
        full_name,
        phone,
        linkedin_url,
        profile_photo_url,
        updated_at: new Date().toISOString()
      })
      .eq('id', req.user.id)
      .select()
      .single();

    if (error) {
      throw error;
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser
    });
  } catch (error) {
    logger.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
};
