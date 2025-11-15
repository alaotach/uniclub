const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { authenticate, hasPermission, isClubMember } = require('../middleware/auth');
const { validateEventCreation, validateUUID } = require('../middleware/validators');

// Public/Protected routes
router.get('/', eventController.getAllEvents);
router.get('/:id', validateUUID('id'), eventController.getEventById);

// Create event (club organizers only)
router.post('/',
  authenticate,
  hasPermission('create_events'),
  validateEventCreation,
  eventController.createEvent
);

// Submit for approval
router.post('/:eventId/submit-approval',
  authenticate,
  hasPermission('create_events'),
  eventController.submitForApproval
);

// Approve/Reject event (faculty/dean/chairperson)
router.put('/approvals/:approvalId',
  authenticate,
  hasPermission('approve_events'),
  eventController.processEventApproval
);

// Register for event
router.post('/:eventId/register',
  authenticate,
  eventController.registerForEvent
);

// Submit event report
router.post('/:eventId/report',
  authenticate,
  hasPermission('create_events'),
  eventController.submitEventReport
);

// Get event statistics
router.get('/:eventId/statistics',
  authenticate,
  eventController.getEventStatistics
);

module.exports = router;
