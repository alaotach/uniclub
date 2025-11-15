const { body, param, query, validationResult } = require('express-validator');

/**
 * Handle validation errors
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

/**
 * User registration validation
 */
const validateRegistration = [
  body('email')
    .isEmail()
    .withMessage('Valid email is required')
    .custom((value, { req }) => {
      const emailDomain = value.split('@')[1];
      if (emailDomain !== process.env.EMAIL_DOMAIN) {
        throw new Error(`Email must be from ${process.env.EMAIL_DOMAIN} domain`);
      }
      return true;
    }),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and number'),
  body('full_name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 255 })
    .withMessage('Name must be between 2 and 255 characters'),
  body('roll_number')
    .trim()
    .notEmpty()
    .withMessage('Roll number is required')
    .isLength({ max: 50 })
    .withMessage('Roll number must not exceed 50 characters'),
  body('batch_year')
    .isInt({ min: 2000, max: 2100 })
    .withMessage('Valid batch year is required'),
  body('department')
    .trim()
    .notEmpty()
    .withMessage('Department is required')
    .isLength({ max: 100 })
    .withMessage('Department must not exceed 100 characters'),
  body('cgpa')
    .optional()
    .isFloat({ min: 0, max: 10 })
    .withMessage('CGPA must be between 0 and 10'),
  handleValidationErrors
];

/**
 * Login validation
 */
const validateLogin = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors
];

/**
 * Event creation validation
 */
const validateEventCreation = [
  body('club_id').isUUID().withMessage('Valid club ID is required'),
  body('event_name')
    .trim()
    .notEmpty()
    .withMessage('Event name is required')
    .isLength({ max: 255 })
    .withMessage('Event name must not exceed 255 characters'),
  body('event_type')
    .isIn(['Workshop', 'Seminar', 'Competition', 'Cultural', 'Sports', 'Other'])
    .withMessage('Valid event type is required'),
  body('description').optional().trim(),
  body('venue').optional().trim().isLength({ max: 255 }),
  body('start_time')
    .isISO8601()
    .withMessage('Valid start time is required')
    .custom((value) => {
      if (new Date(value) < new Date()) {
        throw new Error('Start time must be in the future');
      }
      return true;
    }),
  body('end_time')
    .isISO8601()
    .withMessage('Valid end time is required')
    .custom((value, { req }) => {
      if (new Date(value) <= new Date(req.body.start_time)) {
        throw new Error('End time must be after start time');
      }
      return true;
    }),
  body('max_participants')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Max participants must be a positive number'),
  handleValidationErrors
];

/**
 * Club creation validation
 */
const validateClubCreation = [
  body('club_name')
    .trim()
    .notEmpty()
    .withMessage('Club name is required')
    .isLength({ max: 255 })
    .withMessage('Club name must not exceed 255 characters'),
  body('club_code')
    .trim()
    .notEmpty()
    .withMessage('Club code is required')
    .isLength({ max: 50 })
    .withMessage('Club code must not exceed 50 characters')
    .matches(/^[A-Z0-9_]+$/)
    .withMessage('Club code must contain only uppercase letters, numbers, and underscores'),
  body('category')
    .isIn(['Technical', 'Non-Technical', 'Cultural', 'Sports', 'Social'])
    .withMessage('Valid category is required'),
  body('description').optional().trim(),
  body('purpose')
    .trim()
    .notEmpty()
    .withMessage('Club purpose is required'),
  handleValidationErrors
];

/**
 * Transaction validation
 */
const validateTransaction = [
  body('club_id').isUUID().withMessage('Valid club ID is required'),
  body('transaction_type')
    .isIn(['income', 'expense'])
    .withMessage('Transaction type must be income or expense'),
  body('category')
    .optional()
    .isIn(['sponsorship', 'donation', 'event_cost', 'equipment', 'travel', 'other'])
    .withMessage('Invalid transaction category'),
  body('amount')
    .isFloat({ min: 0.01 })
    .withMessage('Amount must be greater than 0'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required'),
  body('transaction_date')
    .isISO8601()
    .withMessage('Valid transaction date is required'),
  handleValidationErrors
];

/**
 * Announcement validation
 */
const validateAnnouncement = [
  body('club_id').optional().isUUID().withMessage('Valid club ID is required'),
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 255 })
    .withMessage('Title must not exceed 255 characters'),
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Content is required'),
  body('announcement_type')
    .optional()
    .isIn(['general', 'urgent', 'event', 'achievement'])
    .withMessage('Invalid announcement type'),
  body('target_audience')
    .optional()
    .isIn(['all', 'members', 'core_team'])
    .withMessage('Invalid target audience'),
  handleValidationErrors
];

/**
 * UUID parameter validation
 */
const validateUUID = (paramName) => [
  param(paramName).isUUID().withMessage(`Valid ${paramName} is required`),
  handleValidationErrors
];

module.exports = {
  validateRegistration,
  validateLogin,
  validateEventCreation,
  validateClubCreation,
  validateTransaction,
  validateAnnouncement,
  validateUUID,
  handleValidationErrors
};
