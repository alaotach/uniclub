const jwt = require('jsonwebtoken');
const { supabaseAdmin } = require('../config/database');
const logger = require('../config/logger');

/**
 * Authenticate user via JWT token
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        success: false, 
        message: 'No token provided' 
      });
    }

    const token = authHeader.substring(7);
    
    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from database
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('id', decoded.userId)
      .eq('is_active', true)
      .single();

    if (error || !user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid token or user not found' 
      });
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    logger.error('Authentication error:', error);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid token' 
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false, 
        message: 'Token expired' 
      });
    }
    
    return res.status(500).json({ 
      success: false, 
      message: 'Authentication failed' 
    });
  }
};

/**
 * Check if user has specific permission
 */
const hasPermission = (permissionName) => {
  return async (req, res, next) => {
    try {
      // Get user roles with permissions
      const { data: userRoles, error } = await supabaseAdmin
        .from('club_members')
        .select(`
          role_id,
          roles!inner (
            id,
            role_name,
            role_level,
            role_permissions!inner (
              permissions!inner (
                permission_name
              )
            )
          )
        `)
        .eq('user_id', req.user.id);

      if (error) throw error;

      // Check if user has the required permission
      const hasRequiredPermission = userRoles?.some(membership => 
        membership.roles.role_permissions.some(rp => 
          rp.permissions.permission_name === permissionName
        )
      );

      if (!hasRequiredPermission) {
        return res.status(403).json({
          success: false,
          message: 'Insufficient permissions'
        });
      }

      next();
    } catch (error) {
      logger.error('Permission check error:', error);
      return res.status(500).json({
        success: false,
        message: 'Permission check failed'
      });
    }
  };
};

/**
 * Check if user has specific role
 */
const hasRole = (...roleNames) => {
  return async (req, res, next) => {
    try {
      const { data: userRoles, error } = await supabaseAdmin
        .from('club_members')
        .select('roles!inner(role_name)')
        .eq('user_id', req.user.id);

      if (error) throw error;

      const hasRequiredRole = userRoles?.some(membership =>
        roleNames.includes(membership.roles.role_name)
      );

      if (!hasRequiredRole) {
        return res.status(403).json({
          success: false,
          message: 'Insufficient role privileges'
        });
      }

      next();
    } catch (error) {
      logger.error('Role check error:', error);
      return res.status(500).json({
        success: false,
        message: 'Role check failed'
      });
    }
  };
};

/**
 * Check if user is member/admin of specific club
 */
const isClubMember = async (req, res, next) => {
  try {
    const clubId = req.params.clubId || req.body.clubId;
    
    if (!clubId) {
      return res.status(400).json({
        success: false,
        message: 'Club ID is required'
      });
    }

    const { data: membership, error } = await supabaseAdmin
      .from('club_members')
      .select('*')
      .eq('user_id', req.user.id)
      .eq('club_id', clubId)
      .is('left_at', null)
      .single();

    if (error || !membership) {
      return res.status(403).json({
        success: false,
        message: 'You are not a member of this club'
      });
    }

    req.clubMembership = membership;
    next();
  } catch (error) {
    logger.error('Club membership check error:', error);
    return res.status(500).json({
      success: false,
      message: 'Membership check failed'
    });
  }
};

/**
 * Verify email is verified
 */
const requireEmailVerification = (req, res, next) => {
  if (!req.user.is_email_verified) {
    return res.status(403).json({
      success: false,
      message: 'Please verify your email address first'
    });
  }
  next();
};

module.exports = {
  authenticate,
  hasPermission,
  hasRole,
  isClubMember,
  requireEmailVerification
};
