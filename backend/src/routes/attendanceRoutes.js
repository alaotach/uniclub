const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { authenticate, hasPermission } = require('../middleware/auth');

// Mark attendance via QR
router.post('/qr-scan', authenticate, attendanceController.markAttendanceQR);

// Mark attendance manually (organizers)
router.post('/events/:eventId/manual',
  authenticate,
  hasPermission('mark_attendance'),
  attendanceController.markAttendanceManual
);

// Get event attendance
router.get('/events/:eventId',
  authenticate,
  attendanceController.getEventAttendance
);

// Get user attendance history
router.get('/users/:userId?',
  authenticate,
  attendanceController.getUserAttendance
);

module.exports = router;
