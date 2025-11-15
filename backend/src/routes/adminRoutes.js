const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, hasRole, hasPermission } = require('../middleware/auth');

// User management
router.get('/users',
  authenticate,
  hasRole('SuperAdmin', 'Admin'),
  adminController.getAllUsers
);

// Club proposals
router.get('/proposals',
  authenticate,
  hasPermission('approve_clubs'),
  adminController.getPendingProposals
);

router.put('/proposals/:proposalId',
  authenticate,
  hasPermission('approve_clubs'),
  adminController.approveClubProposal
);

// Analytics
router.get('/analytics',
  authenticate,
  hasPermission('view_analytics'),
  adminController.getAnalytics
);

module.exports = router;
