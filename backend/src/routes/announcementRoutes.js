const express = require('express');
const router = express.Router();
const announcementController = require('../controllers/announcementController');
const { authenticate, hasPermission } = require('../middleware/auth');
const { validateAnnouncement } = require('../middleware/validators');

// Get announcements
router.get('/', authenticate, announcementController.getAnnouncements);
router.get('/:id', authenticate, announcementController.getAnnouncementById);

// Create announcement
router.post('/',
  authenticate,
  hasPermission('create_announcements'),
  validateAnnouncement,
  announcementController.createAnnouncement
);

// Delete announcement
router.delete('/:id',
  authenticate,
  hasPermission('create_announcements'),
  announcementController.deleteAnnouncement
);

module.exports = router;
